'use client';

import { useEffect } from 'react';
import DashboardHeader from '@/components/layout/DashboardHeader';
import StatusBadge from '@/components/dashboards/StatusBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useNotificationStore } from '@/store/notificationStore';
import { formatDate } from '@/lib/utils';
import { Bell, Loader2, CheckCheck } from 'lucide-react';

export default function AdminNotificationsPage() {
  const { notifications, loading, fetchNotifications, markAsRead, markAllAsRead } = useNotificationStore();

  useEffect(() => { fetchNotifications(); }, []);

  return (
    <div className="space-y-6">
      <DashboardHeader title="Notifications" description="Centre de notifications" />
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Toutes les notifications</CardTitle>
          <Button size="sm" variant="outline" onClick={markAllAsRead}><CheckCheck className="mr-2 h-4 w-4" />Tout marquer comme lu</Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin" /></div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Bell className="h-12 w-12 mb-4" />
              <p>Aucune notification</p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.map((n) => (
                <div key={n.id} className={`flex items-start gap-4 rounded-lg border p-4 transition-colors ${!n.is_read ? 'bg-primary/5 border-primary/20' : ''}`}>
                  <div className={`mt-1 h-2 w-2 rounded-full shrink-0 ${n.is_read ? 'bg-transparent' : 'bg-primary'}`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-medium text-sm">{n.title}</p>
                      <span className="text-xs text-muted-foreground shrink-0">{formatDate(n.created_at)}</span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">{n.message}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-muted">{n.type}</span>
                      {!n.is_read && (
                        <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => markAsRead(n.id)}>Marquer comme lu</Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
