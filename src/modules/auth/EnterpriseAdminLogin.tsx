'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { 
  Building2, 
  Mail, 
  Shield, 
  Fingerprint, 
  ArrowRight,
  Globe,
  Lock,
  ArrowLeft 
} from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { nyxApi } from '@/lib/api';

// Helper functions for WebAuthn base64url encoding/decoding
function base64urlToUint8Array(base64url: string): Uint8Array {
  // Convert base64url to regular base64
  const base64 = base64url.replace(/-/g, '+').replace(/_/g, '/');
  // Add padding if needed
  const padding = '='.repeat((4 - base64.length % 4) % 4);
  const paddedBase64 = base64 + padding;
  
  // Convert to binary string
  const binaryString = atob(paddedBase64);
  
  // Convert to Uint8Array
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  
  return bytes;
}


const domainSchema = z.object({
  domain: z.string().min(1, 'Please enter your company domain'),
  email: z.string().email('Please enter a valid email address'),
});

const totpSchema = z.object({
  token: z.string().min(6, 'TOTP code must be 6 digits').max(6, 'TOTP code must be 6 digits'),
});

type DomainFormData = z.infer<typeof domainSchema>;
type TotpFormData = z.infer<typeof totpSchema>;

type LoginStep = 'domain' | 'method-selection' | 'totp-setup' | 'totp-login' | 'webauthn-setup' | 'webauthn-login' | 'google';

interface AuthMethod {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  enabled: boolean;
  configured: boolean;
}

interface ClientInfo {
  id: string;
  company_name: string;
  domain: string;
  totp_enabled: boolean;
  google_enabled: boolean;
  webauthn_enabled: boolean;
}

interface AuthMethodConfig {
  enabled: boolean;
  configured: boolean;
}

interface AuthMethodsResponse {
  totp: AuthMethodConfig;
  google: AuthMethodConfig;
  webauthn: AuthMethodConfig;
}

interface EnterpriseAdminLoginProps {
  onSuccess: () => void;
}

