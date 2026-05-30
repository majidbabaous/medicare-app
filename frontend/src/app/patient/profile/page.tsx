'use client';

import { useEffect, useState } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { Patient } from '@/types';
import { Loader2, User, Save } from 'lucide-react';

export default function PatientProfilePage() {
  const { user, setUser } = useAuthStore();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ first_name: '', last_name: '', phone: '', address: '', emergency_contact: '', emergency_phone: '', blood_group: '', allergies: '' });

  useEffect(() => {
    api.get('/patients/').then((res) => {
      const patients = res.data.results || res.data;
      const myPatient = patients.find((p: Patient) => p.user?.id === user?.id);
      if (myPatient) {
        setPatient(myPatient);
        setForm({
          first_name: myPatient.user?.first_name || '',
          last_name: myPatient.user?.last_name || '',
          phone: myPatient.user?.phone || '',
          address: myPatient.address || '',
          emergency_contact: myPatient.emergency_contact || '',
          emergency_phone: myPatient.emergency_phone || '',
          blood_group: myPatient.blood_group || '',
          allergies: myPatient.allergies || '',
        });
      }
    }).finally(() => setLoading(false));
  }, [user]);

  const handleSave = async () => {
    if (!patient) return;
    setSaving(true);
    try {
      await api.patch(`/patients/${patient.id}/`, {
        address: form.address,
        emergency_contact: form.emergency_contact,
        emergency_phone: form.emergency_phone,
        blood_group: form.blood_group,
        allergies: form.allergies,
      });
      await api.patch('/auth/me/', {
        first_name: form.first_name,
        last_name: form.last_name,
        phone: form.phone,
      });
      if (user) setUser({ ...user, first_name: form.first_name, last_name: form.last_name, phone: form.phone });
      alert('Profil mis à jour avec succès');
    } catch {
      alert('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <DashboardHeader title="Mon profil" description="Gérez vos informations personnelles" />
      <Card>
        <CardHeader><CardTitle><div className="flex items-center gap-2"><User className="h-5 w-5" />Informations personnelles</div></CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium">Prénom</label><Input value={form.first_name} onChange={e => setForm(f => ({ ...f, first_name: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">Nom</label><Input value={form.last_name} onChange={e => setForm(f => ({ ...f, last_name: e.target.value }))} /></div>
          </div>
          <div><label className="text-sm font-medium">Téléphone</label><Input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></div>
          <div><label className="text-sm font-medium">Adresse</label><Input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium">Contact urgence</label><Input value={form.emergency_contact} onChange={e => setForm(f => ({ ...f, emergency_contact: e.target.value }))} /></div>
            <div><label className="text-sm font-medium">Tél. urgence</label><Input value={form.emergency_phone} onChange={e => setForm(f => ({ ...f, emergency_phone: e.target.value }))} /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="text-sm font-medium">Groupe sanguin</label>
              <select className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm" value={form.blood_group} onChange={e => setForm(f => ({ ...f, blood_group: e.target.value }))}>
                <option value="">Sélectionner</option>
                <option value="A+">A+</option><option value="A-">A-</option>
                <option value="B+">B+</option><option value="B-">B-</option>
                <option value="AB+">AB+</option><option value="AB-">AB-</option>
                <option value="O+">O+</option><option value="O-">O-</option>
              </select>
            </div>
            <div><label className="text-sm font-medium">Allergies</label><Input value={form.allergies} onChange={e => setForm(f => ({ ...f, allergies: e.target.value }))} placeholder="Aucune" /></div>
          </div>
          <div className="flex justify-end pt-2">
            <Button onClick={handleSave} disabled={saving}><Save className="mr-2 h-4 w-4" />{saving ? 'Enregistrement...' : 'Enregistrer'}</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
