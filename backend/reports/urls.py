from django.urls import path
from . import views

urlpatterns = [
    path('appointments/', views.appointments_report, name='report-appointments'),
    path('doctors/workload/', views.doctors_workload_report, name='report-doctors-workload'),
    path('patients/demographics/', views.patients_demographics_report, name='report-patients-demographics'),
]