export const EnterpriseAdminLogin: React.FC<EnterpriseAdminLoginProps> = ({ onSuccess }) => {
  const [currentStep, setCurrentStep] = useState<LoginStep>('domain');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [clientInfo, setClientInfo] = useState<ClientInfo | null>(null);
  const [authMethods, setAuthMethods] = useState<AuthMethodsResponse | null>(null);
  const [userCredentials, setUserCredentials] = useState({ domain: '', email: '' });
  const [totpSetupData, setTotpSetupData] = useState<any>(null);
  const [webauthnSetupData, setWebauthnSetupData] = useState<any>(null);

  const domainForm = useForm<DomainFormData>({
    resolver: zodResolver(domainSchema),
  });

  const totpForm = useForm<TotpFormData>({
    resolver: zodResolver(totpSchema),
  });

  const handleDomainSubmit = async (data: DomainFormData) => {
    setLoading(true);
    setError('');
    
    try {
      const result = await nyxApi.verifyAdminDomain(data.domain, data.email);
      setClientInfo(result.client as unknown as ClientInfo);
      setAuthMethods(result.authMethods);
      setUserCredentials({ domain: data.domain, email: data.email });
      setCurrentStep('method-selection');
    } catch (err: any) {
      setError(err.message || 'Domain verification failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const getAuthMethods = (): AuthMethod[] => {
    if (!clientInfo || !authMethods) return [];

    const methods = [
      {
        id: 'totp',
        name: 'Authenticator App (TOTP)',
        description: authMethods.totp.configured 
          ? 'Use your Google Authenticator or similar app' 
          : (authMethods.totp.enabled ?? false)
            ? 'Set up TOTP authentication for enhanced security'
            : 'TOTP authentication available - configure to use',
        icon: <Shield className="w-5 h-5" />,
        enabled: authMethods.totp.enabled ?? false,
        configured: authMethods.totp.configured ?? false,
      },
      {
        id: 'google',
        name: 'Google OAuth',
        description: (authMethods.google.enabled ?? clientInfo.google_enabled ?? false)
          ? 'Sign in with your Google account'
          : 'Google OAuth is not enabled for this organization',
        icon: <Globe className="w-5 h-5" />,
        enabled: authMethods.google.enabled ?? clientInfo.google_enabled ?? false,
        configured: authMethods.google.configured ?? false,
      },
      {
        id: 'webauthn',
        name: 'Biometric Authentication',
        description: authMethods.webauthn.configured
          ? 'Use fingerprint, face ID, or security key'
          : (authMethods.webauthn.enabled ?? false)
            ? 'Set up biometric authentication for enhanced security'
            : 'WebAuthn/Biometric authentication is not enabled for this organization',
        icon: <Fingerprint className="w-5 h-5" />,
        enabled: authMethods.webauthn.enabled ?? false,
        configured: authMethods.webauthn.configured ?? false,
      },
    ];

    // Show methods that are either enabled OR configured (user can use configured methods even if org disabled them)
    return methods.filter(method => method.enabled || method.configured);
  };

  const handleMethodSelect = async (methodId: string) => {
    setError('');

    const selectedMethod = getAuthMethods().find(method => method.id === methodId);
    if (!selectedMethod) return;

    switch (methodId) {
      case 'totp':
        if (selectedMethod.configured) {
          // TOTP is already configured, go directly to login
          setCurrentStep('totp-login');
        } else {
          // TOTP needs setup
          try {
            setLoading(true);
            const setupData = await nyxApi.setupAdminTotp(userCredentials.domain, userCredentials.email);
            setTotpSetupData(setupData);
            setCurrentStep('totp-setup');
          } catch (err: any) {
            setError(err.message || 'Failed to initialize TOTP setup');
          } finally {
            setLoading(false);
          }
        }
        break;
      
      case 'google':
        // Handle Google OAuth
        handleGoogleLogin();
        break;
      
      case 'webauthn':
        if (selectedMethod.configured) {
          // WebAuthn is configured, go to authentication
          handleWebAuthnLogin();
        } else {
          // WebAuthn needs setup
          try {
            setLoading(true);
            const setupData = await nyxApi.setupAdminWebAuthn(userCredentials.domain, userCredentials.email);
            setWebauthnSetupData(setupData);
            setCurrentStep('webauthn-setup');
          } catch (err: any) {
            setError(err.message || 'Failed to initialize WebAuthn setup');
          } finally {
            setLoading(false);
          }
        }
        break;
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);
      const result = await nyxApi.setupAdminGoogle(
        userCredentials.domain, 
        userCredentials.email,
        '/admin/dashboard'
      );
      
      // Redirect to Google OAuth
      window.location.href = result.authUrl;
    } catch (err: any) {
      setError(err.message || 'Failed to initialize Google OAuth');
      setLoading(false);
    }
  };

  const handleWebAuthnLogin = async () => {
    try {
      setLoading(true);
      setError('');

      // Check if WebAuthn is supported
      if (!window.navigator.credentials) {
        throw new Error('WebAuthn is not supported in this browser');
      }

      // Get authentication options from server
      const options = await nyxApi.getAdminWebAuthnAuthOptions(userCredentials.domain, userCredentials.email);
      
      // Convert options for WebAuthn API
      const publicKeyCredentialRequestOptions = {
        ...options,
        challenge: base64urlToUint8Array(options.challenge),
        allowCredentials: options.allowCredentials?.map((cred: any) => ({
          ...cred,
          id: base64urlToUint8Array(cred.id)
        }))
      };

      // Start WebAuthn authentication
      const credential = await navigator.credentials.get({
        publicKey: publicKeyCredentialRequestOptions
      });

      if (!credential) {
        throw new Error('WebAuthn authentication was cancelled');
      }

      // Convert credential response for server (simplewebauthn expects specific format)
      const credentialResponse = {
        id: credential.id, // This is already base64url string
        rawId: Array.from(new Uint8Array((credential as any).rawId)), // Convert to array for JSON
        response: {
          clientDataJSON: Array.from(new Uint8Array((credential as any).response.clientDataJSON)), // Convert to array for JSON
          authenticatorData: Array.from(new Uint8Array((credential as any).response.authenticatorData)), // Convert to array for JSON
          signature: Array.from(new Uint8Array((credential as any).response.signature)), // Convert to array for JSON
          userHandle: (credential as any).response.userHandle ? Array.from(new Uint8Array((credential as any).response.userHandle)) : null
        },
        type: credential.type
      };

      // Verify with server
      const result = await nyxApi.adminWebAuthnLogin(
        userCredentials.domain,
        userCredentials.email,
        credentialResponse
      );

      if (result.access_token) {
        localStorage.setItem('access_token', result.access_token);
        localStorage.setItem('admin_client', JSON.stringify(result.client));
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'WebAuthn authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleTotpLogin = async (data: TotpFormData) => {
    setLoading(true);
    setError('');
    
    try {
      const result = await nyxApi.adminTotpLogin(
        userCredentials.domain, 
        userCredentials.email, 
        data.token
      );
      
      if (result.access_token) {
        localStorage.setItem('access_token', result.access_token);
        localStorage.setItem('admin_client', JSON.stringify(result.client));
        onSuccess();
      }
    } catch (err: any) {
      setError(err.message || 'Invalid TOTP code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    if (currentStep === 'method-selection') {
      setCurrentStep('domain');
      setClientInfo(null);
      setAuthMethods(null);
      setUserCredentials({ domain: '', email: '' });
    } else if (currentStep === 'totp-login' || currentStep === 'totp-setup' || currentStep === 'webauthn-setup' || currentStep === 'webauthn-login') {
      setCurrentStep('method-selection');
    }
    setError('');
  };

  const handleTotpSetupComplete = async (token: string) => {
    setLoading(true);
    setError('');
    
    try {
      const result = await nyxApi.verifyAdminTotpSetup(
        userCredentials.domain, 
        userCredentials.email, 
        token
      );
      
      if (result.verified) {
        // Update auth methods to reflect TOTP is now configured
        if (authMethods) {
          setAuthMethods({
            ...authMethods,
            totp: {
              ...authMethods.totp,
              configured: true,
            },
          });
        }
        setCurrentStep('method-selection'); // Go back to method selection to show updated status
      } else {
        setError('Invalid TOTP code. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'TOTP verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleWebAuthnSetup = async () => {
    try {
      setLoading(true);
      setError('');

      // Check if WebAuthn is supported
      if (!window.navigator.credentials) {
        throw new Error('WebAuthn is not supported in this browser');
      }

      if (!webauthnSetupData) {
        throw new Error('WebAuthn setup data not available');
      }

      // Convert options for WebAuthn API
      const publicKeyCredentialCreationOptions = {
        ...webauthnSetupData,
        challenge: base64urlToUint8Array(webauthnSetupData.challenge),
        user: {
          ...webauthnSetupData.user,
          id: base64urlToUint8Array(webauthnSetupData.user.id)
        },
        excludeCredentials: webauthnSetupData.excludeCredentials?.map((cred: any) => ({
          ...cred,
          id: base64urlToUint8Array(cred.id)
        }))
      };

      // Start WebAuthn registration
      const credential = await navigator.credentials.create({
        publicKey: publicKeyCredentialCreationOptions
      });

      if (!credential) {
        throw new Error('WebAuthn registration was cancelled');
      }

      // Convert credential response for server (simplewebauthn expects specific format)
      const credentialResponse = {
        id: credential.id, // This is already base64url string
        rawId: Array.from(new Uint8Array((credential as any).rawId)), // Convert to array for JSON
        response: {
          clientDataJSON: Array.from(new Uint8Array((credential as any).response.clientDataJSON)), // Convert to array for JSON
          attestationObject: Array.from(new Uint8Array((credential as any).response.attestationObject)), // Convert to array for JSON
          transports: (credential as any).response.getTransports ? (credential as any).response.getTransports() : []
        },
        type: credential.type
      };

      // Verify setup with server
      const result = await nyxApi.verifyAdminWebAuthnSetup(
        userCredentials.domain,
        userCredentials.email,
        credentialResponse
      );

      if (result.verified) {
        // Update auth methods to reflect WebAuthn is now configured
        if (authMethods) {
          setAuthMethods({
            ...authMethods,
            webauthn: {
              ...authMethods.webauthn,
              configured: true,
            },
          });
        }
        setCurrentStep('method-selection'); // Go back to method selection to show updated status
      } else {
        setError('WebAuthn setup failed. Please try again.');
      }
    } catch (err: any) {
      setError(err.message || 'WebAuthn setup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderDomainStep = () => (
    <Card className="w-full">
      <div className="p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Building2 className="w-8 h-8 text-primary-600" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            Enterprise Admin Login
          </h2>
          <p className="text-neutral-600">
            Access your Nyx Wallet enterprise dashboard
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
            <div className="flex items-start gap-3">
              <svg className="w-5 h-5 text-danger-500 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              <div>
                <h4 className="font-medium text-sm">Access Error</h4>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={domainForm.handleSubmit(handleDomainSubmit)} className="space-y-6">
          <Input
            label="Company Domain"
            type="text"
            icon={<Building2 size={18} />}
            placeholder="company.com"
            hint="Enter your company's domain name"
            error={domainForm.formState.errors.domain?.message}
            {...domainForm.register('domain')}
            autoFocus
          />

          <Input
            label="Admin Email"
            type="email"
            icon={<Mail size={18} />}
            placeholder="admin@company.com"
            hint="Enter your admin email address"
            error={domainForm.formState.errors.email?.message}
            {...domainForm.register('email')}
          />
          
          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
          >
            {loading ? 'Verifying Access...' : 'Continue'}
          </Button>
        </form>
      </div>
    </Card>
  );

  const renderMethodSelection = () => (
    <Card className="w-full">
      <div className="p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-success-600" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            Welcome, {clientInfo?.company_name}
          </h2>
          <p className="text-neutral-600">
            Choose your authentication method
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-3 mb-6">
          {getAuthMethods().map((method) => {
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => handleMethodSelect(method.id)}
                disabled={loading}
                className={`w-full p-4 border rounded-lg transition-colors text-left group disabled:opacity-50 ${
                  method.configured 
                    ? 'border-green-200 bg-green-50 hover:border-green-300 hover:bg-green-100' 
                    : 'border-neutral-200 hover:border-primary-300 hover:bg-primary-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`${method.configured ? 'text-green-600' : 'text-neutral-600 group-hover:text-primary-600'}`}>
                      {method.icon}
                    </div>
                    <div>
                      <div className={`font-medium flex items-center gap-2 ${
                        method.configured ? 'text-green-900' : 'text-neutral-900 group-hover:text-primary-900'
                      }`}>
                        {method.name}
                        {method.configured && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                            ✓ Ready to Use
                          </span>
                        )}
                        {!method.configured && method.enabled && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-amber-100 text-amber-800">
                            Setup Required
                          </span>
                        )}
                        {!method.configured && !method.enabled && (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
                            Available to Configure
                          </span>
                        )}
                      </div>
                      <div className="text-sm text-neutral-500">
                        {method.description}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className={`w-4 h-4 ${
                    method.configured ? 'text-green-400' : 'text-neutral-400 group-hover:text-primary-600'
                  }`} />
                </div>
              </button>
            );
          })}
        </div>

        <Button
          type="button"
          variant="ghost"
          onClick={handleBack}
          className="w-full"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Domain Entry
        </Button>
      </div>
    </Card>
  );

  const renderTotpLogin = () => (
    <Card className="w-full">
      <div className="p-8">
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
            Enter the code from your authenticator app
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={totpForm.handleSubmit(handleTotpLogin)} className="space-y-6">
          <Input
            label="Authenticator Code"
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
            {loading ? 'Verifying...' : 'Sign In'}
          </Button>
        </form>

        <Button
          type="button"
          variant="ghost"
          onClick={handleBack}
          className="w-full mt-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Authentication Methods
        </Button>
      </div>
    </Card>
  );

  const renderTotpSetup = () => (
    <Card className="w-full">
      <div className="p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Shield className="w-8 h-8 text-primary-600" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            Set Up Two-Factor Authentication
          </h2>
          <p className="text-neutral-600">
            Scan the QR code with your authenticator app
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}

        {totpSetupData && (
          <div className="space-y-6">
            {/* QR Code */}
            <div className="text-center">
              <div className="bg-white p-4 rounded-lg border inline-block">
                <img 
                  src={totpSetupData.qr_code} 
                  alt="TOTP QR Code" 
                  className="w-48 h-48"
                />
              </div>
              <p className="text-sm text-neutral-600 mt-2">
                Scan this QR code with Google Authenticator, Authy, or another TOTP app
              </p>
            </div>

            {/* Manual Entry */}
            <div className="bg-neutral-50 p-4 rounded-lg">
              <h3 className="font-medium text-neutral-900 mb-2">Manual Entry</h3>
              <p className="text-sm text-neutral-600 mb-2">
                If you can't scan the QR code, enter this secret manually:
              </p>
              <code className="bg-white px-3 py-2 rounded border text-sm font-mono break-all">
                {totpSetupData.secret}
              </code>
            </div>

            {/* Backup Codes */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
              <h3 className="font-medium text-amber-900 mb-2">Backup Codes</h3>
              <p className="text-sm text-amber-700 mb-3">
                Save these backup codes in a safe place. You can use them to access your account if you lose your authenticator device.
              </p>
              <div className="grid grid-cols-2 gap-2 text-sm font-mono">
                {totpSetupData.backup_codes.map((code: string, index: number) => (
                  <div key={index} className="bg-white px-2 py-1 rounded border">
                    {code}
                  </div>
                ))}
              </div>
            </div>

            {/* Verification */}
            <form onSubmit={(e) => {
              e.preventDefault();
              const formData = new FormData(e.target as HTMLFormElement);
              const token = formData.get('token') as string;
              if (token) {
                handleTotpSetupComplete(token);
              }
            }} className="space-y-4">
              <Input
                name="token"
                label="Verification Code"
                type="text"
                icon={<Lock size={18} />}
                placeholder="000000"
                maxLength={6}
                hint="Enter the 6-digit code from your authenticator app to complete setup"
                autoFocus
                className="text-center text-lg tracking-widest"
              />
              
              <Button
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                {loading ? 'Verifying...' : 'Complete Setup'}
              </Button>
            </form>

            <Button
              type="button"
              variant="ghost"
              onClick={handleBack}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Authentication Methods
            </Button>
          </div>
        )}
      </div>
    </Card>
  );

  const renderWebAuthnSetup = () => (
    <Card className="w-full">
      <div className="p-8">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <Fingerprint className="w-8 h-8 text-primary-600" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            Set Up Biometric Authentication
          </h2>
          <p className="text-neutral-600">
            Use your fingerprint, face ID, or security key to secure your account
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-700 rounded-lg">
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="space-y-6">
          <div className="text-center">
            <div className="bg-neutral-50 p-6 rounded-lg border">
              <Fingerprint className="w-16 h-16 text-primary-600 mx-auto mb-4" />
              <h3 className="font-medium text-neutral-900 mb-2">Ready to Setup</h3>
              <p className="text-sm text-neutral-600 mb-4">
                Click the button below to register your biometric authentication. 
                You'll be prompted to use your fingerprint, face ID, or security key.
              </p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
            <h3 className="font-medium text-blue-900 mb-2">What is WebAuthn?</h3>
            <p className="text-sm text-blue-700">
              WebAuthn allows you to log in using biometric authentication or security keys instead of passwords. 
              It's more secure and convenient than traditional passwords.
            </p>
          </div>

          <Button
            type="button"
            onClick={handleWebAuthnSetup}
            loading={loading}
            className="w-full"
            size="lg"
          >
            {loading ? 'Setting up...' : 'Setup Biometric Authentication'}
          </Button>

          <Button
            type="button"
            variant="ghost"
            onClick={handleBack}
            className="w-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Authentication Methods
          </Button>
        </div>
      </div>
    </Card>
  );

  // Main render logic
  switch (currentStep) {
    case 'domain':
      return renderDomainStep();
    case 'method-selection':
      return renderMethodSelection();
    case 'totp-setup':
      return renderTotpSetup();
    case 'totp-login':
      return renderTotpLogin();
    case 'webauthn-setup':
      return renderWebAuthnSetup();
    default:
      return renderDomainStep();
  }
};