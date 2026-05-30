from rest_framework import generics, permissions
from .models import Patient
from .serializers import PatientSerializer, PatientWriteSerializer
from accounts.permissions import IsAdmin, IsAdminOrDoctor


class PatientListCreateView(generics.ListCreateAPIView):
    queryset = Patient.objects.select_related('user').all().order_by('-created_at')
    permission_classes = (permissions.IsAuthenticated, IsAdminOrDoctor)
    search_fields = ('user__first_name', 'user__last_name', 'user__email', 'user__phone')
    ordering_fields = ('created_at', 'user__first_name')

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return PatientSerializer
        return PatientWriteSerializer


class PatientDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Patient.objects.select_related('user').all()
    permission_classes = (permissions.IsAuthenticated, IsAdminOrDoctor)

    def get_serializer_class(self):
        if self.request.method == 'GET':
            return PatientSerializer
        return PatientWriteSerializer
