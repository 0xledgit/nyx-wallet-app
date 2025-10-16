'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Shield, Lock, ArrowLeft } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { nyxApi } from '@/lib/api';
import { TotpLoginData } from '@/types';

const totpLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  token: z.string().min(6, 'TOTP code must be 6 digits').max(6, 'TOTP code must be 6 digits'),
});

type TotpLoginFormData = z.infer<typeof totpLoginSchema>;

interface TotpLoginFormProps {
  onSuccess: () => void;
  onBack: () => void;
  email?: string;
  isAdminMode?: boolean;
  domain?: string;
}

export const TotpLoginForm: React.FC<TotpLoginFormProps> = ({ 
  onSuccess, 
  onBack, 
  email: initialEmail = '',
  isAdminMode = false,
  domain = ''
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const form = useForm<TotpLoginFormData>({
    resolver: zodResolver(totpLoginSchema),
    defaultValues: {
      email: initialEmail,
      token: '',
    },
  });

  const handleTotpLogin = async (data: TotpLoginFormData) => {
    setLoading(true);
    setError('');
    
    try {
      if (isAdminMode && domain) {
        // Admin mode: use domain-based authentication
        await nyxApi.adminTotpLogin(domain, data.email, data.token);
      } else {
        // Enterprise mode: use API key-based authentication
        const result = await nyxApi.authTotpLogin(data.email, data.token);
        if (result.access_token) {
          localStorage.setItem('access_token', result.access_token);
        }
      }
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Invalid TOTP code. Please check your authenticator app and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full">
      <div className="p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary-600" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            Two-Factor Authentication
          </h2>
          <p className="text-neutral-600">
            Enter the 6-digit code from your authenticator app
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-danger-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-medium text-sm">Authentication Error</h4>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={form.handleSubmit(handleTotpLogin)} className="space-y-6">
          <Input
            label="Email Address"
            type="email"
            value={form.watch('email')}
            disabled
            className="bg-neutral-50"
          />
          
          <Input
            label="Authenticator Code"
            type="text"
            icon={<Lock size={18} />}
            placeholder="000000"
            maxLength={6}
            hint="Open your authenticator app and enter the 6-digit code"
            error={form.formState.errors.token?.message}
            {...form.register('token')}
            autoFocus
            className="text-center text-lg tracking-widest"
          />
          
          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
          >
            {loading ? 'Verifying...' : 'Verify & Sign In'}
          </Button>
        </form>
        
        <Button
          type="button"
          variant="ghost"
          onClick={onBack}
          className="w-full mt-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Login Options
        </Button>

        <div className="text-center mt-6">
          <p className="text-xs text-neutral-500">
            Don't have access to your authenticator app? Contact your administrator.
          </p>
        </div>
      </div>
    </Card>
  );
};