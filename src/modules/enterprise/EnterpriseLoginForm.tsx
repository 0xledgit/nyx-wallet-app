'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, ArrowLeft, Shield, Globe, Key } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { Client, SendOtpData, LoginData } from '@/types';

const domainSchema = z.object({
  domain: z.string().min(1, 'Please enter your company domain'),
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  otp: z.string().min(6, 'OTP must be 6 digits').max(6, 'OTP must be 6 digits').optional(),
  totpCode: z.string().min(6, 'TOTP code must be 6 digits').max(6, 'TOTP code must be 6 digits').optional(),
});

type DomainFormData = z.infer<typeof domainSchema>;
type LoginFormData = z.infer<typeof loginSchema>;

interface AuthMethod {
  type: 'totp' | 'webauthn';
  isValidated: boolean;
  displayName: string;
  setupRequired?: boolean;
  icon?: string;
}

interface EnterpriseAuthResponse {
  client: {
    id: string;
    company_name: string;
    domain: string;
  };
  availableMethods: AuthMethod[];
  requiresSetup: boolean;
  access_token?: string;
  user?: any;
}

interface EnterpriseLoginFormProps {
  onEnterpriseLogin: (data: { domain: string; email: string; totpCode?: string; webauthnResponse?: any }) => Promise<EnterpriseAuthResponse>;
  loading?: boolean;
}

