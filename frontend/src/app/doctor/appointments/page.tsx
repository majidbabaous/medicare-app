'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import StatusBadge from '@/components/dashboards/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { useAppointmentStore } from '@/store/appointmentStore';
import { formatDate, formatTime } from '@/lib/utils';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';

export default function DoctorAppointmentsPage() {
  const { appointments, fetchAppointments, updateStatus, loading } = useAppointmentStore();
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const params: Record<string, string> = {};
    if (filterStatus) params.status = filterStatus;
    fetchAppointments(params);
  }, [filterStatus]);

  return (
    <div className="space-y-6">
      <DashboardHeader title="Mes rendez-vous" description="Gérez tous vos rendez-vous" />
      <Card>
        <CardContent className="p-6">
          <div className="flex gap-4 mb-4">
            <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">Tous les statuts</option>
              <option value="pending">En attente</option>
              <option value="confirmed">Confirmé</option>
              <option value="completed">Terminé</option>
              <option value="cancelled">Annulé</option>
            </Select>
          </div>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">Aucun rendez-vous</TableCell></TableRow>
                ) : (
                  appointments.map((apt) => (
                    <TableRow key={apt.id}>
                      <TableCell className="font-medium">{apt.patient_name}</TableCell>
                      <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                      <TableCell>{formatTime(apt.start_time)} - {formatTime(apt.end_time)}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{apt.reason}</TableCell>
                      <TableCell><StatusBadge status={apt.status} /></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {apt.status === 'pending' && (
                            <>
                              <Button size="sm" variant="default" className="h-7 text-xs" onClick={() => updateStatus(apt.id, 'confirmed')}><CheckCircle2 className="mr-1 h-3 w-3" />Accepter</Button>
                              <Button size="sm" variant="outline" className="h-7 text-xs text-destructive" onClick={() => updateStatus(apt.id, 'cancelled')}><XCircle className="mr-1 h-3 w-3" />Refuser</Button>
                            </>
                          )}
                          {apt.status === 'confirmed' && (
                            <Button size="sm" variant="default" className="h-7 text-xs" onClick={() => updateStatus(apt.id, 'completed')}>Terminer</Button>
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
    </div>
  );
}
