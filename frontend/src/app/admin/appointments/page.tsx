'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import StatusBadge from '@/components/dashboards/StatusBadge';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useAppointmentStore } from '@/store/appointmentStore';
import { formatDate, formatTime } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

export default function AdminAppointmentsPage() {
  const { appointments, fetchAppointments, updateStatus, loading } = useAppointmentStore();
  const [filterStatus, setFilterStatus] = useState('');

  useEffect(() => {
    const params: Record<string, string> = {};
    if (filterStatus) params.status = filterStatus;
    fetchAppointments(params);
  }, [filterStatus]);

  return (
    <div className="space-y-6">
      <DashboardHeader title="Gestion des rendez-vous" description="Tous les rendez-vous de la plateforme" />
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
                  <TableHead>Médecin</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-12 text-muted-foreground">Aucun rendez-vous trouvé</TableCell></TableRow>
                ) : (
                  appointments.map((apt) => (
                    <TableRow key={apt.id}>
                      <TableCell className="font-medium">{apt.patient_name}</TableCell>
                      <TableCell>{apt.doctor_name}</TableCell>
                      <TableCell>{formatDate(apt.appointment_date)}</TableCell>
                      <TableCell>{formatTime(apt.start_time)}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{apt.reason}</TableCell>
                      <TableCell><StatusBadge status={apt.status} /></TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {apt.status === 'pending' && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => updateStatus(apt.id, 'confirmed')}>Confirmer</Button>}
                          {apt.status === 'confirmed' && <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => updateStatus(apt.id, 'completed')}>Terminer</Button>}
                          {apt.status !== 'cancelled' && apt.status !== 'completed' && <Button size="sm" variant="outline" className="h-7 text-xs text-destructive" onClick={() => updateStatus(apt.id, 'cancelled')}>Annuler</Button>}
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
