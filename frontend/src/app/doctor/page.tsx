'use client';

import { useEffect, useState } from 'react';
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  FileText,
  User,
  Stethoscope,
} from 'lucide-react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import KpiCard from '@/components/dashboards/KpiCard';
import StatusBadge from '@/components/dashboards/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppointmentStore } from '@/store/appointmentStore';
import { useNotificationStore } from '@/store/notificationStore';
import { Appointment } from '@/types';
import { formatDate, formatTime } from '@/lib/utils';
import api from '@/lib/api';

export default function DoctorDashboard() {
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [notes, setNotes] = useState('');
  const [patients, setPatients] = useState<any[]>([]);
  const [patientNotes, setPatientNotes] = useState('');
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [patientDialogOpen, setPatientDialogOpen] = useState(false);

  const { appointments, fetchAppointments, updateStatus, loading } = useAppointmentStore();
  const { fetchNotifications } = useNotificationStore();

  useEffect(() => {
    fetchAppointments();
    fetchNotifications();
  }, []);

  const today = new Date().toISOString().split('T')[0];
  const todayAppointments = appointments.filter((a) => a.appointment_date === today);
  const pendingAppointments = appointments.filter((a) => a.status === 'pending');
  const confirmedAppointments = appointments.filter((a) => a.status === 'confirmed');

  const handleStatus = async (id: number, status: string) => {
    try {
      await updateStatus(id, status, notes);
      if (status === 'completed') {
        setSelectedApt(null);
        setNotes('');
        setDialogOpen(false);
      }
      await fetchAppointments();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const openCompleteDialog = (apt: Appointment) => {
    setSelectedApt(apt);
    setNotes(apt.notes || '');
    setDialogOpen(true);
  };

  const viewPatient = async (patientId: number) => {
    try {
      const res = await api.get(`/patients/${patientId}/`);
      setSelectedPatient(res.data);
      setPatientNotes(res.data.medical_history || '');
      setPatientDialogOpen(true);
    } catch (err) {
      console.error(err);
    }
  };

  const todayConfirmed = appointments.filter(a =>
    a.appointment_date === today && a.status === 'confirmed'
  ).length;
  const todayCompleted = appointments.filter(a =>
    a.appointment_date === today && a.status === 'completed'
  ).length;

  return (
    <div className="space-y-6">
      <DashboardHeader
        title="Tableau de bord médical"
        description="Gérez votre planning et vos patients"
      />

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <KpiCard title="Aujourd'hui" value={todayAppointments.length} icon={CalendarCheck} />
        <KpiCard title="Confirmés aujourd'hui" value={todayConfirmed} icon={CheckCircle2} trendUp />
        <KpiCard title="Terminés" value={todayCompleted} icon={Clock} />
        <KpiCard title="En attente" value={pendingAppointments.length} icon={Stethoscope} />
      </div>

      <Tabs defaultValue="today">
        <TabsList>
          <TabsTrigger value="today">Aujourd'hui</TabsTrigger>
          <TabsTrigger value="pending">En attente ({pendingAppointments.length})</TabsTrigger>
          <TabsTrigger value="all">Tous les rendez-vous</TabsTrigger>
        </TabsList>

        <TabsContent value="today">
          <Card>
            <CardHeader><CardTitle>Planning du jour</CardTitle></CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin" /></div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Heure</TableHead>
                      <TableHead>Motif</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {todayAppointments.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Aucun rendez-vous aujourd'hui</TableCell></TableRow>
                    ) : (
                      todayAppointments.map((apt) => (
                        <TableRow key={apt.id}>
                          <TableCell className="font-medium">{apt.patient_name}</TableCell>
                          <TableCell>{formatTime(apt.start_time)} - {formatTime(apt.end_time)}</TableCell>
                          <TableCell className="max-w-[200px] truncate">{apt.reason}</TableCell>
                          <TableCell><StatusBadge status={apt.status} /></TableCell>
                          <TableCell>
                            <div className="flex gap-1">
                              {apt.status === 'confirmed' && (
                                <Button size="sm" variant="default" className="h-7 text-xs" onClick={() => openCompleteDialog(apt)}>
                                  <CheckCircle2 className="mr-1 h-3 w-3" /> Terminer
                                </Button>
                              )}
                              {apt.status === 'pending' && (
                                <Button size="sm" variant="default" className="h-7 text-xs" onClick={() => handleStatus(apt.id, 'confirmed')}>
                                  Accepter
                                </Button>
                              )}
                              {(apt.status === 'pending' || apt.status === 'confirmed') && (
                                <Button size="sm" variant="outline" className="h-7 text-xs text-destructive" onClick={() => handleStatus(apt.id, 'cancelled')}>
                                  <XCircle className="mr-1 h-3 w-3" /> Refuser
                                </Button>
                              )}
                              {apt.patient_details && (
                                <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => apt.patient_details && viewPatient(apt.patient_details.id)}>
                                  <User className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending">
          <Card>
            <CardHeader><CardTitle>Demandes en attente</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Heure</TableHead>
                    <TableHead>Motif</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {pendingAppointments.length === 0 ? (
                    <TableRow><TableCell colSpan={5} className="text-center py-8 text-muted-foreground">Aucune demande en attente</TableCell></TableRow>
                  ) : (
                    pendingAppointments.map((apt) => (
                      <TableRow key={apt.id}>
                        <TableCell className="font-medium">{apt.patient_name}</TableCell>
                        <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                        <TableCell>{formatTime(apt.start_time)}</TableCell>
                        <TableCell className="max-w-[200px] truncate">{apt.reason}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button size="sm" variant="default" className="h-7 text-xs" onClick={() => handleStatus(apt.id, 'confirmed')}>
                              <CheckCircle2 className="mr-1 h-3 w-3" /> Accepter
                            </Button>
                            <Button size="sm" variant="outline" className="h-7 text-xs text-destructive" onClick={() => handleStatus(apt.id, 'cancelled')}>
                              <XCircle className="mr-1 h-3 w-3" /> Refuser
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="all">
          <Card>
            <CardHeader><CardTitle>Tous les rendez-vous</CardTitle></CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Heure</TableHead>
                    <TableHead>Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {appointments.length === 0 ? (
                    <TableRow><TableCell colSpan={4} className="text-center py-8 text-muted-foreground">Aucun rendez-vous</TableCell></TableRow>
                  ) : (
                    appointments.map((apt) => (
                      <TableRow key={apt.id}>
                        <TableCell className="font-medium">{apt.patient_name}</TableCell>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogHeader>
          <DialogTitle>Terminer le rendez-vous</DialogTitle>
        </DialogHeader>
        {selectedApt && (
          <div className="space-y-4">
            <div className="rounded-lg bg-muted p-3 space-y-1">
              <p className="text-sm"><strong>Patient:</strong> {selectedApt.patient_name}</p>
              <p className="text-sm"><strong>Motif:</strong> {selectedApt.reason}</p>
              <p className="text-sm"><strong>Date:</strong> {formatDate(selectedApt.appointment_date)}</p>
            </div>
            <div>
              <label className="text-sm font-medium">Notes médicales</label>
              <textarea
                className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm mt-1"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ajouter des notes sur la consultation..."
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
              <Button onClick={() => handleStatus(selectedApt.id, 'completed')}>
                Confirmer la fin de la consultation
              </Button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={patientDialogOpen} onOpenChange={setPatientDialogOpen}>
        <DialogHeader>
          <DialogTitle>Détails du patient</DialogTitle>
        </DialogHeader>
        {selectedPatient && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><strong>Nom:</strong> {selectedPatient.full_name}</div>
              <div><strong>Email:</strong> {selectedPatient.user?.email}</div>
              <div><strong>Téléphone:</strong> {selectedPatient.user?.phone}</div>
              <div><strong>Genre:</strong> {selectedPatient.gender === 'M' ? 'Masculin' : 'Féminin'}</div>
              <div><strong>Groupe sanguin:</strong> {selectedPatient.blood_group}</div>
              <div><strong>Allergies:</strong> {selectedPatient.allergies || 'Aucune'}</div>
            </div>
            <div>
              <p className="text-sm font-medium">Antécédents médicaux</p>
              <p className="text-sm text-muted-foreground mt-1">{selectedPatient.medical_history || 'Aucun antécédent'}</p>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
