'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { EnhancedLoginForm } from '@/modules/auth/EnhancedLoginForm';
import { Client } from '@/types';
import { nyxApi } from '@/lib/api';

export default function ClientLoginPage() {
  const router = useRouter();
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Try to detect client from current domain or URL params
    const detectClient = async () => {
      try {
        const hostname = window.location.hostname;
        // Remove www. prefix if present
        const domain = hostname.replace(/^www\./, '');
        
        // Check URL params for client info
        const urlParams = new URLSearchParams(window.location.search);
        const clientId = urlParams.get('clientId');
        const apiKey = urlParams.get('apiKey');
        
        let foundClient = null;
        
        if (clientId) {
          // Try to get client by ID
          foundClient = await nyxApi.getClient(clientId);
        } else if (apiKey) {
          // Validate API key and get client
          const isValid = await nyxApi.validateApiKey(apiKey);
          if (isValid) {
            // Set the API key for future requests
            nyxApi.setApiKey(apiKey);
            // Note: We need a method to get client by API key
            // This would require a new endpoint or modification of existing ones
          }
        } else {
          // Try to find by domain
          foundClient = await nyxApi.findClientByDomain(domain);
        }
        
        setClient(foundClient);
      } catch (error) {
        console.log('No client found for current domain, using default flow');
      } finally {
        setLoading(false);
      }
    };

    detectClient();
  }, []);

  const handleLoginSuccess = () => {
    // Redirect to client dashboard or callback URL
    const urlParams = new URLSearchParams(window.location.search);
    const callbackUrl = urlParams.get('callback') || '/dashboard';
    router.push(callbackUrl);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-neutral-600">Loading client configuration...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">
            {client?.company_name ? `Sign in to ${client.company_name}` : 'Secure Login'}
          </h1>
          <p className="text-neutral-600">
            Powered by Nyx Wallet secure authentication
          </p>
        </div>
        
        <EnhancedLoginForm
          client={client}
          onSuccess={handleLoginSuccess}
        />
        
        {!client && (
          <div className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-700">
              <strong>Developer Note:</strong> No client configuration detected. 
              Include <code>?clientId=xxx</code> or <code>?apiKey=xxx</code> in the URL 
              for proper enterprise authentication.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}