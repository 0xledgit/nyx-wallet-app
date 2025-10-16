'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Shield, CheckCircle, XCircle, Loader } from 'lucide-react';
import { Card } from '@/components/ui';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Processing authentication...');

  useEffect(() => {
    const token = searchParams.get('token');
    const error = searchParams.get('error');
    const errorMessage = searchParams.get('message');
    const isTemporary = searchParams.get('isTemporary');

    if (error) {
      setStatus('error');
      setMessage(decodeURIComponent(errorMessage || 'Authentication failed'));
      return;
    }

    if (token) {
      // Store the token
      localStorage.setItem('access_token', token);
      
      if (isTemporary === 'true') {
        setMessage('Authentication partially successful. Please complete your profile.');
        setTimeout(() => {
          router.push('/profile/complete');
        }, 2000);
      } else {
        setStatus('success');
        setMessage('Authentication successful! Redirecting...');
        setTimeout(() => {
          router.push('/dashboard');
        }, 2000);
      }
    } else {
      setStatus('error');
      setMessage('No authentication data received');
    }
  }, [searchParams, router]);

  const handleRetry = () => {
    router.push('/enterprise/login');
  };

  return (
    <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <div className="p-8 text-center">
          {/* Status Icon */}
          <div className="flex justify-center mb-6">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              status === 'loading' ? 'bg-primary-100' :
              status === 'success' ? 'bg-success-100' : 'bg-danger-100'
            }`}>
              {status === 'loading' && <Loader className="w-8 h-8 text-primary-600 animate-spin" />}
              {status === 'success' && <CheckCircle className="w-8 h-8 text-success-600" />}
              {status === 'error' && <XCircle className="w-8 h-8 text-danger-600" />}
            </div>
          </div>

          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
              {status === 'loading' && 'Processing Authentication'}
              {status === 'success' && 'Authentication Successful'}
              {status === 'error' && 'Authentication Failed'}
            </h2>
            <p className="text-neutral-600">{message}</p>
          </div>

          {/* Action Button */}
          {status === 'error' && (
            <button
              onClick={handleRetry}
              className="w-full bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-4 rounded-lg transition-colors"
            >
              Try Again
            </button>
          )}

          {/* Security Notice */}
          <div className="mt-6 p-4 bg-neutral-50 rounded-lg">
            <div className="flex items-center gap-2 justify-center mb-2">
              <Shield className="w-4 h-4 text-neutral-500" />
              <span className="text-sm font-medium text-neutral-700">Secure Authentication</span>
            </div>
            <p className="text-xs text-neutral-500">
              Your authentication is processed securely using enterprise-grade encryption
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <div className="p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                <Loader className="w-8 h-8 text-primary-600 animate-spin" />
              </div>
            </div>
            <h2 className="text-2xl font-semibold text-neutral-900 mb-2">Loading</h2>
            <p className="text-neutral-600">Please wait...</p>
          </div>
        </Card>
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  );
}