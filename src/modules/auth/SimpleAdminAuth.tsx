'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield, Building2, Mail, Lock } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { nyxApi } from '@/lib/api';
import { TotpSetupForm } from './TotpSetupForm';

const adminEmailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

const totpLoginSchema = z.object({
  token: z.string().length(6, 'TOTP code must be 6 digits'),
});

type AdminEmailData = z.infer<typeof adminEmailSchema>;
type TotpLoginData = z.infer<typeof totpLoginSchema>;

type AdminStep = 'email' | 'verify-domain' | 'totp-setup' | 'totp-login' | 'success';

interface SimpleAdminAuthProps {
  onSuccess: () => void;
}

export const SimpleAdminAuth: React.FC<SimpleAdminAuthProps> = ({ onSuccess }) => {
  const [currentStep, setCurrentStep] = useState<AdminStep>('email');
  const [adminEmail, setAdminEmail] = useState('');
  const [domain, setDomain] = useState('');
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const emailForm = useForm<AdminEmailData>({
    resolver: zodResolver(adminEmailSchema),
  });

  const totpForm = useForm<TotpLoginData>({
    resolver: zodResolver(totpLoginSchema),
  });

  const handleEmailSubmit = async (data: AdminEmailData) => {
    setLoading(true);
    setError('');
    
    try {
      // Get domain from current URL
      const hostname = window.location.hostname;
      const currentDomain = hostname.replace(/^www\./, '');
      setDomain(currentDomain);
      setAdminEmail(data.email);

      // Verify admin access for this domain
      const result = await nyxApi.verifyAdminDomain(currentDomain, data.email);
      setClient(result.client);

      // Check if TOTP is enabled and if user needs setup
      if (result.authMethods.totp) {
        setCurrentStep('totp-setup');
      } else {
        setError('TOTP authentication is not enabled for this domain. Contact your administrator.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to verify admin access. Please check your email and domain.');
    } finally {
      setLoading(false);
    }
  };

  const handleTotpSetupComplete = () => {
    setCurrentStep('totp-login');
  };

  const handleTotpLogin = async (data: TotpLoginData) => {
    setLoading(true);
    setError('');
    
    try {
      const result = await nyxApi.adminTotpLogin(domain, adminEmail, data.token);
      
      // Store client info for admin session
      localStorage.setItem('admin_client', JSON.stringify(result.client));
      
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Invalid TOTP code. Please check your authenticator app and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep === 'totp-login') {
      setCurrentStep('totp-setup');
    } else if (currentStep === 'totp-setup') {
      setCurrentStep('email');
    }
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Building2 className="h-10 w-10 text-primary-700" />
            <h1 className="text-2xl font-bold text-neutral-900">Admin Access</h1>
          </div>
          <p className="text-neutral-600">
            {currentStep === 'email' && 'Enter your admin email to continue'}
            {currentStep === 'totp-setup' && 'Setup two-factor authentication'}
            {currentStep === 'totp-login' && 'Enter your authentication code'}
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-danger-500 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-sm">Authentication Error</h4>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Step 1: Email Input */}
        {currentStep === 'email' && (
          <Card>
            <div className="p-8">
              <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="space-y-6">
                <Input
                  label="Admin Email Address"
                  type="email"
                  icon={<Mail size={18} />}
                  placeholder="admin@company.com"
                  hint="Enter your company admin email address"
                  error={emailForm.formState.errors.email?.message}
                  {...emailForm.register('email')}
                  autoFocus
                />
                
                <Button
                  type="submit"
                  loading={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? 'Verifying...' : 'Continue'}
                </Button>
              </form>

              <div className="text-center mt-6">
                <p className="text-xs text-neutral-500">
                  This will verify your admin access for the current domain.
                </p>
              </div>
            </div>
          </Card>
        )}

        {/* Step 2: TOTP Setup */}
        {currentStep === 'totp-setup' && (
          <TotpSetupForm
            email={adminEmail}
            onSuccess={handleTotpSetupComplete}
            onCancel={handleBack}
            isAdminSetup={true}
            domain={domain}
          />
        )}

        {/* Step 3: TOTP Login */}
        {currentStep === 'totp-login' && (
          <Card>
            <div className="p-8">
              <div className="text-center mb-6">
                <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-primary-600" />
                </div>
                <h2 className="text-xl font-semibold text-neutral-900 mb-2">
                  Admin Authentication
                </h2>
                <p className="text-neutral-600">
                  Enter the code from your authenticator app
                </p>
              </div>

              <form onSubmit={totpForm.handleSubmit(handleTotpLogin)} className="space-y-6">
                <Input
                  label="Email Address"
                  type="email"
                  value={adminEmail}
                  disabled
                  className="bg-neutral-50"
                />
                
                <Input
                  label="Authentication Code"
                  type="text"
                  icon={<Lock size={18} />}
                  placeholder="000000"
                  maxLength={6}
                  hint="Enter the 6-digit code from your authenticator app"
                  error={totpForm.formState.errors.token?.message}
                  {...totpForm.register('token')}
                  autoFocus
                  className="text-center text-lg tracking-widest"
                />
                
                <Button
                  type="submit"
                  loading={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? 'Authenticating...' : 'Sign In'}
                </Button>
              </form>

              <Button
                type="button"
                variant="ghost"
                onClick={handleBack}
                className="w-full mt-4"
              >
                Back to Setup
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};