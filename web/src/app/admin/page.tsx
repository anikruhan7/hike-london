'use client';

import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { AdminUserDTO } from '@shared/types';
import { apiClient, setStoredAdminToken } from '@/lib/api-client';
import { AdminAuthCards } from '@/components/admin/AdminAuthCards';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export default function AdminPage() {
  const [user, setUser] = useState<AdminUserDTO | null>(null);
  const [accessNotice, setAccessNotice] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    apiClient
      .getAdminMe()
      .then((res) => {
        if (res.authenticated && res.user?.role === 'ADMIN') {
          setUser(res.user);
        } else if (res.authenticated && res.user?.role !== 'ADMIN') {
          setAccessNotice('Administrator credentials are required to open this workspace.');
        } else {
          setStoredAdminToken(null);
        }
      })
      .catch(() => {
        setStoredAdminToken(null);
      })
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center gap-2.5 bg-[#F8FAFC] text-slate-500 text-sm">
        <Loader2 className="h-5 w-5 animate-spin text-[#007F6B]" />
        Verifying session...
      </div>
    );
  }

  if (!user) {
    return (
      <AdminAuthCards
        accessNotice={accessNotice}
        onAuthenticated={(u) => {
          setAccessNotice(null);
          setUser(u);
        }}
      />
    );
  }

  return (
    <AdminDashboard
      user={user}
      onUserUpdated={(updated) => setUser(updated)}
      onLogout={() => setUser(null)}
    />
  );
}
