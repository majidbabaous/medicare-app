from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from datetime import datetime, timedelta, date

from .models import Doctor
from .serializers import DoctorSerializer, DoctorListSerializer
from appointments.models import Appointment
from appointments.serializers import AppointmentSerializer


class DoctorListView(generics.ListAPIView):
    queryset = Doctor.objects.select_related('user').filter(is_active=True).order_by('user__first_name')
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = DoctorListSerializer
    search_fields = ('specialization', 'user__first_name', 'user__last_name')


class DoctorDetailView(generics.RetrieveAPIView):
    queryset = Doctor.objects.select_related('user').all()
    permission_classes = (permissions.IsAuthenticated,)
    serializer_class = DoctorSerializer


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def doctor_availability(request, pk):
    doctor = get_object_or_404(Doctor, pk=pk)
    query_date = request.query_params.get('date', str(date.today()))
    try:
        target_date = datetime.strptime(query_date, '%Y-%m-%d').date()
    except ValueError:
        return Response({'error': 'Format de date invalide. Utilisez YYYY-MM-DD.'}, status=400)

    day_name = target_date.strftime('%A')
    day_map = {
        'Monday': 'Lundi', 'Tuesday': 'Mardi', 'Wednesday': 'Mercredi',
        'Thursday': 'Jeudi', 'Friday': 'Vendredi', 'Saturday': 'Samedi', 'Sunday': 'Dimanche'
    }
    french_day = day_map.get(day_name, day_name)

    if french_day not in [d.strip() for d in doctor.available_days.split(',')]:
        return Response({'date': query_date, 'available': False, 'slots': [], 'message': 'Médecin non disponible ce jour.'})

    existing_appointments = Appointment.objects.filter(
        doctor=doctor, appointment_date=target_date, status__in=['confirmed', 'pending']
    ).values_list('start_time', 'end_time')

    start = datetime.combine(target_date, doctor.start_time)
    end = datetime.combine(target_date, doctor.end_time)
    slot_minutes = doctor.slot_duration

    slots = []
    current = start
    while current + timedelta(minutes=slot_minutes) <= end:
        slot_start = current.time()
        slot_end = (current + timedelta(minutes=slot_minutes)).time()
        is_booked = any(
            (slot_start >= apt_start and slot_start < apt_end) or
            (slot_end > apt_start and slot_end <= apt_end)
            for apt_start, apt_end in existing_appointments
        )
        slots.append({
            'start': slot_start.strftime('%H:%M'),
            'end': slot_end.strftime('%H:%M'),
            'available': not is_booked,
        })
        current += timedelta(minutes=slot_minutes)

    return Response({'date': query_date, 'available': True, 'slots': slots})
