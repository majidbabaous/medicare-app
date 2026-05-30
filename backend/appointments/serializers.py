from rest_framework import serializers
from .models import Appointment
from patients.serializers import PatientSerializer
from doctors.serializers import DoctorSerializer


class AppointmentSerializer(serializers.ModelSerializer):
    patient_details = PatientSerializer(source='patient', read_only=True)
    doctor_details = DoctorSerializer(source='doctor', read_only=True)
    patient_name = serializers.SerializerMethodField()
    doctor_name = serializers.SerializerMethodField()

    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at', 'created_by')

    def get_patient_name(self, obj):
        return obj.patient.user.get_full_name() or obj.patient.user.username

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.get_full_name() or obj.doctor.user.username}"


class AppointmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ('patient', 'doctor', 'appointment_date', 'start_time', 'end_time', 'reason')
        read_only_fields = ('created_by',)

    def validate(self, data):
        if data['start_time'] >= data['end_time']:
            raise serializers.ValidationError("L'heure de début doit être antérieure à l'heure de fin.")
        if data['appointment_date'] < data['appointment_date'].today():
            raise serializers.ValidationError("La date du rendez-vous ne peut pas être dans le passé.")

        conflicts = Appointment.objects.filter(
            doctor=data['doctor'],
            appointment_date=data['appointment_date'],
            status__in=['pending', 'confirmed'],
        ).exclude(pk=self.instance.pk if self.instance else None)

        for apt in conflicts:
            if (data['start_time'] >= apt.start_time and data['start_time'] < apt.end_time) or \
               (data['end_time'] > apt.start_time and data['end_time'] <= apt.end_time) or \
               (data['start_time'] <= apt.start_time and data['end_time'] >= apt.end_time):
                raise serializers.ValidationError(
                    "Conflit d'horaire: le médecin a déjà un rendez-vous à cette période."
                )
        return data


class AppointmentStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=['pending', 'confirmed', 'cancelled', 'completed'])
    notes = serializers.CharField(required=False, allow_blank=True)
