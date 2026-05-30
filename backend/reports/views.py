from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.db.models import Count, Q
from django.db.models.functions import TruncMonth, TruncWeek
from datetime import datetime, timedelta, date

from appointments.models import Appointment
from doctors.models import Doctor
from patients.models import Patient
from accounts.permissions import IsAdmin


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def appointments_report(request):
    status_filter = request.query_params.get('status')
    start_date = request.query_params.get('start_date')
    end_date = request.query_params.get('end_date')
    period = request.query_params.get('period', 'month')

    qs = Appointment.objects.all()
    if status_filter:
        qs = qs.filter(status=status_filter)
    if start_date:
        qs = qs.filter(appointment_date__gte=start_date)
    if end_date:
        qs = qs.filter(appointment_date__lte=end_date)

    total = qs.count()
    by_status = qs.values('status').annotate(count=Count('id')).order_by('status')
    by_status_list = [
        {
            'status': item['status'],
            'count': item['count'],
            'label': dict(Appointment.STATUS_CHOICES).get(item['status'], item['status'])
        }
        for item in by_status
    ]

    trunc_fn = TruncMonth if period == 'month' else TruncWeek
    over_time = qs.annotate(
        period=trunc_fn('appointment_date')
    ).values('period').annotate(count=Count('id')).order_by('period')

    over_time_list = [
        {
            'period': item['period'].strftime('%Y-%m') if period == 'month' else item['period'].strftime('%Y-W%W'),
            'count': item['count']
        }
        for item in over_time
    ]

    return Response({
        'total': total,
        'by_status': by_status_list,
        'over_time': over_time_list,
    })


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def doctors_workload_report(request):
    start_date = request.query_params.get('start_date', str(date.today().replace(day=1)))
    end_date = request.query_params.get('end_date', str(date.today()))

    doctors_qs = Doctor.objects.filter(is_active=True).annotate(
        total_appointments=Count(
            'appointments',
            filter=Q(appointments__appointment_date__gte=start_date,
                     appointments__appointment_date__lte=end_date)
        ),
        confirmed_appointments=Count(
            'appointments',
            filter=Q(appointments__appointment_date__gte=start_date,
                     appointments__appointment_date__lte=end_date,
                     appointments__status='confirmed')
        ),
        completed_appointments=Count(
            'appointments',
            filter=Q(appointments__appointment_date__gte=start_date,
                     appointments__appointment_date__lte=end_date,
                     appointments__status='completed')
        ),
        cancelled_appointments=Count(
            'appointments',
            filter=Q(appointments__appointment_date__gte=start_date,
                     appointments__appointment_date__lte=end_date,
                     appointments__status='cancelled')
        ),
    )

    result = []
    for doc in doctors_qs:
        result.append({
            'doctor_id': doc.id,
            'doctor_name': f"Dr. {doc.user.get_full_name() or doc.user.username}",
            'specialization': doc.specialization,
            'total_appointments': doc.total_appointments,
            'confirmed': doc.confirmed_appointments,
            'completed': doc.completed_appointments,
            'cancelled': doc.cancelled_appointments,
        })
    return Response(result)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def patients_demographics_report(request):
    total = Patient.objects.count()
    by_gender = Patient.objects.values('gender').annotate(count=Count('id')).order_by('gender')
    by_gender_list = [
        {
            'gender': item['gender'],
            'gender_label': dict(Patient.GENDER_CHOICES).get(item['gender'], 'Non specifie'),
            'count': item['count']
        }
        for item in by_gender
    ]

    today = date.today()
    age_ranges = {
        '0-18': Patient.objects.filter(date_of_birth__gte=today.replace(year=today.year - 18)).count(),
        '19-35': Patient.objects.filter(
            date_of_birth__gte=today.replace(year=today.year - 35),
            date_of_birth__lt=today.replace(year=today.year - 18)
        ).count(),
        '36-60': Patient.objects.filter(
            date_of_birth__gte=today.replace(year=today.year - 60),
            date_of_birth__lt=today.replace(year=today.year - 35)
        ).count(),
        '60+': Patient.objects.filter(date_of_birth__lt=today.replace(year=today.year - 60)).count(),
    }

    return Response({
        'total_patients': total,
        'by_gender': by_gender_list,
        'by_age_range': [{'range': k, 'count': v} for k, v in age_ranges.items()],
    })
