'use client';

import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  Clock,
  Loader2,
  User,
  Stethoscope,
  CalendarPlus,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import KpiCard from '@/components/dashboards/KpiCard';
import StatusBadge from '@/components/dashboards/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatDate, formatTime } from '@/lib/utils';
import api from '@/lib/api';

interface DoctorOption {
  id: number;
  full_name: string;
  specialization: string;
}

export default function PatientDashboard() {
  const [upcomingCount, setUpcomingCount] = useState(0);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);

  const { appointments, fetchAppointments, createAppointment, loading } = useAppointmentStore();
  const { fetchNotifications } = useNotificationStore();

  useEffect(() => {
    fetchAppointments();
    fetchNotifications();
  }, []);

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const upcoming = appointments.filter(
      (a) => a.appointment_date >= today && (a.status === 'confirmed' || a.status === 'pending')
    );
    setUpcomingCount(upcoming.length);
  }, [appointments]);

  const openBooking = async () => {
    try {
      const res = await api.get('/doctors/');
      setDoctors(res.data.results || res.data);
      setBookingOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const loadSlots = async (doctorId: string, date: string) => {
    if (!doctorId || !date) return;
    setLoadingSlots(true);
    setSelectedSlot('');
    try {
      const res = await api.get(`/doctors/${doctorId}/availability/`, {
        params: { date },
      });
      setAvailableSlots(res.data.slots || []);
    } catch {
      setAvailableSlots([]);
    } finally {
      setLoadingSlots(false);
    }
  };

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      loadSlots(selectedDoctor, selectedDate);
    }
  }, [selectedDoctor, selectedDate]);

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) {
      alert('Veuillez remplir tous les champs');
      return;
    }
    try {
      const [h, m] = selectedSlot.split(':').map(Number);
      const endMinutes = h * 60 + m + 30;
      const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

      await createAppointment({
        doctor: parseInt(selectedDoctor),
        appointment_date: selectedDate,
        start_time: selectedSlot,
        end_time: endTime,
        reason,
      } as any);

      setBookingOpen(false);
      setSelectedDoctor('');
      setSelectedDate('');
      setSelectedSlot('');
      setReason('');
      setAvailableSlots([]);
      await fetchAppointments();
    } catch (err: any) {
      const detail = err.response?.data?.detail;
      if (typeof detail === 'string') alert(detail);
      else if (Array.isArray(detail)) alert(detail.join(', '));
      else alert('Erreur lors de la réservation');
    }
  };

  const upcomingAppointments = appointments.filter(
    (a) => a.appointment_date >= new Date().toISOString().split('T')[0] &&
      (a.status === 'confirmed' || a.status === 'pending')
  );
  const pastAppointments = appointments.filter(
    (a) => a.appointment_date < new Date().toISOString().split('T')[0] || a.status === 'completed' || a.status === 'cancelled'
  );

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Mon espace patient"
        description="Gérez vos rendez-vous médicaux"
      />

      <div className="grid gap-4 md:grid-cols-3">
        <KpiCard title="Rendez-vous à venir" value={upcomingCount} icon={CalendarCheck} />
        <KpiCard title="Total rendez-vous" value={appointments.length} icon={Clock} />
        <KpiCard title="Médecins disponibles" value={doctors.length || '...'} icon={Stethoscope} />
      </div>

      <div className="flex justify-end">
        <Button onClick={openBooking}>
          <CalendarPlus className="mr-2 h-4 w-4" />
          Prendre un rendez-vous
        </Button>
      </div>

      <Tabs defaultValue="upcoming">
        <TabsList>
          <TabsTrigger value="upcoming">À venir ({upcomingAppointments.length})</TabsTrigger>
          <TabsTrigger value="past">Passés ({pastAppointments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="upcoming">
          <Card>
            <CardContent className="p-0">
              {loading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Médecin</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Heure</TableHead>
                      <TableHead>Motif</TableHead>
                      <TableHead>Statut</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {upcomingAppointments.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Aucun rendez-vous à venir</TableCell></TableRow>
                    ) : (
                      upcomingAppointments.map((apt) => (
                        <TableRow key={apt.id}>
                          <TableCell className="font-medium">{apt.doctor_name}</TableCell>
                          <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                          <TableCell>{formatTime(apt.start_time)}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{apt.reason}</TableCell>
                          <TableCell><StatusBadge status={apt.status} /></TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="past">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Médecin</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Heure</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pastAppointments.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Aucun rendez-vous passé</TableCell></TableRow>
                  ) : (
                    pastAppointments.map((apt) => (
                      <TableRow key={apt.id}>
                        <TableCell className="font-medium">{apt.doctor_name}</TableCell>
                        <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                        <TableCell>{formatTime(apt.start_time)}</TableCell>
                        <TableCell><StatusBadge status={apt.status} /></TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogHeader>
          <DialogTitle>Prendre un rendez-vous</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Médecin</label>
            <Select value={selectedDoctor} onChange={(e) => { setSelectedDoctor(e.target.value); setSelectedSlot(''); }}>
              <option value="">Choisir un médecin</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>{d.full_name} - {d.specialization}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Date</label>
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(''); }}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>
          {loadingSlots ? (
            <div className="flex items-center justify-center py-4"><Loader2 className="h-5 w-5 animate-spin" /></div>
          ) : availableSlots.length > 0 ? (
            <div>
              <label className="text-sm font-medium">Créneaux disponibles</label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {availableSlots.filter(s => s.available).map((slot) => (
                  <button
                    key={slot.start}
                    type="button"
                    onClick={() => setSelectedSlot(slot.start)}
                    className={`rounded-lg border-2 px-3 py-2 text-sm transition-all ${
                      selectedSlot === slot.start
                        ? 'border-primary bg-primary/10 text-primary'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {slot.start}
                  </button>
                ))}
                {availableSlots.filter(s => s.available).length === 0 && (
                  <p className="col-span-3 text-sm text-muted-foreground text-center py-2">Aucun créneau disponible</p>
                )}
              </div>
            </div>
          ) : selectedDoctor && selectedDate ? (
            <p className="text-sm text-muted-foreground text-center py-2">Médecin non disponible ce jour</p>
          ) : null}
          <div>
            <label className="text-sm font-medium">Motif de la consultation</label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm mt-1"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Décrivez brièvement le motif..."
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBookingOpen(false)}>Annuler</Button>
            <Button onClick={handleBook} disabled={!selectedDoctor || !selectedDate || !selectedSlot}>
              Confirmer le rendez-vous
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
