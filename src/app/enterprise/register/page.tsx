'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ClientRegistrationForm } from '@/modules/enterprise/ClientRegistrationForm';
import { EnterpriseClientRegistration } from '@/types';
import { nyxApi } from '@/lib/api';

export default function EnterpriseRegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [apiKey, setApiKey] = useState('');

  const handleRegistration = async (data: EnterpriseClientRegistration) => {
    try {
      setLoading(true);
      const result = await nyxApi.registerEnterpriseClient(data);
      setApiKey(result.apiKey);
      setSuccess(true);
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="bg-white p-8 rounded-lg shadow-sm border">
            <div className="mb-6">
              <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-success-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h1 className="text-2xl font-bold text-neutral-900 mb-2">
                Registration Successful!
              </h1>
              <p className="text-neutral-600">
                Your enterprise client has been successfully registered with Nyx Wallet.
              </p>
            </div>

            <div className="bg-neutral-50 p-6 rounded-lg mb-6">
              <h3 className="font-semibold text-neutral-900 mb-2">Your API Key</h3>
              <p className="text-sm text-neutral-600 mb-3">
                Please save this API key securely. You will need it to configure your application and it will not be shown again.
              </p>
              <div className="bg-white p-3 rounded border">
                <code className="text-sm font-mono text-neutral-900 break-all">
                  {apiKey}
                </code>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => navigator.clipboard.writeText(apiKey)}
                className="w-full bg-primary-600 text-white py-2 px-4 rounded hover:bg-primary-700 transition-colors"
              >
                Copy API Key
              </button>
              <button
                onClick={() => router.push('/enterprise/login')}
                className="w-full bg-neutral-100 text-neutral-900 py-2 px-4 rounded hover:bg-neutral-200 transition-colors"
              >
                Continue to Login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 py-12">
      <ClientRegistrationForm 
        onSubmit={handleRegistration} 
        loading={loading} 
      />
    </div>
  );
}