'use client';

import React, { useState, useEffect } from 'react';
import { Plus, Wallet, LogOut, Shield, BarChart3, Building2, Activity } from 'lucide-react';
import { Button, Card, CardContent } from '@/components/ui';
import { LoginForm } from '@/modules/auth/LoginForm';
import { WalletCard } from '@/modules/wallet/WalletCard';
import { CreateWalletForm } from '@/modules/wallet/CreateWalletForm';
import { useAuth } from '@/hooks/useAuth';
import { nyxApi } from '@/lib/api';
import { Wallet as WalletType, CreateWalletData } from '@/types';

export const WalletApp: React.FC = () => {
  const { user, loading: authLoading, isAuthenticated, logout } = useAuth();
  const [wallets, setWallets] = useState<WalletType[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      loadWallets();
    }
  }, [isAuthenticated]);

  const loadWallets = async () => {
    try {
      setLoading(true);
      setError('');
      const walletsData = await nyxApi.getWallets();
      setWallets(walletsData);
    } catch (err: any) {
      setError(err.message || 'Failed to load wallets');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWallet = async (data: CreateWalletData) => {
    try {
      const newWallet = await nyxApi.createWallet(data);
      setWallets(prev => [...prev, newWallet]);
      setShowCreateForm(false);
    } catch (err: any) {
      throw new Error(err.message || 'Failed to create wallet');
    }
  };

  const handleDeleteWallet = async (wallet: WalletType) => {
    if (!confirm(`Are you sure you want to delete "${wallet.name}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await nyxApi.deleteWallet(wallet.id);
      setWallets(prev => prev.filter(w => w.id !== wallet.id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete wallet');
    }
  };

  const handleViewTransactions = (wallet: WalletType) => {
    console.log('View transactions for wallet:', wallet.id);
  };

  const handleLoginSuccess = () => {
    loadWallets();
  };

  const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);
  const mainnetWallets = wallets.filter(w => w.networkType === 'mainnet');
  const testnetWallets = wallets.filter(w => w.networkType === 'testnet');

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary-600 border-t-transparent"></div>
          <p className="text-neutral-600">Loading Nyx Wallet...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Building2 className="h-10 w-10 text-primary-700" />
              <h1 className="text-2xl font-bold text-neutral-900">Nyx Wallet</h1>
            </div>
            <p className="text-neutral-600">Enterprise Blockchain Wallet Management</p>
          </div>

          <Card>
            <div className="p-8">
              <h2 className="text-xl font-semibold text-neutral-900 mb-6 text-center">Choose Login Method</h2>

              <div className="space-y-4">
                <Button
                  onClick={() => window.location.href = '/enterprise/login'}
                  className="w-full"
                  size="lg"
                >
                  <Building2 className="w-5 h-5 mr-2" />
                  Enterprise Login
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-neutral-200"></div>
                  </div>
                  <div className="relative flex justify-center text-sm">
                    <span className="px-3 bg-white text-neutral-500">or</span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={() => window.location.href = '/demo'}
                  className="w-full"
                  size="lg"
                >
                  <Activity className="w-5 h-5 mr-2" />
                  Try Demo Account
                </Button>
              </div>

              <div className="mt-8 pt-6 border-t border-neutral-200">
                <p className="text-center text-sm text-neutral-600 mb-4">
                  Don't have an enterprise account?
                </p>
                <Button
                  variant="outline"
                  onClick={() => window.location.href = '/enterprise/register'}
                  className="w-full"
                  size="lg"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Register Your Company
                </Button>
              </div>
            </div>
          </Card>

          <div className="mt-6 text-center">
            <p className="text-sm text-neutral-500">
              Demo account provides full access to test features safely
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="page-header">
        <div className="page-container">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <Building2 className="h-8 w-8 text-primary-700" />
              <div>
                <h1 className="text-xl font-semibold text-neutral-900">Nyx Wallet</h1>
                <p className="text-xs text-neutral-500">Enterprise Edition</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-neutral-100 rounded-lg">
                <div className="w-2 h-2 bg-success-500 rounded-full"></div>
                <span className="text-sm font-medium text-neutral-700">{user?.email}</span>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={logout}
                className="text-neutral-600"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="page-container py-8">
        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-danger-50 border border-danger-200 text-danger-800 rounded-lg flex items-start gap-3">
            <Shield className="h-5 w-5 text-danger-500 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium">Error</h4>
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        {/* Dashboard Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-100 rounded-lg">
                <Wallet className="h-6 w-6 text-primary-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-500">Total Wallets</p>
                <p className="text-2xl font-semibold text-neutral-900">{wallets.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success-100 rounded-lg">
                <BarChart3 className="h-6 w-6 text-success-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-500">Total Balance</p>
                <p className="text-2xl font-semibold text-neutral-900">{totalBalance.toFixed(4)}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-warning-100 rounded-lg">
                <Shield className="h-6 w-6 text-warning-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-500">Mainnet</p>
                <p className="text-2xl font-semibold text-neutral-900">{mainnetWallets.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-neutral-100 rounded-lg">
                <Activity className="h-6 w-6 text-neutral-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-neutral-500">Testnet</p>
                <p className="text-2xl font-semibold text-neutral-900">{testnetWallets.length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Wallet Management Section */}
        <div className="section-header">
          <h2 className="section-title">Wallet Management</h2>
          <Button
            onClick={() => setShowCreateForm(true)}
            className="flex items-center gap-2"
          >
            <Plus className="h-4 w-4" />
            New Wallet
          </Button>
        </div>

        {/* Create Wallet Modal */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <CreateWalletForm
              onSubmit={handleCreateWallet}
              onCancel={() => setShowCreateForm(false)}
              loading={loading}
            />
          </div>
        )}

        {/* Wallet Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="flex flex-col items-center gap-4">
              <div className="animate-spin rounded-full h-12 w-12 border-2 border-primary-600 border-t-transparent"></div>
              <p className="text-neutral-600">Loading wallets...</p>
            </div>
          </div>
        ) : wallets.length === 0 ? (
          <Card className="text-center py-16">
            <CardContent>
              <div className="max-w-md mx-auto">
                <Wallet className="h-16 w-16 text-neutral-400 mx-auto mb-6" />
                <h3 className="text-xl font-semibold text-neutral-900 mb-2">No Wallets Created</h3>
                <p className="text-neutral-600 mb-8">
                  Get started by creating your first enterprise wallet. You can manage multiple wallets across different blockchain networks.
                </p>
                <Button onClick={() => setShowCreateForm(true)} size="lg">
                  <Plus className="h-5 w-5 mr-2" />
                  Create Your First Wallet
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {wallets.map((wallet) => (
              <WalletCard
                key={wallet.id}
                wallet={wallet}
                onDelete={handleDeleteWallet}
                onViewTransactions={handleViewTransactions}
              />
            ))}
          </div>
        )}

        {/* Quick Actions & Analytics */}
        {wallets.length > 0 && (
          <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <div className="card-header">
                <h3 className="font-semibold text-neutral-900">Quick Actions</h3>
              </div>
              <div className="card-body space-y-3">
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setShowCreateForm(true)}
                >
                  <Plus className="h-4 w-4 mr-3" />
                  Create New Wallet
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <BarChart3 className="h-4 w-4 mr-3" />
                  View Analytics
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Shield className="h-4 w-4 mr-3" />
                  Security Settings
                </Button>
              </div>
            </Card>

            <Card>
              <div className="card-header">
                <h3 className="font-semibold text-neutral-900">Network Distribution</h3>
              </div>
              <div className="card-body">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-600">Ethereum Networks</span>
                    <span className="font-semibold">{wallets.filter(w => w.blockchainType === 'ethereum').length}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-neutral-600">Polygon Networks</span>
                    <span className="font-semibold">{wallets.filter(w => w.blockchainType === 'polygon').length}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-neutral-200">
                    <span className="text-neutral-600">Production Ready</span>
                    <span className="font-semibold text-success-600">{mainnetWallets.length}</span>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};