'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import KpiCard from '@/components/dashboards/KpiCard';
import api from '@/lib/api';
import { ReportAppointments, DoctorWorkload, PatientDemographics } from '@/types';
import { Loader2, BarChart3, Users, Stethoscope, CalendarCheck } from 'lucide-react';

export default function AdminReportsPage() {
  const [report, setReport] = useState<ReportAppointments | null>(null);
  const [workload, setWorkload] = useState<DoctorWorkload[]>([]);
  const [demographics, setDemographics] = useState<PatientDemographics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/reports/appointments/'),
      api.get('/reports/doctors/workload/'),
      api.get('/reports/patients/demographics/'),
    ]).then(([r, w, d]) => {
      setReport(r.data);
      setWorkload(w.data);
      setDemographics(d.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <DashboardHeader title="Rapports et analyses" description="Indicateurs et statistiques" />
      <div className="grid gap-4 md:grid-cols-4">
        <KpiCard title="Total rendez-vous" value={report?.total || 0} icon={CalendarCheck} />
        <KpiCard title="Patients" value={demographics?.total_patients || 0} icon={Users} />
        <KpiCard title="Médecins" value={workload.length} icon={Stethoscope} />
        <KpiCard title="Taux complétion" value={report?.total ? `${Math.round(((report.by_status.find(s => s.status === 'completed')?.count || 0) / report.total) * 100)}%` : '0%'} icon={BarChart3} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>Statistiques des rendez-vous</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {report?.by_status.map((s) => (
                <div key={s.status} className="flex items-center justify-between">
                  <span>{s.label}</span>
                  <div className="flex items-center gap-2">
                    <div className="h-2 bg-primary/20 rounded-full" style={{ width: `${(s.count / (report?.total || 1)) * 200}px` }} />
                    <span className="font-medium text-sm w-8 text-right">{s.count}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Démographie des patients</CardTitle></CardHeader>
          <CardContent>
            <p className="text-sm font-medium mb-2">Par genre</p>
            {demographics?.by_gender.map((g) => (
              <div key={g.gender} className="flex justify-between text-sm py-1"><span>{g.gender_label}</span><span className="font-medium">{g.count}</span></div>
            ))}
            <p className="text-sm font-medium mt-4 mb-2">Tranches d'âge</p>
            {demographics?.by_age_range.map((a) => (
              <div key={a.range} className="flex justify-between text-sm py-1"><span>{a.range} ans</span><span className="font-medium">{a.count}</span></div>
            ))}
          </CardContent>
        </Card>
      </div>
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
                <TableHead>Annulé</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {workload.map((doc) => (
                <TableRow key={doc.doctor_id}>
                  <TableCell className="font-medium">{doc.doctor_name}</TableCell>
                  <TableCell>{doc.specialization}</TableCell>
                  <TableCell>{doc.total_appointments}</TableCell>
                  <TableCell className="text-green-600">{doc.confirmed}</TableCell>
                  <TableCell className="text-blue-600">{doc.completed}</TableCell>
                  <TableCell className="text-red-600">{doc.cancelled}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
