from rest_framework import generics, permissions, status, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.shortcuts import get_object_or_404

from .models import Appointment
from .serializers import AppointmentSerializer, AppointmentCreateSerializer, AppointmentStatusSerializer
from accounts.permissions import IsAdmin, IsDoctor, IsPatient, IsAdminOrDoctor


class AppointmentListCreateView(generics.ListCreateAPIView):
    permission_classes = (permissions.IsAuthenticated,)
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['status', 'doctor', 'appointment_date']
    search_fields = ['patient__user__first_name', 'patient__user__last_name', 'doctor__user__first_name']
    ordering_fields = ['appointment_date', 'start_time', 'created_at']

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return AppointmentSerializer
        return AppointmentCreateSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Appointment.objects.select_related(
            'patient__user', 'doctor__user'
        ).all().order_by('-appointment_date', 'start_time')

        if user.role == 'patient':
            try:
                return qs.filter(patient__user=user)
            except Exception:
                return Appointment.objects.none()
        elif user.role == 'doctor':
            try:
                return qs.filter(doctor__user=user)
            except Exception:
                return Appointment.objects.none()
        return qs

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Appointment.objects.select_related('patient__user', 'doctor__user').all()
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = AppointmentSerializer


@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_appointment_status(request, pk):
    appointment = get_object_or_404(Appointment, pk=pk)
    serializer = AppointmentStatusSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    new_status = serializer.validated_data['status']
    appointment.status = new_status
    if serializer.validated_data.get('notes'):
        appointment.notes = serializer.validated_data['notes']
    appointment.save()

    from notifications.models import Notification
    Notification.objects.create(
        user=appointment.patient.user,
        title='Statut de rendez-vous mis à jour',
        message=f"Votre rendez-vous avec {appointment.doctor} le {appointment.appointment_date} est maintenant '{appointment.get_status_display()}'.",
        type='appointment',
    )

    return Response(AppointmentSerializer(appointment).data)
