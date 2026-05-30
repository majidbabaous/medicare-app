'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import api from '@/lib/api';
import { Doctor } from '@/types';
import { Loader2, Stethoscope } from 'lucide-react';

export default function AdminDoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/doctors/').then((res) => {
      setDoctors(res.data.results || res.data);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <DashboardHeader title="Médecins" description="Gestion des médecins" />
      <Card>
        <CardContent className="p-6">
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Médecin</TableHead>
                  <TableHead>Spécialité</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Téléphone</TableHead>
                  <TableHead>Honoraires</TableHead>
                  <TableHead>Jours</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {doctors.length === 0 ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-12 text-muted-foreground">Aucun médecin trouvé</TableCell></TableRow>
                ) : (
                  doctors.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell className="font-medium">{d.full_name}</TableCell>
                      <TableCell><div className="flex items-center gap-1"><Stethoscope className="h-3 w-3" />{d.specialization}</div></TableCell>
                      <TableCell>{d.user?.email}</TableCell>
                      <TableCell>{d.user?.phone}</TableCell>
                      <TableCell>{d.consultation_fee} DH</TableCell>
                      <TableCell className="text-xs">{d.available_days}</TableCell>
                      <TableCell>{d.is_active ? <span className="text-green-600 font-medium">Actif</span> : <span className="text-red-600">Inactif</span>}</TableCell>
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
