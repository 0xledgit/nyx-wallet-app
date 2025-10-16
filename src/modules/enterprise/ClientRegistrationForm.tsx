'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Building2, Mail, Globe, Shield, CheckCircle, ArrowRight } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { EnterpriseClientRegistration } from '@/types';

const registrationSchema = z.object({
  companyName: z.string().min(2, 'Company name must be at least 2 characters'),
  domain: z.string().refine(val => /^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/.test(val), 'Please enter a valid domain (e.g., company.com, indahouse.com.co)'),
  contactEmail: z.string().email('Please enter a valid email address'),
  adminFirstName: z.string().min(1, 'First name is required'),
  adminLastName: z.string().min(1, 'Last name is required'),
  allowedEmailDomains: z.string().optional(),
  emailAuth: z.boolean(),
  googleAuth: z.boolean(),
  webauthnAuth: z.boolean(),
  totpAuth: z.boolean(),
  acceptTerms: z.boolean().refine(val => val === true, 'You must accept the terms and conditions'),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

interface ClientRegistrationFormProps {
  onSubmit: (data: EnterpriseClientRegistration) => Promise<void>;
  loading?: boolean;
}

export const ClientRegistrationForm: React.FC<ClientRegistrationFormProps> = ({
  onSubmit,
  loading = false,
}) => {
  const [step, setStep] = useState<'info' | 'auth' | 'review'>('info');
  const [error, setError] = useState('');

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      emailAuth: true,
      googleAuth: false,
      webauthnAuth: false,
      totpAuth: false,
    },
  });

  const handleSubmit = async (data: RegistrationFormData) => {
    try {
      setError('');
      const registrationData: EnterpriseClientRegistration = {
        client_email: data.contactEmail,
        password: data.emailAuth,
        google: data.googleAuth,
        totp: data.totpAuth,
        webauthn: data.webauthnAuth,
        frontend_url: `https://${data.domain}`,
        company_name: data.companyName,
        domain: data.domain,
        admin_name: `${data.adminFirstName} ${data.adminLastName}`,
      };
      await onSubmit(registrationData);
    } catch (err: any) {
      setError(err.message || 'Registration failed. Please try again.');
    }
  };

  const nextStep = async () => {
    let isValid = false;
    
    if (step === 'info') {
      // Only validate info step fields
      isValid = await form.trigger(['companyName', 'domain', 'contactEmail', 'adminFirstName', 'adminLastName']);
      if (isValid) setStep('auth');
    } else if (step === 'auth') {
      // Only validate auth step fields (authentication methods are optional)
      isValid = await form.trigger(['emailAuth', 'googleAuth', 'webauthnAuth', 'totpAuth']);
      if (isValid) setStep('review');
    }
  };

  const prevStep = () => {
    if (step === 'auth') setStep('info');
    else if (step === 'review') setStep('auth');
  };

  const formData = form.watch();

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Building2 className="h-10 w-10 text-primary-700" />
          <h1 className="text-2xl font-bold text-neutral-900">Enterprise Registration</h1>
        </div>
        <p className="text-neutral-600">
          Register your company to provide secure blockchain wallet services to your users
        </p>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center space-x-4">
          <div className={`flex items-center ${step === 'info' ? 'text-primary-600' : 'text-success-600'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              step === 'info' ? 'bg-primary-100 text-primary-700' : 'bg-success-100 text-success-700'
            }`}>
              {step === 'info' ? '1' : <CheckCircle className="w-5 h-5" />}
            </div>
            <span className="ml-2 text-sm font-medium">Company Info</span>
          </div>
          
          <ArrowRight className="w-4 h-4 text-neutral-400" />
          
          <div className={`flex items-center ${
            step === 'info' ? 'text-neutral-400' : step === 'auth' ? 'text-primary-600' : 'text-success-600'
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              step === 'info' ? 'bg-neutral-100 text-neutral-500' : 
              step === 'auth' ? 'bg-primary-100 text-primary-700' : 'bg-success-100 text-success-700'
            }`}>
              {step === 'review' ? <CheckCircle className="w-5 h-5" /> : '2'}
            </div>
            <span className="ml-2 text-sm font-medium">Authentication</span>
          </div>
          
          <ArrowRight className="w-4 h-4 text-neutral-400" />
          
          <div className={`flex items-center ${step === 'review' ? 'text-primary-600' : 'text-neutral-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
              step === 'review' ? 'bg-primary-100 text-primary-700' : 'bg-neutral-100 text-neutral-500'
            }`}>
              3
            </div>
            <span className="ml-2 text-sm font-medium">Review</span>
          </div>
        </div>
      </div>

      <Card>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="p-8">
          {/* Error Alert */}
          {error && (
            <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
              <div className="flex items-start gap-3">
                <Shield className="w-5 h-5 text-danger-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-medium text-sm">Registration Error</h4>
                  <p className="text-sm mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Step 1: Company Information */}
          {step === 'info' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-neutral-900 mb-4">Company Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Company Name"
                    icon={<Building2 size={18} />}
                    placeholder="Acme Corporation"
                    error={form.formState.errors.companyName?.message}
                    {...form.register('companyName')}
                  />
                  
                  <Input
                    label="Company Domain"
                    icon={<Globe size={18} />}
                    placeholder="acme.com"
                    hint="Your company's primary domain"
                    error={form.formState.errors.domain?.message}
                    {...form.register('domain')}
                  />
                  
                  <Input
                    label="Contact Email"
                    type="email"
                    icon={<Mail size={18} />}
                    placeholder="admin@acme.com"
                    hint="Primary contact for this account"
                    error={form.formState.errors.contactEmail?.message}
                    {...form.register('contactEmail')}
                  />
                  
                  <Input
                    label="Allowed Email Domains"
                    icon={<Shield size={18} />}
                    placeholder="acme.com, subsidiary.com"
                    hint="Comma-separated list (optional)"
                    error={form.formState.errors.allowedEmailDomains?.message}
                    {...form.register('allowedEmailDomains')}
                  />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-4">Administrator Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    placeholder="John"
                    error={form.formState.errors.adminFirstName?.message}
                    {...form.register('adminFirstName')}
                  />
                  
                  <Input
                    label="Last Name"
                    placeholder="Smith"
                    error={form.formState.errors.adminLastName?.message}
                    {...form.register('adminLastName')}
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="button" onClick={nextStep} size="lg">
                  Continue to Authentication
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Authentication Methods */}
          {step === 'auth' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-neutral-900 mb-2">Authentication Methods</h2>
                <p className="text-neutral-600 mb-6">
                  Choose which authentication methods your users can use to access their wallets
                </p>
              </div>

              <div className="space-y-4">
                <label className="flex items-start gap-4 p-4 border rounded-lg hover:bg-neutral-50 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    {...form.register('emailAuth')}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Mail className="w-5 h-5 text-primary-600" />
                      <span className="font-medium">Email + OTP</span>
                      <span className="text-xs bg-success-100 text-success-700 px-2 py-0.5 rounded">Recommended</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Users receive a one-time password via email for secure login
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-4 p-4 border rounded-lg hover:bg-neutral-50 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    {...form.register('googleAuth')}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <svg className="w-5 h-5" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                      </svg>
                      <span className="font-medium">Google OAuth</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Allow users to sign in with their Google accounts
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-4 p-4 border rounded-lg hover:bg-neutral-50 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    {...form.register('totpAuth')}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Shield className="w-5 h-5 text-accent-600" />
                      <span className="font-medium">TOTP (Authenticator App)</span>
                      <span className="text-xs bg-accent-100 text-accent-700 px-2 py-0.5 rounded">Enterprise</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Time-based one-time passwords using apps like Google Authenticator
                    </p>
                  </div>
                </label>

                <label className="flex items-start gap-4 p-4 border rounded-lg hover:bg-neutral-50 cursor-pointer">
                  <input
                    type="checkbox"
                    className="mt-1"
                    {...form.register('webauthnAuth')}
                  />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Shield className="w-5 h-5 text-primary-600" />
                      <span className="font-medium">WebAuthn (Biometric/Hardware Keys)</span>
                      <span className="text-xs bg-primary-100 text-primary-700 px-2 py-0.5 rounded">Advanced</span>
                    </div>
                    <p className="text-sm text-neutral-600">
                      Passwordless authentication using fingerprint, face ID, or hardware security keys
                    </p>
                  </div>
                </label>
              </div>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>
                  Back
                </Button>
                <Button type="button" onClick={nextStep} size="lg">
                  Review Registration
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Review */}
          {step === 'review' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold text-neutral-900 mb-2">Review Registration</h2>
                <p className="text-neutral-600 mb-6">
                  Please review your information before submitting your registration
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-neutral-900">Company Information</h3>
                    <div className="mt-2 space-y-2 text-sm text-neutral-600">
                      <p><strong>Company:</strong> {formData.companyName}</p>
                      <p><strong>Domain:</strong> {formData.domain}</p>
                      <p><strong>Contact:</strong> {formData.contactEmail}</p>
                      <p><strong>Administrator:</strong> {formData.adminFirstName} {formData.adminLastName}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h3 className="font-medium text-neutral-900">Authentication Methods</h3>
                    <div className="mt-2 space-y-1 text-sm text-neutral-600">
                      {formData.emailAuth && <p>✓ Email + OTP</p>}
                      {formData.googleAuth && <p>✓ Google OAuth</p>}
                      {formData.totpAuth && <p>✓ TOTP (Authenticator App)</p>}
                      {formData.webauthnAuth && <p>✓ WebAuthn (Biometric/Hardware Keys)</p>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-neutral-50 rounded-lg">
                <label className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    className="mt-1"
                    {...form.register('acceptTerms')}
                  />
                  <span className="text-sm text-neutral-700">
                    I agree to the{' '}
                    <a href="#" className="text-primary-600 hover:underline">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-primary-600 hover:underline">Privacy Policy</a>
                  </span>
                </label>
                {form.formState.errors.acceptTerms && (
                  <p className="mt-1 text-sm text-danger-600">
                    {form.formState.errors.acceptTerms.message}
                  </p>
                )}
              </div>

              <div className="flex justify-between">
                <Button type="button" variant="outline" onClick={prevStep}>
                  Back
                </Button>
                <Button type="submit" loading={loading} size="lg">
                  {loading ? 'Creating Account...' : 'Create Enterprise Account'}
                </Button>
              </div>
            </div>
          )}
        </form>
      </Card>
    </div>
  );
};