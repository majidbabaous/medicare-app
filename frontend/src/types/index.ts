export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  role: 'admin' | 'doctor' | 'patient';
  phone: string;
  avatar: string | null;
}

export interface LoginResponse {
  access: string;
  refresh: string;
  user: User;
}

export interface Patient {
  id: number;
  user: User;
  full_name: string;
  date_of_birth: string;
  gender: string;
  address: string;
  emergency_contact: string;
  emergency_phone: string;
  blood_group: string;
  allergies: string;
  medical_history: string;
  created_at: string;
  updated_at: string;
}

export interface Doctor {
  id: number;
  user: User;
  full_name: string;
  specialization: string;
  license_number: string;
  bio: string;
  consultation_fee: string;
  available_days: string;
  start_time: string;
  end_time: string;
  slot_duration: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Appointment {
  id: number;
  patient: number;
  doctor: number;
  patient_details?: Patient;
  doctor_details?: Doctor;
  patient_name: string;
  doctor_name: string;
  appointment_date: string;
  start_time: string;
  end_time: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  reason: string;
  notes: string;
  created_by: number;
  created_at: string;
  updated_at: string;
}

export interface AvailabilitySlot {
  start: string;
  end: string;
  available: boolean;
}

export interface AvailabilityResponse {
  date: string;
  available: boolean;
  slots: AvailabilitySlot[];
  message?: string;
}

export interface Notification {
  id: number;
  user: number;
  title: string;
  message: string;
  type: string;
  is_read: boolean;
  created_at: string;
}

export interface ReportAppointments {
  total: number;
  by_status: { status: string; count: number; label: string }[];
  over_time: { period: string; count: number }[];
}

export interface DoctorWorkload {
  doctor_id: number;
  doctor_name: string;
  specialization: string;
  total_appointments: number;
  confirmed: number;
  completed: number;
  cancelled: number;
}

export interface PatientDemographics {
  total_patients: number;
  by_gender: { gender: string; gender_label: string; count: number }[];
  by_age_range: { range: string; count: number }[];
}