export const EnterpriseLoginForm: React.FC<EnterpriseLoginFormProps> = ({
  onEnterpriseLogin,
  loading = false,
}) => {
  const [step, setStep] = useState<'initial' | 'auth-methods' | 'totp' | 'webauthn'>('initial');
  const [enterpriseData, setEnterpriseData] = useState<EnterpriseAuthResponse | null>(null);
  const [error, setError] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userDomain, setUserDomain] = useState('');

  const domainForm = useForm<DomainFormData>({
    resolver: zodResolver(domainSchema),
  });

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const handleInitialSubmit = async (data: { domain?: string; email?: string }) => {
    try {
      setError('');
      
      // If we have both domain and email from the initial form
      const domain = data.domain || userDomain;
      const email = data.email || userEmail;
      
      if (domain) setUserDomain(domain);
      if (email) setUserEmail(email);
      
      if (domain && email) {
        // Call the enterprise login endpoint
        const response = await onEnterpriseLogin({ domain, email });
        
        setEnterpriseData(response);
        
        // If we got a token, authentication was successful
        if (response.access_token) {
          // Login successful - handle this in parent component
          return;
        }
        
        // Show available authentication methods
        setStep('auth-methods');
      }
    } catch (err: any) {
      setError(err.message || 'Company domain not found or email not authorized. Please check with your administrator.');
    }
  };

  const handleTotpLogin = async (totpCode: string) => {
    try {
      setError('');
      
      const response = await onEnterpriseLogin({ 
        domain: userDomain, 
        email: userEmail, 
        totpCode 
      });
      
      if (response.access_token) {
        // Login successful
        setEnterpriseData(response);
      }
    } catch (err: any) {
      setError(err.message || 'Invalid TOTP code. Please try again.');
    }
  };

  const handleWebAuthnLogin = async () => {
    try {
      setError('');
      
      // This would implement WebAuthn authentication flow
      console.log('Starting WebAuthn authentication...');
      
      // For now, just call without webauthn response to get setup info
      const response = await onEnterpriseLogin({ 
        domain: userDomain, 
        email: userEmail 
      });
      
      setEnterpriseData(response);
    } catch (err: any) {
      setError(err.message || 'WebAuthn authentication failed. Please try another method.');
    }
  };

  const resetFlow = () => {
    setStep('initial');
    setEnterpriseData(null);
    setUserEmail('');
    setUserDomain('');
    setError('');
    domainForm.reset();
    loginForm.reset();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Shield className="h-10 w-10 text-primary-700" />
          <h1 className="text-2xl font-bold text-neutral-900">Enterprise Login</h1>
        </div>
        <p className="text-neutral-600">
          {step === 'initial' 
            ? 'Enter your company domain and email to continue'
            : `Sign in to ${enterpriseData?.client?.company_name || 'your company'} wallet`
          }
        </p>
      </div>

      <Card>
        <div className="p-8">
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

          {/* Step 1: Initial Form - Domain and Email */}
          {step === 'initial' && (
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const domain = formData.get('domain') as string;
              const email = formData.get('email') as string;
              handleInitialSubmit({ domain, email });
            }} className="space-y-6">
              <Input
                name="domain"
                label="Company Domain"
                icon={<Globe size={18} />}
                placeholder="company.com"
                hint="Enter your company's domain name"
                autoFocus
                required
              />
              
              <Input
                name="email"
                label="Email Address"
                type="email"
                icon={<Mail size={18} />}
                placeholder="user@company.com"
                hint="Enter your company email address"
                required
              />
              
              <Button
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                {loading ? 'Verifying...' : 'Continue'}
              </Button>

              <div className="text-center">
                <p className="text-xs text-neutral-500">
                  Don't have an account? Contact your administrator or{' '}
                  <button className="text-primary-600 hover:underline">
                    register your company
                  </button>
                </p>
              </div>
            </form>
          )}

          {/* Step 2: Available Authentication Methods */}
          {step === 'auth-methods' && enterpriseData && (
            <div className="space-y-6">
              {/* Company Branding */}
              <div className="text-center p-4 bg-neutral-50 rounded-lg">
                <h3 className="font-semibold text-neutral-900">{enterpriseData.client.company_name}</h3>
                <p className="text-sm text-neutral-600">Choose your authentication method</p>
                <p className="text-xs text-neutral-500 mt-1">{userEmail}</p>
              </div>

              <div className="space-y-3">
                {enterpriseData.availableMethods.map((method) => (
                  <Button
                    key={method.type}
                    type="button"
                    variant={method.isValidated ? "primary" : "outline"}
                    onClick={() => {
                      if (method.type === 'totp') {
                        setStep('totp');
                      } else if (method.type === 'webauthn') {
                        handleWebAuthnLogin();
                      }
                    }}
                    className="w-full flex items-center justify-between"
                    size="lg"
                  >
                    <div className="flex items-center gap-3">
                      {method.type === 'totp' && <Key className="w-5 h-5" />}
                      {method.type === 'webauthn' && <Shield className="w-5 h-5" />}
                      <div className="text-left">
                        <div className="font-medium">{method.displayName}</div>
                        <div className="text-xs opacity-75">
                          {method.isValidated ? 'Ready to use' : 'Setup required'}
                        </div>
                      </div>
                    </div>
                    {method.isValidated && (
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    )}
                  </Button>
                ))}
              </div>

              {enterpriseData.requiresSetup && (
                <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                  <p className="text-sm text-amber-800">
                    <Shield className="w-4 h-4 inline mr-1" />
                    Complete setup for at least one authentication method to secure your account
                  </p>
                </div>
              )}

              <Button
                type="button"
                variant="ghost"
                onClick={resetFlow}
                className="w-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Different Account
              </Button>
            </div>
          )}

          {/* Step 3: TOTP Authentication */}
          {step === 'totp' && enterpriseData && (
            <div className="space-y-6">
              <div className="text-center">
                <Key className="w-12 h-12 text-primary-700 mx-auto mb-4" />
                <h3 className="font-semibold text-neutral-900 mb-2">Enter Authenticator Code</h3>
                <p className="text-neutral-600 text-sm">
                  Open your authenticator app and enter the 6-digit code for <strong>{enterpriseData.client.company_name}</strong>
                </p>
              </div>

              <form onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const totpCode = formData.get('totpCode') as string;
                handleTotpLogin(totpCode);
              }} className="space-y-4">
                <Input
                  name="totpCode"
                  label="Authenticator Code"
                  type="text"
                  icon={<Key size={18} />}
                  placeholder="000000"
                  maxLength={6}
                  hint="Enter the 6-digit code from your authenticator app"
                  autoFocus
                  required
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
              
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => setStep('auth-methods')}
                  className="w-full"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Methods
                </Button>
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};