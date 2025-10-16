'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { TotpLoginForm } from './TotpLoginForm';
import { AuthMethodSelector } from './AuthMethodSelector';
import { nyxApi } from '@/lib/api';
import { Client } from '@/types';
import { Shield, Building2 } from 'lucide-react';

type AdminAuthStep = 'domain-detection' | 'admin-methods' | 'totp-auth' | 'google-auth';

interface AdminAuthFlowProps {
  onSuccess: () => void;
}

export const AdminAuthFlow: React.FC<AdminAuthFlowProps> = ({ onSuccess }) => {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<AdminAuthStep>('domain-detection');
  const [client, setClient] = useState<Client | null>(null);
  const [selectedEmail, setSelectedEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    detectClientAndSetup();
  }, []);

  const detectClientAndSetup = async () => {
    setLoading(true);
    try {
      const hostname = window.location.hostname;
      const domain = hostname.replace(/^www\./, '');
      
      // For admin access, we'll show admin methods directly
      // The actual client verification will happen when admin provides their email
      setCurrentStep('admin-methods');
    } catch (error) {
      console.error('Domain detection failed:', error);
      setError('Failed to setup admin authentication. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getAdminAuthMethods = () => {
    if (!client) return [];

    // For admin panel, prioritize secure methods
    const methods = [];

    // Google OAuth is preferred for admin access
    if (client.google) {
      methods.push({
        id: 'google' as const,
        name: 'Google Admin Access',
        description: 'Sign in with your Google admin account',
        icon: <svg className="w-5 h-5" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>,
        enabled: true,
        priority: 1,
      });
    }

    // TOTP as secondary option for admin
    if (client.totp_enabled) {
      methods.push({
        id: 'totp' as const,
        name: 'Admin Authenticator',
        description: 'Use your admin authenticator app',
        icon: <Shield className="w-5 h-5" />,
        enabled: true,
        priority: 2,
      });
    }

    return methods.sort((a, b) => a.priority - b.priority);
  };

  const handleMethodSelect = async (method: string, email: string) => {
    setSelectedEmail(email);
    
    switch (method) {
      case 'google':
        handleGoogleAdmin();
        break;
      case 'totp':
        setCurrentStep('totp-auth');
        break;
      default:
        setError('Authentication method not supported for admin access');
    }
  };

  const handleGoogleAdmin = () => {
    // Redirect to Google OAuth with admin flag
    const params = new URLSearchParams({
      mode: 'admin',
      clientId: client?.id || '',
      redirectUrl: `${window.location.origin}/admin/dashboard`,
    });
    window.location.href = `/api/auth/google?${params.toString()}`;
  };

  const handleTotpSuccess = () => {
    onSuccess();
  };

  const handleBack = () => {
    setCurrentStep('admin-methods');
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Detecting client configuration...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error && !client) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
            <div className="w-16 h-16 bg-danger-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="w-8 h-8 text-danger-600" />
            </div>
            <h2 className="text-xl font-semibold text-neutral-900 mb-2">
              Configuration Required
            </h2>
            <p className="text-neutral-600 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Render appropriate auth step
  switch (currentStep) {
    case 'admin-methods':
      return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-3 mb-4">
                <Building2 className="h-10 w-10 text-primary-700" />
                <h1 className="text-2xl font-bold text-neutral-900">Admin Access</h1>
              </div>
              <p className="text-neutral-600">
                {client?.company_name} - Administrator Login
              </p>
            </div>
            
            <AdminMethodSelector
              client={client}
              methods={getAdminAuthMethods()}
              onMethodSelect={handleMethodSelect}
            />
          </div>
        </div>
      );

    case 'totp-auth':
      return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <TotpLoginForm
              email={selectedEmail}
              onSuccess={handleTotpSuccess}
              onBack={handleBack}
            />
          </div>
        </div>
      );

    default:
      return (
        <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
          <div className="text-center">
            <p className="text-neutral-600">Loading authentication...</p>
          </div>
        </div>
      );
  }
};

// Simplified admin method selector
interface AdminMethodSelectorProps {
  client: Client | null;
  methods: Array<{
    id: string;
    name: string;
    description: string;
    icon: React.ReactNode;
    enabled: boolean;
    priority: number;
  }>;
  onMethodSelect: (method: string, email: string) => void;
}

const AdminMethodSelector: React.FC<AdminMethodSelectorProps> = ({
  client,
  methods,
  onMethodSelect,
}) => {
  const [email, setEmail] = useState('');

  const handleMethodClick = (methodId: string) => {
    if (!email) {
      alert('Please enter your admin email address');
      return;
    }
    onMethodSelect(methodId, email);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border p-8">
      <div className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Admin Email Address
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@company.com"
            className="w-full px-3 py-2 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
            required
          />
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-neutral-900">
            Choose Authentication Method
          </h3>
          
          {methods.length === 0 && (
            <div className="text-center py-8">
              <p className="text-neutral-500">No admin authentication methods configured.</p>
            </div>
          )}

          {methods.map((method) => (
            <button
              key={method.id}
              onClick={() => handleMethodClick(method.id)}
              disabled={!method.enabled}
              className="w-full p-4 border border-neutral-200 rounded-lg hover:border-primary-300 hover:bg-primary-50 transition-colors text-left group disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-neutral-600 group-hover:text-primary-600">
                    {method.icon}
                  </div>
                  <div>
                    <div className="font-medium text-neutral-900 group-hover:text-primary-900">
                      {method.name}
                    </div>
                    <div className="text-sm text-neutral-500">
                      {method.description}
                    </div>
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};