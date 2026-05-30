'use client';

import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  Users,
  Stethoscope,
  Clock,
  Loader2,
  BarChart3,
  Activity,
  UserPlus,
} from 'lucide-react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import KpiCard from '@/components/dashboards/KpiCard';
import StatusBadge from '@/components/dashboards/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import api from '@/lib/api';
import { Appointment, DoctorWorkload, PatientDemographics, ReportAppointments } from '@/types';
import { formatDate, formatTime } from '@/lib/utils';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useNotificationStore } from '@/store/notificationStore';

export default function AdminDashboard() {
  const [report, setReport] = useState<ReportAppointments | null>(null);
  const [workload, setWorkload] = useState<DoctorWorkload[]>([]);
  const [demographics, setDemographics] = useState<PatientDemographics | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookPatient, setBookPatient] = useState('');
  const [bookDoctor, setBookDoctor] = useState('');
  const [bookDate, setBookDate] = useState('');
  const [bookTime, setBookTime] = useState('');
  const [bookReason, setBookReason] = useState('');
  const [doctors, setDoctors] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);

  const { appointments, fetchAppointments, updateStatus } = useAppointmentStore();
  const { fetchNotifications } = useNotificationStore();

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [reportRes, workloadRes, demoRes] = await Promise.all([
          api.get('/reports/appointments/'),
          api.get('/reports/doctors/workload/'),
          api.get('/reports/patients/demographics/'),
        ]);
        setReport(reportRes.data);
        setWorkload(workloadRes.data);
        setDemographics(demoRes.data);
        await fetchAppointments();
        await fetchNotifications();
      } catch (err) {
        console.error('Error loading admin data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const openBooking = async () => {
    try {
      const [docsRes, patsRes] = await Promise.all([
        api.get('/doctors/'),
        api.get('/patients/'),
      ]);
      setDoctors(docsRes.data.results || docsRes.data);
      setPatients(patsRes.data.results || patsRes.data);
      setBookingOpen(true);
    } catch (err) {
      console.error('Error loading data for booking:', err);
    }
  };

  const handleBook = async () => {
    try {
      const startTime = bookTime;
      const [h, m] = startTime.split(':').map(Number);
      const endMinutes = h * 60 + m + 30;
      const endTime = `${String(Math.floor(endMinutes / 60)).padStart(2, '0')}:${String(endMinutes % 60).padStart(2, '0')}`;

      await api.post('/appointments/', {
        patient: parseInt(bookPatient),
        doctor: parseInt(bookDoctor),
        appointment_date: bookDate,
        start_time: startTime,
        end_time: endTime,
        reason: bookReason,
      });

      setBookingOpen(false);
      setBookPatient('');
      setBookDoctor('');
      setBookDate('');
      setBookTime('');
      setBookReason('');
      await fetchAppointments();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Erreur lors de la création du rendez-vous');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const totalAppointments = report?.total || 0;
  const confirmedCount = report?.by_status?.find(s => s.status === 'confirmed')?.count || 0;
  const pendingCount = report?.by_status?.find(s => s.status === 'pending')?.count || 0;
  const totalDoctors = workload.length;
  const totalPatients = demographics?.total_patients || 0;

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Tableau de bord administrateur"
        description="Vue d'ensemble de la plateforme"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Total Rendez-vous" value={totalAppointments} icon={CalendarCheck} />
        <KpiCard title="Confirmés" value={confirmedCount} icon={Activity} trend="+12% ce mois" trendUp />
        <KpiCard title="En attente" value={pendingCount} icon={Clock} />
        <KpiCard title="Médecins" value={totalDoctors} icon={Stethoscope} />
        <KpiCard title="Patients" value={totalPatients} icon={Users} />
        <KpiCard title="Taux d'occupation" value={totalAppointments > 0 ? `${Math.round((confirmedCount / totalAppointments) * 100)}%` : '0%'} icon={BarChart3} />
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Rendez-vous récents</CardTitle>
          <Button onClick={openBooking} size="sm">
            <UserPlus className="mr-2 h-4 w-4" />
            Nouveau rendez-vous
          </Button>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Patient</TableHead>
                <TableHead>Médecin</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Heure</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {appointments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                    Aucun rendez-vous trouvé
                  </TableCell>
                </TableRow>
              ) : (
                appointments.slice(0, 10).map((apt) => (
                  <TableRow key={apt.id}>
                    <TableCell className="font-medium">{apt.patient_name}</TableCell>
                    <TableCell>{apt.doctor_name}</TableCell>
                    <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                    <TableCell>{formatTime(apt.start_time)}</TableCell>
                    <TableCell><StatusBadge status={apt.status} /></TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        {apt.status === 'pending' && (
                          <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => updateStatus(apt.id, 'confirmed')}>
                            Confirmer
                          </Button>
                        )}
                        {apt.status !== 'cancelled' && apt.status !== 'completed' && (
                          <Button size="sm" variant="outline" className="h-7 text-xs text-destructive" onClick={() => updateStatus(apt.id, 'cancelled')}>
                            Annuler
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Charge de travail des médecins</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Médecin</TableHead>
                  <TableHead>Spécialité</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Confirmé</TableHead>
                  <TableHead>Terminé</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workload.map((doc) => (
                  <TableRow key={doc.doctor_id}>
                    <TableCell className="font-medium">{doc.doctor_name}</TableCell>
                    <TableCell>{doc.specialization}</TableCell>
                    <TableCell>{doc.total_appointments}</TableCell>
                    <TableCell>{doc.confirmed}</TableCell>
                    <TableCell>{doc.completed}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Démographie des patients</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Par genre</p>
              <div className="space-y-2">
                {demographics?.by_gender?.map((g) => (
                  <div key={g.gender} className="flex items-center justify-between text-sm">
                    <span>{g.gender_label}</span>
                    <span className="font-medium">{g.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <p className="text-sm font-medium mb-2">Tranches d'âge</p>
              <div className="space-y-2">
                {demographics?.by_age_range?.map((a) => (
                  <div key={a.range} className="flex items-center justify-between text-sm">
                    <span>{a.range} ans</span>
                    <span className="font-medium">{a.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={bookingOpen} onOpenChange={setBookingOpen}>
        <DialogHeader>
          <DialogTitle>Nouveau rendez-vous</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium">Patient</label>
            <Select value={bookPatient} onChange={(e) => setBookPatient(e.target.value)}>
              <option value="">Sélectionner un patient</option>
              {patients.map((p: any) => (
                <option key={p.id} value={p.id}>{p.full_name}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Médecin</label>
            <Select value={bookDoctor} onChange={(e) => setBookDoctor(e.target.value)}>
              <option value="">Sélectionner un médecin</option>
              {doctors.map((d: any) => (
                <option key={d.id} value={d.id}>{d.full_name} - {d.specialization}</option>
              ))}
            </Select>
          </div>
          <div>
            <label className="text-sm font-medium">Date</label>
            <Input type="date" value={bookDate} onChange={(e) => setBookDate(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Heure</label>
            <Input type="time" value={bookTime} onChange={(e) => setBookTime(e.target.value)} />
          </div>
          <div>
            <label className="text-sm font-medium">Motif</label>
            <textarea
              className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
              value={bookReason}
              onChange={(e) => setBookReason(e.target.value)}
              placeholder="Motif de la consultation"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setBookingOpen(false)}>Annuler</Button>
            <Button onClick={handleBook}>Créer le rendez-vous</Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
