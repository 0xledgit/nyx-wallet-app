'use client';

import React, { useState } from 'react';
import { TotpSetupForm } from './TotpSetupForm';
import { Button, Card } from '@/components/ui';
import { Shield, ArrowLeft } from 'lucide-react';

interface EnterpriseTotpSetupProps {
  email: string;
  onSuccess: () => void;
  onCancel: () => void;
  clientName?: string;
}

export const EnterpriseTotpSetup: React.FC<EnterpriseTotpSetupProps> = ({
  email,
  onSuccess,
  onCancel,
  clientName
}) => {
  const [showSetup, setShowSetup] = useState(false);

  if (showSetup) {
    return (
      <TotpSetupForm
        email={email}
        onSuccess={onSuccess}
        onCancel={() => setShowSetup(false)}
        isAdminSetup={false} // This is for enterprise users, not admin
      />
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
            Setup Two-Factor Authentication
          </h2>
          <p className="text-neutral-600">
            {clientName ? `${clientName} requires` : 'You need to setup'} two-factor authentication for enhanced security
          </p>
        </div>

        {/* Information */}
        <div className="bg-primary-50 border border-primary-200 p-4 rounded-lg mb-6">
          <h3 className="text-sm font-medium text-primary-900 mb-2">
            What you'll need:
          </h3>
          <ul className="text-primary-700 text-sm space-y-1">
            <li>• An authenticator app (Google Authenticator, Authy, etc.)</li>
            <li>• Your smartphone or device</li>
            <li>• A few minutes to complete the setup</li>
          </ul>
        </div>

        {/* User Info */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Email Address
          </label>
          <div className="w-full px-3 py-2 border border-neutral-300 rounded-lg bg-neutral-50 text-neutral-600">
            {email}
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button
            type="button"
            onClick={() => setShowSetup(true)}
            className="w-full"
            size="lg"
          >
            Start TOTP Setup
          </Button>
          
          <Button
            type="button"
            variant="ghost"
            onClick={onCancel}
            className="w-full"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Login Options
          </Button>
        </div>

        {/* Help */}
        <div className="text-center mt-6">
          <p className="text-xs text-neutral-500">
            Need help? Contact your administrator for assistance with two-factor authentication setup.
          </p>
        </div>
      </div>
    </Card>
  );
};