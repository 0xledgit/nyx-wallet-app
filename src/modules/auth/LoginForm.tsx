'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Mail, Lock, ArrowLeft, Zap } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { nyxApi } from '@/lib/api';

const otpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  otp: z.string().length(6, 'OTP must be exactly 6 digits'),
});

type OtpFormData = z.infer<typeof otpSchema>;
type LoginFormData = z.infer<typeof loginSchema>;

interface LoginFormProps {
  onSuccess: () => void;
  initialEmail?: string;
  showEmailInput?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({ 
  onSuccess, 
  initialEmail = '', 
  showEmailInput = true 
}) => {
  const [step, setStep] = useState<'email' | 'otp'>(initialEmail ? 'otp' : 'email');
  const [email, setEmail] = useState(initialEmail);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const otpForm = useForm<OtpFormData>({
    resolver: zodResolver(otpSchema),
  });

  const loginForm = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: initialEmail,
    },
  });

  const handleSendOtp = async (data: OtpFormData) => {
    setLoading(true);
    setError('');
    
    try {
      await nyxApi.sendOtp({ email: data.email });
      setEmail(data.email);
      loginForm.setValue('email', data.email);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (data: LoginFormData) => {
    setLoading(true);
    setError('');
    
    try {
      await nyxApi.login(data);
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Invalid OTP. Please check your code and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError('');
    
    try {
      await nyxApi.getDemoToken();
      onSuccess();
    } catch (err: any) {
      setError(err.message || 'Demo login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    setStep('email');
    setError('');
    otpForm.reset();
    loginForm.reset({ email: '' });
  };

  return (
    <Card className="w-full">
      <div className="p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-2">
            {step === 'email' ? 'Sign In' : 'Verify Your Email'}
          </h2>
          <p className="text-neutral-600">
            {step === 'email' 
              ? 'Access your enterprise wallet dashboard'
              : `We've sent a verification code to ${email}`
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
                <h4 className="font-medium text-sm">Authentication Error</h4>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        )}

        {/* Forms */}
        {step === 'email' && showEmailInput ? (
          <div className="space-y-6">
            <form onSubmit={otpForm.handleSubmit(handleSendOtp)} className="space-y-4">
              <Input
                label="Business Email Address"
                type="email"
                icon={<Mail size={18} />}
                placeholder="name@company.com"
                hint="Enter your company email address"
                error={otpForm.formState.errors.email?.message}
                {...otpForm.register('email')}
              />
              
              <Button
                type="submit"
                loading={loading}
                className="w-full"
                size="lg"
              >
                {loading ? 'Sending Code...' : 'Send Verification Code'}
              </Button>
            </form>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-neutral-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-3 bg-white text-neutral-500 font-medium">Or</span>
              </div>
            </div>
            
            <Button
              type="button"
              variant="outline"
              onClick={handleDemoLogin}
              loading={loading}
              className="w-full"
              size="lg"
            >
              <Zap className="w-4 h-4 mr-2" />
              {loading ? 'Accessing Demo...' : 'Try Demo Account'}
            </Button>

            <div className="text-center">
              <p className="text-xs text-neutral-500">
                Demo account provides full access to test features safely
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
              <Input
                label="Email Address"
                type="email"
                icon={<Mail size={18} />}
                value={email}
                disabled
                className="bg-neutral-50"
              />
              
              <Input
                label="Verification Code"
                type="text"
                icon={<Lock size={18} />}
                placeholder="000000"
                maxLength={6}
                hint="Check your email for the 6-digit code"
                error={loginForm.formState.errors.otp?.message}
                {...loginForm.register('otp')}
                autoFocus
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
            
            <Button
              type="button"
              variant="ghost"
              onClick={handleBack}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Email
            </Button>

            <div className="text-center">
              <p className="text-xs text-neutral-500">
                Didn't receive the code? Check your spam folder or try again.
              </p>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};