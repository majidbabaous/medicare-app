'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAppointmentStore } from '@/store/appointmentStore';
import { Appointment } from '@/types';
import { formatDate, formatTime } from '@/lib/utils';
import { FileText, Loader2 } from 'lucide-react';

export default function DoctorNotesPage() {
  const { appointments, fetchAppointments, updateStatus, loading } = useAppointmentStore();
  const [selected, setSelected] = useState<Appointment | null>(null);
  const [notes, setNotes] = useState('');

  useEffect(() => { fetchAppointments(); }, []);

  const openNotes = (apt: Appointment) => {
    setSelected(apt);
    setNotes(apt.notes || '');
  };

  const saveNotes = async () => {
    if (!selected) return;
    try {
      await updateStatus(selected.id, selected.status, notes);
      setSelected(null);
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <DashboardHeader title="Notes médicales" description="Ajoutez des notes aux consultations" />
      <Card>
        <CardHeader><CardTitle>Consultations</CardTitle></CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appointments.filter(a => a.status === 'completed' || a.status === 'confirmed').length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-12 text-muted-foreground">Aucune consultation avec notes</TableCell></TableRow>
                ) : (
                  appointments.filter(a => a.status === 'completed' || a.status === 'confirmed').map((apt) => (
                    <TableRow key={apt.id}>
                      <TableCell className="font-medium">{apt.patient_name}</TableCell>
                      <TableCell>{formatDate(apt.appointment_date)} {formatTime(apt.start_time)}</TableCell>
                      <TableCell className="max-w-[200px] truncate">{apt.reason}</TableCell>
                      <TableCell className="max-w-[200px] truncate text-muted-foreground">{apt.notes || '—'}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline" onClick={() => openNotes(apt)}>
                          <FileText className="mr-1 h-3 w-3" />{apt.notes ? 'Modifier' : 'Ajouter'}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogHeader><DialogTitle>Notes médicales</DialogTitle></DialogHeader>
        {selected && (
          <div className="space-y-4">
            <div className="rounded-lg bg-muted p-3 space-y-1 text-sm">
              <p><strong>Patient:</strong> {selected.patient_name}</p>
              <p><strong>Date:</strong> {formatDate(selected.appointment_date)} à {formatTime(selected.start_time)}</p>
              <p><strong>Motif:</strong> {selected.reason}</p>
            </div>
            <textarea
              className="flex min-h-[150px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm"
              value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Notes de consultation, observations, prescriptions..."
            />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setSelected(null)}>Annuler</Button>
              <Button onClick={saveNotes}>Enregistrer les notes</Button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
