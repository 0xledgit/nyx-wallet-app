'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Fingerprint, ArrowLeft, Smartphone } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { nyxApi } from '@/lib/api';

const webAuthnLoginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type WebAuthnLoginFormData = z.infer<typeof webAuthnLoginSchema>;

interface WebAuthnLoginFormProps {
  onSuccess: () => void;
  onBack: () => void;
  email?: string;
}

export const WebAuthnLoginForm: React.FC<WebAuthnLoginFormProps> = ({ 
  onSuccess, 
  onBack, 
  email: initialEmail = '' 
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const form = useForm<WebAuthnLoginFormData>({
    resolver: zodResolver(webAuthnLoginSchema),
    defaultValues: {
      email: initialEmail,
    },
  });

  const handleWebAuthnLogin = async (data: WebAuthnLoginFormData) => {
    setLoading(true);
    setError('');
    
    try {
      // Check if WebAuthn is supported
      if (!window.PublicKeyCredential) {
        throw new Error('WebAuthn is not supported in this browser');
      }

      // Get authentication options from server
      const options = await nyxApi.getWebAuthnAuthenticationOptions(data.email);
      
      // Convert base64url strings to ArrayBuffers
      const challenge = Uint8Array.from(atob(options.challenge.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      
      const credentialRequestOptions: CredentialRequestOptions = {
        publicKey: {
          challenge: challenge,
          timeout: options.timeout || 60000,
          rpId: options.rpId,
          allowCredentials: options.allowCredentials?.map(cred => ({
            id: Uint8Array.from(atob(cred.id.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)),
            type: cred.type as 'public-key',
            transports: cred.transports as AuthenticatorTransport[],
          })),
        },
      };

      // Get credential from authenticator
      const credential = await navigator.credentials.get(credentialRequestOptions) as PublicKeyCredential;
      
      if (!credential) {
        throw new Error('No credential received from authenticator');
      }

      // Convert ArrayBuffers back to base64url strings
      const response = credential.response as AuthenticatorAssertionResponse;
      const webAuthnCredential = {
        id: credential.id,
        rawId: btoa(String.fromCharCode(...new Uint8Array(credential.rawId))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
        response: {
          clientDataJSON: btoa(String.fromCharCode(...new Uint8Array(response.clientDataJSON))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
          authenticatorData: btoa(String.fromCharCode(...new Uint8Array(response.authenticatorData))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
          signature: btoa(String.fromCharCode(...new Uint8Array(response.signature))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, ''),
          userHandle: response.userHandle ? btoa(String.fromCharCode(...new Uint8Array(response.userHandle))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') : undefined,
        },
        type: credential.type,
      };

      // Verify authentication with server
      const result = await nyxApi.webAuthnLogin({
        email: data.email,
        credential: webAuthnCredential,
      });

      if (result.verified) {
        // Store token if received
        if (result.access_token) {
          localStorage.setItem('access_token', result.access_token);
        }
        onSuccess();
      } else {
        setError('Biometric authentication failed. Please try again.');
      }
    } catch (err: any) {
      console.error('WebAuthn login error:', err);
      
      if (err.name === 'NotAllowedError') {
        setError('Authentication was cancelled or timed out. Please try again.');
      } else if (err.name === 'InvalidStateError') {
        setError('This authenticator is already registered. Please try a different one.');
      } else if (err.name === 'NotSupportedError') {
        setError('This authenticator is not supported. Please try a different one or use another login method.');
      } else if (err.name === 'SecurityError') {
        setError('Security error occurred. Please make sure you\'re on a secure connection.');
      } else {
        setError(err.message || 'Biometric authentication failed. Please try again.');
      }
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
              <Fingerprint className="w-8 h-8 text-primary-600" />
            </div>
          </div>
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            Biometric Authentication
          </h2>
          <p className="text-neutral-600">
            Use your fingerprint, face ID, or security key to sign in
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
        <form onSubmit={form.handleSubmit(handleWebAuthnLogin)} className="space-y-6">
          <Input
            label="Email Address"
            type="email"
            value={form.watch('email')}
            disabled
            className="bg-neutral-50"
          />
          
          {/* Instructions */}
          <div className="bg-primary-50 border border-primary-200 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <Smartphone className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-primary-900 text-sm">Ready to authenticate</h4>
                <p className="text-primary-700 text-sm mt-1">
                  Click the button below and follow your browser's prompts to authenticate with your biometric sensor or security key.
                </p>
              </div>
            </div>
          </div>
          
          <Button
            type="submit"
            loading={loading}
            className="w-full"
            size="lg"
          >
            {loading ? 'Authenticating...' : 'Authenticate with Biometrics'}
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
            Having trouble? Make sure your device supports biometric authentication or try using a security key.
          </p>
        </div>
      </div>
    </Card>
  );
};