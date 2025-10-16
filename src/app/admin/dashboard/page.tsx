'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { EnterpriseDashboard } from '@/modules/enterprise/EnterpriseDashboard';
import { Client } from '@/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get client and user data from localStorage
    const adminClientData = localStorage.getItem('admin_client');
    const accessToken = localStorage.getItem('access_token');
    
    if (!accessToken) {
      // No authentication, redirect to login
      router.push('/enterprise/login');
      return;
    }

    if (adminClientData) {
      try {
        const clientData = JSON.parse(adminClientData);
        setClient(clientData);
        
        // Create a mock current user from the stored data
        // In a real app, this would come from the JWT token or user API
        setCurrentUser({
          id: 'admin-user',
          email: 'info@indahouse.com.co',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin'
        });
      } catch (error) {
        console.error('Failed to parse admin client data:', error);
        router.push('/enterprise/login');
        return;
      }
    } else {
      // No client data, redirect to login
      router.push('/enterprise/login');
      return;
    }

    setLoading(false);
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!client || !currentUser) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-neutral-600">Unable to load dashboard data.</p>
          <button 
            onClick={() => router.push('/enterprise/login')}
            className="mt-4 text-primary-600 hover:text-primary-700"
          >
            Return to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <EnterpriseDashboard client={client} currentUser={currentUser} />
    </div>
  );
}