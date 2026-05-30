from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.utils import timezone
from datetime import datetime, date, timedelta, time
import random

User = get_user_model()

class Command(BaseCommand):
    help = 'Seeds the database with sample data for development'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding data...')

        from patients.models import Patient
        from doctors.models import Doctor
        from appointments.models import Appointment
        from notifications.models import Notification

        # Clear existing data
        Notification.objects.all().delete()
        Appointment.objects.all().delete()
        Patient.objects.all().delete()
        Doctor.objects.all().delete()
        User.objects.filter(role__in=['admin', 'doctor', 'patient']).delete()

        # Admin
        admin_user, _ = User.objects.get_or_create(
            email='admin@medicare.com',
            defaults={
                'username': 'admin',
                'first_name': 'Admin',
                'last_name': 'Principal',
                'role': 'admin',
                'phone': '+212600000000',
            }
        )
        admin_user.set_password('admin123')
        admin_user.save()

        # Doctors
        doctors_data = [
            {'username': 'drsmith', 'email': 'dr.smith@medicare.com', 'first_name': 'Ahmed', 'last_name': 'Smith', 'specialization': 'Cardiologie', 'license': 'LIC001', 'fee': 300, 'days': 'Lundi,Mardi,Jeudi,Vendredi', 'start': '09:00', 'end': '17:00'},
            {'username': 'drbennani', 'email': 'dr.bennani@medicare.com', 'first_name': 'Sofia', 'last_name': 'Bennani', 'specialization': 'Pediatrie', 'license': 'LIC002', 'fee': 250, 'days': 'Lundi,Mardi,Mercredi,Jeudi', 'start': '08:00', 'end': '16:00'},
            {'username': 'dralami', 'email': 'dr.alami@medicare.com', 'first_name': 'Youssef', 'last_name': 'Alami', 'specialization': 'Orthopedie', 'license': 'LIC003', 'fee': 350, 'days': 'Lundi,Mercredi,Vendredi,Samedi', 'start': '10:00', 'end': '18:00'},
            {'username': 'drmeziane', 'email': 'dr.meziane@medicare.com', 'first_name': 'Fatima', 'last_name': 'Meziane', 'specialization': 'Dermatologie', 'license': 'LIC004', 'fee': 200, 'days': 'Mardi,Mercredi,Jeudi,Samedi', 'start': '09:00', 'end': '15:00'},
            {'username': 'drrachid', 'email': 'dr.rachid@medicare.com', 'first_name': 'Rachid', 'last_name': 'El Fassi', 'specialization': 'Neurologie', 'license': 'LIC005', 'fee': 400, 'days': 'Lundi,Mardi,Mercredi,Jeudi,Vendredi', 'start': '08:00', 'end': '16:00'},
        ]

        doctors = []
        for doc_data in doctors_data:
            user, _ = User.objects.get_or_create(
                email=doc_data['email'],
                defaults={
                    'username': doc_data['username'],
                    'first_name': doc_data['first_name'],
                    'last_name': doc_data['last_name'],
                    'role': 'doctor',
                    'phone': f'+2126{random.randint(10000000, 99999999)}',
                }
            )
            user.set_password('doctor123')
            user.save()

            doctor, _ = Doctor.objects.get_or_create(
                user=user,
                defaults={
                    'specialization': doc_data['specialization'],
                    'license_number': doc_data['license'],
                    'consultation_fee': doc_data['fee'],
                    'available_days': doc_data['days'],
                    'start_time': datetime.strptime(doc_data['start'], '%H:%M').time(),
                    'end_time': datetime.strptime(doc_data['end'], '%H:%M').time(),
                    'slot_duration': 30,
                }
            )
            doctors.append(doctor)
            self.stdout.write(f'  Created doctor: {user.get_full_name()} - {doc_data["specialization"]}')

        # Patients
        patients_data = [
            {'username': 'patomar', 'email': 'omar@email.com', 'first_name': 'Omar', 'last_name': 'Hassan', 'gender': 'M', 'dob': '1990-05-15', 'blood': 'A+', 'allergies': 'Penicilline'},
            {'username': 'patlayla', 'email': 'layla@email.com', 'first_name': 'Layla', 'last_name': 'Karim', 'gender': 'F', 'dob': '1985-11-20', 'blood': 'O+', 'allergies': ''},
            {'username': 'patsami', 'email': 'sami@email.com', 'first_name': 'Sami', 'last_name': 'Benali', 'gender': 'M', 'dob': '1978-03-08', 'blood': 'B+', 'allergies': 'Arachides'},
            {'username': 'patnadia', 'email': 'nadia@email.com', 'first_name': 'Nadia', 'last_name': 'Fassi', 'gender': 'F', 'dob': '1995-07-22', 'blood': 'AB+', 'allergies': ''},
            {'username': 'pathicham', 'email': 'hicham@email.com', 'first_name': 'Hicham', 'last_name': 'Moussa', 'gender': 'M', 'dob': '2000-01-10', 'blood': 'A-', 'allergies': 'Pollens'},
            {'username': 'patfatima', 'email': 'fatima.z@email.com', 'first_name': 'Fatima', 'last_name': 'Zahra', 'gender': 'F', 'dob': '1968-09-05', 'blood': 'O-', 'allergies': 'Sulfamides'},
            {'username': 'patyassin', 'email': 'yassin@email.com', 'first_name': 'Yassin', 'last_name': 'Tazi', 'gender': 'M', 'dob': '1982-12-18', 'blood': 'B-', 'allergies': ''},
            {'username': 'patamina', 'email': 'amina@email.com', 'first_name': 'Amina', 'last_name': 'Rami', 'gender': 'F', 'dob': '1998-06-30', 'blood': 'A+', 'allergies': 'Lactose'},
            {'username': 'patkhalid', 'email': 'khalid@email.com', 'first_name': 'Khalid', 'last_name': 'Ouazzani', 'gender': 'M', 'dob': '1975-04-14', 'blood': 'O+', 'allergies': ''},
            {'username': 'patsanaa', 'email': 'sanaa@email.com', 'first_name': 'Sanaa', 'last_name': 'El Ghazi', 'gender': 'F', 'dob': '2002-08-25', 'blood': 'AB-', 'allergies': 'Fruits de mer'},
        ]

        patients = []
        for pat_data in patients_data:
            user, _ = User.objects.get_or_create(
                email=pat_data['email'],
                defaults={
                    'username': pat_data['username'],
                    'first_name': pat_data['first_name'],
                    'last_name': pat_data['last_name'],
                    'role': 'patient',
                    'phone': f'+2126{random.randint(10000000, 99999999)}',
                }
            )
            user.set_password('patient123')
            user.save()

            patient, _ = Patient.objects.get_or_create(
                user=user,
                defaults={
                    'date_of_birth': datetime.strptime(pat_data['dob'], '%Y-%m-%d').date(),
                    'gender': pat_data['gender'],
                    'blood_group': pat_data['blood'],
                    'allergies': pat_data['allergies'],
                    'address': f'{random.randint(1, 500)} Rue {random.choice(["Mohammed V", "Hassan II", "Ibn Sina", "Fes", "Rabat"])}, Casablanca',
                    'emergency_contact': random.choice(['Karim', 'Salma', 'Hassan', 'Najat']),
                    'emergency_phone': f'+2126{random.randint(10000000, 99999999)}',
                }
            )
            patients.append(patient)
            self.stdout.write(f'  Created patient: {user.get_full_name()}')

        # Appointments
        statuses = ['confirmed', 'pending', 'cancelled', 'completed']
        today = date.today()
        appointments_data = [
            # 20 appointments
            {'patient_idx': 0, 'doctor_idx': 0, 'days_offset': 1, 'hour': 9, 'status': 'confirmed'},
            {'patient_idx': 1, 'doctor_idx': 0, 'days_offset': 1, 'hour': 10, 'status': 'confirmed'},
            {'patient_idx': 2, 'doctor_idx': 1, 'days_offset': 0, 'hour': 8, 'status': 'pending'},
            {'patient_idx': 3, 'doctor_idx': 1, 'days_offset': -1, 'hour': 9, 'status': 'completed'},
            {'patient_idx': 4, 'doctor_idx': 2, 'days_offset': 2, 'hour': 10, 'status': 'confirmed'},
            {'patient_idx': 5, 'doctor_idx': 2, 'days_offset': -2, 'hour': 11, 'status': 'completed'},
            {'patient_idx': 6, 'doctor_idx': 3, 'days_offset': 3, 'hour': 9, 'status': 'pending'},
            {'patient_idx': 7, 'doctor_idx': 3, 'days_offset': -3, 'hour': 13, 'status': 'cancelled'},
            {'patient_idx': 8, 'doctor_idx': 4, 'days_offset': 1, 'hour': 14, 'status': 'confirmed'},
            {'patient_idx': 9, 'doctor_idx': 4, 'days_offset': -1, 'hour': 15, 'status': 'completed'},
            {'patient_idx': 0, 'doctor_idx': 1, 'days_offset': -5, 'hour': 10, 'status': 'completed'},
            {'patient_idx': 2, 'doctor_idx': 3, 'days_offset': 4, 'hour': 11, 'status': 'confirmed'},
            {'patient_idx': 4, 'doctor_idx': 0, 'days_offset': -4, 'hour': 14, 'status': 'cancelled'},
            {'patient_idx': 6, 'doctor_idx': 2, 'days_offset': 5, 'hour': 15, 'status': 'pending'},
            {'patient_idx': 8, 'doctor_idx': 1, 'days_offset': -7, 'hour': 8, 'status': 'completed'},
            {'patient_idx': 1, 'doctor_idx': 3, 'days_offset': 0, 'hour': 10, 'status': 'confirmed'},
            {'patient_idx': 3, 'doctor_idx': 4, 'days_offset': 6, 'hour': 9, 'status': 'pending'},
            {'patient_idx': 5, 'doctor_idx': 0, 'days_offset': 7, 'hour': 11, 'status': 'confirmed'},
            {'patient_idx': 7, 'doctor_idx': 2, 'days_offset': -6, 'hour': 14, 'status': 'completed'},
            {'patient_idx': 9, 'doctor_idx': 1, 'days_offset': 0, 'hour': 14, 'status': 'confirmed'},
        ]

        reasons = [
            'Consultation generale',
            'Douleur thoracique',
            'Controle pediatrique',
            'Examen de la peau',
            'Douleur articulaire',
            'Maux de tete frequents',
            'Suivi regulier',
            'Bilan sanguin',
            'Allergie saisonniere',
            'Consultation de suivi',
        ]

        for i, apt_data in enumerate(appointments_data):
            doctor = doctors[apt_data['doctor_idx']]
            patient = patients[apt_data['patient_idx']]
            apt_date = today + timedelta(days=apt_data['days_offset'])

            start_hour = apt_data['hour']
            start_time = time(start_hour, 0)
            end_time = time(start_hour, 30)

            Appointment.objects.create(
                patient=patient,
                doctor=doctor,
                appointment_date=apt_date,
                start_time=start_time,
                end_time=end_time,
                status=apt_data['status'],
                reason=reasons[i % len(reasons)],
                created_by=patient.user,
            )

        self.stdout.write(f'  Created 20 appointments')

        # Notifications
        all_users = User.objects.all()
        notification_messages = [
            'Votre rendez-vous a ete confirme.',
            'Rappel: vous avez un rendez-vous demain.',
            'Votre profil a ete mis a jour avec succes.',
            'Nouveau message de votre medecin.',
            'Statut de votre rendez-vous mis a jour.',
        ]
        for user in all_users[:5]:
            for msg in notification_messages:
                Notification.objects.create(
                    user=user,
                    title='Notification',
                    message=msg,
                    type=random.choice(['appointment', 'reminder', 'system', 'message']),
                    is_read=random.choice([True, False]),
                )

        self.stdout.write('  Created notifications')
        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))
        self.stdout.write('')
        self.stdout.write('Login Credentials:')
        self.stdout.write('  Admin:   admin@medicare.com / admin123')
        self.stdout.write('  Doctor:  dr.smith@medicare.com / doctor123')
        self.stdout.write('  Patient: omar@email.com / patient123')
