import { create } from 'zustand';
import api from '@/lib/api';
import { Appointment } from '@/types';

interface AppointmentState {
  appointments: Appointment[];
  loading: boolean;
  error: string | null;
  fetchAppointments: (params?: Record<string, string>) => Promise<void>;
  updateStatus: (id: number, status: string, notes?: string) => Promise<void>;
  createAppointment: (data: Partial<Appointment>) => Promise<Appointment>;
  deleteAppointment: (id: number) => Promise<void>;
}

export const useAppointmentStore = create<AppointmentState>((set) => ({
  appointments: [],
  loading: false,
  error: null,

  fetchAppointments: async (params) => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/appointments/', { params });
      set({ appointments: response.data.results || response.data, loading: false });
    } catch (err: any) {
      set({ error: err.response?.data?.detail || 'Erreur lors du chargement des rendez-vous', loading: false });
    }
  },

  updateStatus: async (id, status, notes) => {
    try {
      const response = await api.patch(`/appointments/${id}/status/`, { status, notes });
      set((state) => ({
        appointments: state.appointments.map((a) =>
          a.id === id ? response.data : a
        ),
      }));
    } catch (err: any) {
      throw new Error(err.response?.data?.detail || 'Erreur lors de la mise à jour');
    }
  },

  createAppointment: async (data) => {
    const response = await api.post('/appointments/', data);
    set((state) => ({ appointments: [response.data, ...state.appointments] }));
    return response.data;
  },

  deleteAppointment: async (id) => {
    await api.delete(`/appointments/${id}/`);
    set((state) => ({
      appointments: state.appointments.filter((a) => a.id !== id),
    }));
  },
}));
