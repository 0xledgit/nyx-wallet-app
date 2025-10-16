'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Wallet, X } from 'lucide-react';
import { Button, Input, Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { CreateWalletData } from '@/types';

const createWalletSchema = z.object({
  name: z.string().min(1, 'Wallet name is required').max(50, 'Name too long'),
  blockchainType: z.enum(['ethereum', 'polygon'], {
    message: 'Please select a blockchain',
  }),
  networkType: z.enum(['mainnet', 'testnet'], {
    message: 'Please select a network',
  }),
});

type CreateWalletFormData = z.infer<typeof createWalletSchema>;

interface CreateWalletFormProps {
  onSubmit: (data: CreateWalletData) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
}

export const CreateWalletForm: React.FC<CreateWalletFormProps> = ({
  onSubmit,
  onCancel,
  loading = false,
}) => {
  const [error, setError] = useState('');

  const form = useForm<CreateWalletFormData>({
    resolver: zodResolver(createWalletSchema),
    defaultValues: {
      networkType: 'testnet',
    },
  });

  const handleSubmit = async (data: CreateWalletFormData) => {
    try {
      setError('');
      await onSubmit(data);
    } catch (err: any) {
      setError(err.message || 'Failed to create wallet');
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-5 h-5" />
            Create New Wallet
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="p-1 h-8 w-8"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-300 text-red-700 rounded-lg text-sm">
            {error}
          </div>
        )}

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          <Input
            label="Wallet Name"
            placeholder="My Wallet"
            error={form.formState.errors.name?.message}
            {...form.register('name')}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Blockchain
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="relative">
                <input
                  type="radio"
                  value="ethereum"
                  {...form.register('blockchainType')}
                  className="sr-only peer"
                />
                <div className="p-3 border rounded-lg cursor-pointer peer-checked:border-primary-500 peer-checked:bg-primary-50 hover:bg-gray-50">
                  <div className="font-medium">Ethereum</div>
                  <div className="text-sm text-gray-500">ETH</div>
                </div>
              </label>
              <label className="relative">
                <input
                  type="radio"
                  value="polygon"
                  {...form.register('blockchainType')}
                  className="sr-only peer"
                />
                <div className="p-3 border rounded-lg cursor-pointer peer-checked:border-primary-500 peer-checked:bg-primary-50 hover:bg-gray-50">
                  <div className="font-medium">Polygon</div>
                  <div className="text-sm text-gray-500">MATIC</div>
                </div>
              </label>
            </div>
            {form.formState.errors.blockchainType && (
              <p className="mt-1 text-sm text-red-600">
                {form.formState.errors.blockchainType.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Network
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="relative">
                <input
                  type="radio"
                  value="testnet"
                  {...form.register('networkType')}
                  className="sr-only peer"
                />
                <div className="p-3 border rounded-lg cursor-pointer peer-checked:border-primary-500 peer-checked:bg-primary-50 hover:bg-gray-50">
                  <div className="font-medium">Testnet</div>
                  <div className="text-sm text-gray-500">Development</div>
                </div>
              </label>
              <label className="relative">
                <input
                  type="radio"
                  value="mainnet"
                  {...form.register('networkType')}
                  className="sr-only peer"
                />
                <div className="p-3 border rounded-lg cursor-pointer peer-checked:border-primary-500 peer-checked:bg-primary-50 hover:bg-gray-50">
                  <div className="font-medium">Mainnet</div>
                  <div className="text-sm text-gray-500">Production</div>
                </div>
              </label>
            </div>
            {form.formState.errors.networkType && (
              <p className="mt-1 text-sm text-red-600">
                {form.formState.errors.networkType.message}
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              className="flex-1"
            >
              Create Wallet
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};