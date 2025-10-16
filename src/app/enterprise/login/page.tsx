'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { EnterpriseAdminLogin } from '@/modules/auth/EnterpriseAdminLogin';

export default function EnterpriseLoginPage() {
  const router = useRouter();

  const handleLoginSuccess = () => {
    // Redirect to admin dashboard
    router.push('/admin/dashboard');
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <EnterpriseAdminLogin onSuccess={handleLoginSuccess} />
      </div>
    </div>
  );
}