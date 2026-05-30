'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  CalendarCheck,
  Users,
  Stethoscope,
  Bell,
  BarChart3,
  LogOut,
  Moon,
  Sun,
  Languages,
  Hospital,
  UserCircle,
  FileText,
} from 'lucide-react';

const adminLinks = [
  { href: '/admin', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/admin/appointments', label: 'Rendez-vous', icon: CalendarCheck },
  { href: '/admin/patients', label: 'Patients', icon: Users },
  { href: '/admin/doctors', label: 'Médecins', icon: Stethoscope },
  { href: '/admin/reports', label: 'Rapports', icon: BarChart3 },
  { href: '/admin/notifications', label: 'Notifications', icon: Bell },
];

const doctorLinks = [
  { href: '/doctor', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/doctor/appointments', label: 'Rendez-vous', icon: CalendarCheck },
  { href: '/doctor/patients', label: 'Mes patients', icon: Users },
  { href: '/doctor/notes', label: 'Notes médicales', icon: FileText },
];

const patientLinks = [
  { href: '/patient', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/patient/appointments', label: 'Mes rendez-vous', icon: CalendarCheck },
  { href: '/patient/doctors', label: 'Médecins', icon: Stethoscope },
  { href: '/patient/profile', label: 'Profil', icon: UserCircle },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout, isDarkMode, toggleDarkMode, isRTL, toggleRTL } = useAuthStore();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const links = user?.role === 'admin' ? adminLinks
    : user?.role === 'doctor' ? doctorLinks
    : patientLinks;

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r bg-card transition-all duration-300 rtl:left-auto rtl:right-0">
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b px-6 py-5">
          <Hospital className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-lg font-bold text-primary">مرضى تنظيم</h1>
            <p className="text-xs text-muted-foreground">Maradhi Tanzeem</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-4 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="border-t p-4 space-y-2">
          <div className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold">
              {user?.first_name?.[0]}{user?.last_name?.[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{user?.first_name} {user?.last_name}</p>
              <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={toggleRTL} className="flex-1 flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-accent">
              <Languages className="h-3 w-3" />
              {isRTL ? 'FR' : 'ع'}
            </button>
            <button onClick={toggleDarkMode} className="flex-1 flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-accent">
              {isDarkMode ? <Sun className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
            </button>
            <button onClick={handleLogout} className="flex-1 flex items-center justify-center gap-1 rounded-lg px-3 py-2 text-xs text-destructive hover:bg-destructive/10">
              <LogOut className="h-3 w-3" />
              Exit
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
