'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import api from '@/lib/api';
import { Doctor } from '@/types';
import { Loader2, Stethoscope, CalendarPlus } from 'lucide-react';

export default function PatientDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [availableSlots, setAvailableSlots] = useState<any[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [reason, setReason] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);

  useEffect(() => {
    api.get('/doctors/').then(res => setDoctors(res.data.results || res.data)).finally(() => setLoading(false));
  }, []);

  const openBooking = (docId: number) => {
    setSelectedDoctor(String(docId));
    setBookingOpen(true);
  };

  useEffect(() => {
    if (!selectedDoctor || !selectedDate) { setAvailableSlots([]); return; }
    setLoadingSlots(true);
    api.get(`/doctors/${selectedDoctor}/availability/`, { params: { date: selectedDate } })
      .then(res => setAvailableSlots(res.data.slots || []))
      .catch(() => setAvailableSlots([]))
      .finally(() => setLoadingSlots(false));
  }, [selectedDoctor, selectedDate]);

  const handleBook = async () => {
    if (!selectedDoctor || !selectedDate || !selectedSlot) return;
    const [h, m] = selectedSlot.split(':').map(Number);
    const endMin = h * 60 + m + 30;
    const endTime = `${String(Math.floor(endMin / 60)).padStart(2, '0')}:${String(endMin % 60).padStart(2, '0')}`;
    try {
      await api.post('/appointments/', { doctor: parseInt(selectedDoctor), appointment_date: selectedDate, start_time: selectedSlot, end_time: endTime, reason });
      setBookingOpen(false);
      setSelectedDoctor(''); setSelectedDate(''); setSelectedSlot(''); setReason('');
      alert('Rendez-vous créé avec succès !');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Erreur');
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader title="Médecins disponibles" description="Trouvez un médecin et prenez rendez-vous" />
      <Card>
        <CardContent className="p-6">
          {loading ? <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div> : (
            <Table>
              <TableHeader>
                <TableRow><TableHead>Médecin</TableHead><TableHead>Spécialité</TableHead><TableHead>Honoraires</TableHead><TableHead>Disponibilité</TableHead><TableHead>Actions</TableHead></TableRow>
              </TableHeader>
              <TableBody>
                {doctors.length === 0 ? <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">Aucun médecin disponible</TableCell></TableRow> : (
                  doctors.map(d => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.full_name}</TableCell>
                      <TableCell><div className="flex items-center gap-1"><Stethoscope className="h-3 w-3" />{d.specialization}</div></TableCell>
                      <TableCell>{d.consultation_fee} DH</TableCell>
                      <TableCell className="text-xs">{d.available_days} | {d.start_time?.substring(0,5)}-{d.end_time?.substring(0,5)}</TableCell>
                      <TableCell><Button size="sm" onClick={() => openBooking(d.id)}><CalendarPlus className="mr-1 h-3 w-3" />Prendre RDV</Button></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogHeader><DialogTitle>Prendre rendez-vous</DialogTitle></DialogHeader>
        <div className="space-y-4">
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
          ) : selectedDate ? <p className="text-sm text-muted-foreground text-center py-2">Aucun créneau disponible</p> : null}
          <div><label className="text-sm font-medium">Motif</label>
            <textarea className="flex min-h-[80px] w-full rounded-md border-input bg-transparent px-3 py-2 text-sm shadow-sm mt-1 border" value={reason} onChange={e => setReason(e.target.value)} placeholder="Motif de la consultation" />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBookingOpen(false)}>Annuler</Button>
            <Button onClick={handleBook} disabled={!selectedDate || !selectedSlot}>Confirmer</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
