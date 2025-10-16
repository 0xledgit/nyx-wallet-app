'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Mail, 
  Shield, 
  Fingerprint, 
  ArrowRight, 
  Chrome,
  Zap 
} from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { nyxApi } from '@/lib/api';
import { Client } from '@/types';

const emailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type EmailFormData = z.infer<typeof emailSchema>;

export type AuthMethod = 'otp' | 'totp' | 'webauthn' | 'google';

interface AuthMethodOption {
  id: AuthMethod;
  name: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
}

interface AuthMethodSelectorProps {
  client?: Client | null;
  onMethodSelect: (method: AuthMethod, email: string) => void;
  onDemoLogin: () => void;
}

export const AuthMethodSelector: React.FC<AuthMethodSelectorProps> = ({ 
  client, 
  onMethodSelect, 
  onDemoLogin 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const form = useForm<EmailFormData>({
    resolver: zodResolver(emailSchema),
  });

  const getAuthMethods = (): AuthMethodOption[] => {
    return [
      {
        id: 'otp',
        name: 'Email OTP',
        description: 'Receive a one-time code via email',
        icon: <Mail className="w-5 h-5" />,
        enabled: client?.password !== false, // Default OTP is always available
      },
      {
        id: 'totp',
        name: 'Authenticator App',
        description: 'Use your authenticator app (Google Authenticator, Authy, etc.)',
        icon: <Shield className="w-5 h-5" />,
        enabled: client?.totp_enabled === true,
      },
      {
        id: 'webauthn',
        name: 'Biometric Login',
        description: 'Use fingerprint, face ID, or security key',
        icon: <Fingerprint className="w-5 h-5" />,
        enabled: client?.webauthn_enabled === true,
      },
      {
        id: 'google',
        name: 'Google OAuth',
        description: 'Sign in with your Google account',
        icon: <Chrome className="w-5 h-5" />,
        enabled: client?.google === true,
      },
    ];
  };

  const handleMethodSelect = async (method: AuthMethod, data: EmailFormData) => {
    if (!data.email) {
      form.setError('email', { message: 'Email is required' });
      return;
    }

    setLoading(true);
    setError('');

    try {
      // For OTP method, send OTP first
      if (method === 'otp' && client?.apiKey) {
        await nyxApi.sendOtpWithApiKey({
          email: data.email,
          apiKey: client.apiKey,
        });
      }
      
      onMethodSelect(method, data.email);
    } catch (err: any) {
      setError(err.message || 'Failed to initialize authentication method. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const authMethods = getAuthMethods().filter(method => method.enabled);

  return (
    <Card className="w-full">
      <div className="p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            Choose Authentication Method
          </h2>
          <p className="text-neutral-600">
            {client?.company_name 
              ? `Sign in to ${client.company_name}` 
              : 'Select how you\'d like to sign in'
            }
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

        {/* Email Input */}
        <form className="space-y-6">
          <Input
            label="Business Email Address"
            type="email"
            icon={<Mail size={18} />}
            placeholder="name@company.com"
            hint="Enter your company email address"
            error={form.formState.errors.email?.message}
            {...form.register('email')}
          />

          {/* Client Information */}
          {client && (
            <div className="mb-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
              <div className="flex items-center gap-3 mb-2">
                <Shield className="w-5 h-5 text-primary-600" />
                <h3 className="font-medium text-primary-900">
                  {client.company_name || 'Enterprise Account'}
                </h3>
              </div>
              <p className="text-sm text-primary-700">
                Secure login powered by Nyx Wallet enterprise security
              </p>
            </div>
          )}

          {/* Authentication Methods */}
          <div className="space-y-3">
            <h3 className="text-sm font-medium text-neutral-900">
              Choose Your Authentication Method
            </h3>
            
            {authMethods.length === 0 && (
              <div className="text-center py-8">
                <p className="text-neutral-500">No authentication methods are configured for this client.</p>
                <p className="text-xs text-neutral-400 mt-2">Contact your administrator to enable authentication methods.</p>
              </div>
            )}

            {authMethods.map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => form.handleSubmit((data) => handleMethodSelect(method.id, data))()}
                disabled={loading}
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
                  <ArrowRight className="w-4 h-4 text-neutral-400 group-hover:text-primary-600" />
                </div>
              </button>
            ))}
          </div>

          {/* Demo Login */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-300" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 bg-white text-neutral-500 font-medium">Or</span>
            </div>
          </div>
          
          <Button
            type="button"
            variant="outline"
            onClick={onDemoLogin}
            loading={loading}
            className="w-full"
            size="lg"
          >
            <Zap className="w-4 h-4 mr-2" />
            {loading ? 'Accessing Demo...' : 'Try Demo Account'}
          </Button>

          <div className="text-center">
            <p className="text-xs text-neutral-500">
              Demo account provides full access to test features safely
            </p>
          </div>
        </form>
      </div>
    </Card>
  );
};