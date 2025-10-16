'use client';

import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { QrCode, Copy, CheckCircle, Shield, Download } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { nyxApi } from '@/lib/api';
import { TotpSetupResponse } from '@/types';

const totpVerifySchema = z.object({
  token: z.string().min(6, 'TOTP code must be 6 digits').max(6, 'TOTP code must be 6 digits'),
});

type TotpVerifyFormData = z.infer<typeof totpVerifySchema>;

interface TotpSetupFormProps {
  email: string;
  onSuccess: () => void;
  onCancel: () => void;
  isAdminSetup?: boolean;
  domain?: string;
}

export const TotpSetupForm: React.FC<TotpSetupFormProps> = ({ 
  email, 
  onSuccess, 
  onCancel,
  isAdminSetup = false,
  domain = ''
}) => {
  const [step, setStep] = useState<'setup' | 'verify'>('setup');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [setupData, setSetupData] = useState<TotpSetupResponse | null>(null);
  const [secretCopied, setSecretCopied] = useState(false);
  const [backupCodesSaved, setBackupCodesSaved] = useState(false);

  const form = useForm<TotpVerifyFormData>({
    resolver: zodResolver(totpVerifySchema),
  });

  useEffect(() => {
    setupTotp();
  }, []);

  const setupTotp = async () => {
    setLoading(true);
    setError('');
    
    try {
      let response;
      if (isAdminSetup && domain) {
        response = await nyxApi.setupAdminTotp(domain, email);
      } else {
        response = await nyxApi.setupTotp({ email });
      }
      setSetupData(response);
    } catch (err: any) {
      setError(err.message || 'Failed to setup TOTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopySecret = async () => {
    if (setupData?.secret) {
      await navigator.clipboard.writeText(setupData.secret);
      setSecretCopied(true);
      setTimeout(() => setSecretCopied(false), 2000);
    }
  };

  const handleDownloadBackupCodes = () => {
    if (setupData?.backupCodes) {
      const content = `Nyx Wallet Backup Codes\n\nEmail: ${email}\nGenerated: ${new Date().toLocaleString()}\n\n${setupData.backupCodes.map((code, index) => `${index + 1}. ${code}`).join('\n')}\n\nImportant: Store these codes securely. Each code can only be used once.`;
      
      const blob = new Blob([content], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `nyx-wallet-backup-codes-${email}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setBackupCodesSaved(true);
    }
  };

  const handleVerifySetup = async (data: TotpVerifyFormData) => {
    setLoading(true);
    setError('');
    
    try {
      let response;
      if (isAdminSetup && domain) {
        response = await nyxApi.verifyAdminTotpSetup(domain, email, data.token);
      } else {
        response = await nyxApi.verifyTotpSetup({
          email,
          token: data.token,
        });
      }
      
      if (response.verified) {
        onSuccess();
      } else {
        setError('Invalid TOTP code. Please check your authenticator app and try again.');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to verify TOTP setup. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading && !setupData) {
    return (
      <Card className="w-full">
        <div className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Setting up two-factor authentication...</p>
        </div>
      </Card>
    );
  }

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
            {step === 'setup' ? 'Setup Two-Factor Authentication' : 'Verify Setup'}
          </h2>
          <p className="text-neutral-600">
            {step === 'setup' 
              ? 'Scan the QR code with your authenticator app'
              : 'Enter a code from your authenticator app to verify setup'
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
                <h4 className="font-medium text-sm">Setup Error</h4>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {step === 'setup' && setupData && (
          <div className="space-y-6">
            {/* QR Code */}
            <div className="text-center">
              <div className="bg-white p-6 rounded-lg border-2 border-neutral-200 inline-block">
                <img 
                  src={setupData.qrCodeUrl} 
                  alt="TOTP QR Code" 
                  className="w-48 h-48"
                />
              </div>
            </div>

            {/* Manual Setup */}
            <div className="bg-neutral-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-neutral-900 mb-2">
                Can't scan the QR code?
              </h3>
              <p className="text-sm text-neutral-600 mb-3">
                Enter this secret key manually in your authenticator app:
              </p>
              <div className="flex gap-2">
                <Input
                  value={setupData.secret}
                  readOnly
                  className="font-mono text-sm"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCopySecret}
                  className="flex-shrink-0"
                >
                  {secretCopied ? (
                    <CheckCircle className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Backup Codes */}
            <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-amber-900 mb-2">
                Save Your Backup Codes
              </h3>
              <p className="text-sm text-amber-700 mb-3">
                These codes can be used if you lose access to your authenticator app. Each code can only be used once.
              </p>
              <div className="grid grid-cols-2 gap-2 mb-4 font-mono text-sm">
                {setupData.backupCodes.map((code, index) => (
                  <div key={index} className="bg-white p-2 rounded border">
                    {code}
                  </div>
                ))}
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleDownloadBackupCodes}
                className="w-full"
              >
                <Download className="w-4 h-4 mr-2" />
                {backupCodesSaved ? 'Downloaded!' : 'Download Backup Codes'}
              </Button>
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={() => setStep('verify')}
                className="flex-1"
                disabled={!backupCodesSaved}
              >
                Continue to Verification
              </Button>
            </div>
          </div>
        )}

        {step === 'verify' && (
          <div className="space-y-6">
            <form onSubmit={form.handleSubmit(handleVerifySetup)} className="space-y-4">
              <Input
                label="Verification Code"
                type="text"
                icon={<QrCode size={18} />}
                placeholder="000000"
                maxLength={6}
                hint="Enter the 6-digit code from your authenticator app"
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
                {loading ? 'Verifying...' : 'Complete Setup'}
              </Button>
            </form>

            <Button
              type="button"
              variant="ghost"
              onClick={() => setStep('setup')}
              className="w-full"
            >
              Back to QR Code
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
};