'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import api from '@/lib/api';
import { Patient } from '@/types';
import { formatDate } from '@/lib/utils';
import { Loader2, Search } from 'lucide-react';

export default function AdminPatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/patients/', { params: { search } }).then((res) => {
      setPatients(res.data.results || res.data);
    }).finally(() => setLoading(false));
  }, [search]);

  return (
    <div className="space-y-6">
      <DashboardHeader title="Patients" description="Gestion des patients" />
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
                  <TableHead>Allergies</TableHead>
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
                      <TableCell>{p.allergies || '—'}</TableCell>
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
