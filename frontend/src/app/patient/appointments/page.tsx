'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import StatusBadge from '@/components/dashboards/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppointmentStore } from '@/store/appointmentStore';
import { formatDate, formatTime } from '@/lib/utils';
import { Loader2, CalendarPlus } from 'lucide-react';
import api from '@/lib/api';

interface DoctorOption { id: number; full_name: string; specialization: string }

export default function PatientAppointmentsPage() {
  const { appointments, fetchAppointments, createAppointment, loading } = useAppointmentStore();
  const [bookingOpen, setBookingOpen] = useState(false);
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => { fetchAppointments(); }, []);

  const openBooking = async () => {
    const res = await api.get('/doctors/');
    setDoctors(res.data.results || res.data);
    setBookingOpen(true);
  };

  useEffect(() => {
    if (!selectedDoctor || !selectedDate) { setAvailableSlots([]); return; }
    setLoadingSlots(true);
    api.get(`/doctors/${selectedDoctor}/availability/`, { params: { date: selectedDate } })
      .then((res) => setAvailableSlots(res.data.slots || []))
      .catch(() => setAvailableSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDoctor, selectedDate]);

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) return;
    const [h, m] = selectedSlot.split(':').map(Number);
    const endMin = h * 60 + m + 30;
    const endTime = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
    try {
      await createAppointment({ doctor: parseInt(selectedDoctor), appointment_date: selectedDate, start_time: selectedSlot, end_time: endTime, reason } as any);
      setBookingOpen(false);
      setSelectedDoctor(''); setSelectedDate(''); setSelectedSlot(''); setReason(''); setAvailableSlots([]);
    } catch (err: any) {
      const d = err.response?.data?.detail;
      alert(typeof d === 'string' ? d : 'Erreur lors de la réservation');
    }
  };

  const upcoming = appointments.filter(a => a.appointment_date >= new Date().toISOString().split('T')[0] && ['confirmed', 'pending'].includes(a.status));
  const past = appointments.filter(a => a.appointment_date < new Date().toISOString().split('T')[0] || ['completed', 'cancelled'].includes(a.status));

  return (
    <div className="space-y-6">
      <DashboardHeader title="Mes rendez-vous" description="Consultez et gérez vos rendez-vous" />
      <div className="flex justify-end">
        <Button onClick={openBooking}><CalendarPlus className="mr-2 h-4 w-4" />Prendre un rendez-vous</Button>
      </div>
      <Card>
        <CardContent className="p-6">
          <Tabs defaultValue="upcoming">
            <TabsList><TabsTrigger value="upcoming">À venir ({upcoming.length})</TabsTrigger><TabsTrigger value="past">Passés ({past.length})</TabsTrigger></TabsList>
            <TabsContent value="upcoming">
              {loading ? <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div> : (
                <Table>
                  <TableHeader>
                    <TableRow><TableHead>Médecin</TableHead><TableHead>Date</TableHead><TableHead>Heure</TableHead><TableHead>Motif</TableHead><TableHead>Statut</TableHead></TableRow>
                  </TableHeader>
                  <TableBody>
                    {upcoming.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">Aucun rendez-vous à venir</TableCell></TableRow> : (
                      upcoming.map(apt => (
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
            </TabsContent>
            <TabsContent value="past">
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Médecin</TableHead><TableHead>Date</TableHead><TableHead>Heure</TableHead><TableHead>Statut</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {past.length === 0 ? <TableRow><TableCell colSpan={4} className="text-center py-12 text-muted-foreground">Aucun rendez-vous passé</TableCell></TableRow> : (
                    past.map(apt => (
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
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogHeader><DialogTitle>Nouveau rendez-vous</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><label className="text-sm font-medium">Médecin</label>
            <Select value={selectedDoctor} onChange={e => { setSelectedDoctor(e.target.value); setSelectedSlot(''); }}>
              <option value="">Choisir</option>
              {doctors.map(d => <option key={d.id} value={d.id}>{d.full_name} - {d.specialization}</option>)}
            </Select>
          </div>
          <div><label className="text-sm font-medium">Date</label>
            <Input type="date" value={selectedDate} onChange={e => { setSelectedDate(e.target.value); setSelectedSlot(''); }} min={new Date().toISOString().split('T')[0]} />
          </div>
          {loadingSlots ? <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin" /></div> : availableSlots.filter(s => s.available).length > 0 ? (
            <div><label className="text-sm font-medium">Créneaux</label>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {availableSlots.filter(s => s.available).map(slot => (
                  <button key={slot.start} type="button" onClick={() => setSelectedSlot(slot.start)}
                    className={`rounded-lg border-2 px-3 py-2 text-sm transition-all ${selectedSlot === slot.start ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}>{slot.start}</button>
                ))}
              </div>
            </div>
          ) : selectedDoctor && selectedDate ? <p className="text-sm text-muted-foreground text-center py-2">Aucun créneau disponible ce jour</p> : null}
          <div><label className="text-sm font-medium">Motif</label>
            <textarea className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm mt-1" value={reason} onChange={e => setReason(e.target.value)} placeholder="Motif de la consultation" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBookingOpen(false)}>Annuler</Button>
            <Button onClick={handleBook} disabled={!selectedDoctor || !selectedDate || !selectedSlot}>Confirmer</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
