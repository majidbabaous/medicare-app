'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Dialog, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import api from '@/lib/api';
import { Patient } from '@/types';
import { Loader2, Search, User } from 'lucide-react';

export default function DoctorPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Patient | null>(null);

  useEffect(() => {
    setLoading(true);
    api.get('/patients/', { params: { search } }).then((res) => {
      setPatients(res.data.results || res.data);
    }).finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="space-y-6">
      <DashboardHeader title="Mes patients" description="Liste des patients" />
      <Card>
        <CardContent className="p-6">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input className="pl-9" placeholder="Rechercher un patient..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nom</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Genre</TableHead>
                  <TableHead>Groupe sanguin</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {patients.length === 0 ? (
                  <TableRow><TableCell colSpan={6} className="text-center py-12 text-muted-foreground">Aucun patient trouvé</TableCell></TableRow>
                ) : (
                  patients.map((p) => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{p.full_name}</TableCell>
                      <TableCell>{p.user?.email}</TableCell>
                      <TableCell>{p.user?.phone}</TableCell>
                      <TableCell>{p.gender === 'M' ? 'Masculin' : 'Féminin'}</TableCell>
                      <TableCell>{p.blood_group}</TableCell>
                      <TableCell><Button size="sm" variant="outline" onClick={() => setSelected(p)}><User className="mr-1 h-3 w-3" />Détails</Button></TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogHeader><DialogTitle>Détails du patient</DialogTitle></DialogHeader>
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><strong>Nom:</strong> {selected.full_name}</div>
              <div><strong>Email:</strong> {selected.user?.email}</div>
              <div><strong>Téléphone:</strong> {selected.user?.phone}</div>
              <div><strong>Genre:</strong> {selected.gender === 'M' ? 'Masculin' : 'Féminin'}</div>
              <div><strong>Groupe sanguin:</strong> {selected.blood_group}</div>
              <div><strong>Allergies:</strong> {selected.allergies || 'Aucune'}</div>
            </div>
            <p className="text-sm"><strong>Adresse:</strong> {selected.address || 'Non renseignée'}</p>
            <p className="text-sm"><strong>Contact urgence:</strong> {selected.emergency_contact} ({selected.emergency_phone})</p>
            <p className="text-sm"><strong>Antécédents:</strong> {selected.medical_history || 'Aucun'}</p>
          </div>
        )}
      </Dialog>
    </div>
  );
}
