'use client';

import React, { useState } from 'react';
import { LoginForm } from './LoginForm';
import { TotpLoginForm } from './TotpLoginForm';
import { WebAuthnLoginForm } from './WebAuthnLoginForm';
import { AuthMethodSelector, AuthMethod } from './AuthMethodSelector';
import { EnterpriseTotpSetup } from './EnterpriseTotpSetup';
import { nyxApi } from '@/lib/api';
import { Client } from '@/types';

type LoginStep = 'method-selection' | 'otp' | 'totp' | 'totp-setup' | 'webauthn' | 'google';

interface EnhancedLoginFormProps {
  onSuccess: () => void;
  client?: Client | null;
}

export const EnhancedLoginForm: React.FC<EnhancedLoginFormProps> = ({ 
  onSuccess, 
  client 
}) => {
  const [currentStep, setCurrentStep] = useState<LoginStep>('method-selection');
  const [selectedEmail, setSelectedEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleMethodSelect = async (method: AuthMethod, email: string) => {
    setSelectedEmail(email);
    setError('');

    // Set API key if available
    if (client?.apiKey) {
      nyxApi.setApiKey(client.apiKey);
    }

    switch (method) {
      case 'otp':
        setCurrentStep('otp');
        break;
      case 'totp':
        // Check if user needs TOTP setup first
        try {
          const status = await nyxApi.getTotpStatus(email);
          if (status.totp_enabled || status.enabled) {
            setCurrentStep('totp');
          } else {
            setCurrentStep('totp-setup');
          }
        } catch {
          // If status check fails, assume setup is needed
          setCurrentStep('totp-setup');
        }
        break;
      case 'webauthn':
        setCurrentStep('webauthn');
        break;
      case 'google':
        handleGoogleLogin();
        break;
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      if (!client?.apiKey) {
        throw new Error('API key is required for Google authentication');
      }
      
      // Build Google OAuth URL with client API key and user email
      const params = new URLSearchParams({
        apiKey: client.apiKey,
        email: selectedEmail,
        redirectUrl: window.location.origin + '/auth/callback'
      });
      
      window.location.href = `/api/auth/google?${params.toString()}`;
    } catch (err: any) {
      setError(err.message || 'Google authentication failed. Please try again.');
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      const result = await nyxApi.getDemoToken(client?.apiKey);
      if (result.access_token) {
        // Store token and redirect
        localStorage.setItem('access_token', result.access_token);
        onSuccess();
      } else {
        throw new Error('No access token received');
      }
    } catch (err: any) {
      setError(err.message || 'Demo login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setCurrentStep('method-selection');
    setSelectedEmail('');
    setError('');
  };

  const handleLoginSuccess = () => {
    onSuccess();
  };

  // Show error if present
  if (error) {
    return (
      <div className="w-full max-w-md mx-auto">
        <div className="p-6 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
          <div className="flex items-start gap-3">
            <svg className="w-5 h-5 text-danger-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            <div>
              <h4 className="font-medium text-sm">Authentication Error</h4>
              <p className="text-sm mt-1">{error}</p>
              <button
                onClick={() => setError('')}
                className="mt-2 text-sm text-danger-600 hover:text-danger-800 underline"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Render appropriate form based on current step
  switch (currentStep) {
    case 'method-selection':
      return (
        <AuthMethodSelector
          client={client}
          onMethodSelect={handleMethodSelect}
          onDemoLogin={handleDemoLogin}
        />
      );

    case 'otp':
      return (
        <LoginForm
          onSuccess={handleLoginSuccess}
          initialEmail={selectedEmail}
          showEmailInput={false}
        />
      );

    case 'totp-setup':
      return (
        <EnterpriseTotpSetup
          email={selectedEmail}
          onSuccess={() => setCurrentStep('totp')}
          onCancel={handleBack}
          clientName={client?.company_name}
        />
      );

    case 'totp':
      return (
        <TotpLoginForm
          email={selectedEmail}
          onSuccess={handleLoginSuccess}
          onBack={handleBack}
        />
      );

    case 'webauthn':
      return (
        <WebAuthnLoginForm
          email={selectedEmail}
          onSuccess={handleLoginSuccess}
          onBack={handleBack}
        />
      );

    default:
      return (
        <AuthMethodSelector
          client={client}
          onMethodSelect={handleMethodSelect}
          onDemoLogin={handleDemoLogin}
        />
      );
  }
};