'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { SimpleAdminAuth } from '@/modules/auth/SimpleAdminAuth';

export default function AdminLoginPage() {
  const router = useRouter();

  const handleLoginSuccess = () => {
    router.push('/admin/dashboard');
  };

  return (
    <SimpleAdminAuth onSuccess={handleLoginSuccess} />
  );
}