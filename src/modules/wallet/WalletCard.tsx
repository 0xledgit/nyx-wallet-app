'use client';

import React, { useState } from 'react';
import { Copy, ExternalLink, Trash2, Star, Activity, Shield } from 'lucide-react';
import { Card, CardContent, Button, Badge } from '@/components/ui';
import { Wallet } from '@/types';
import { formatAddress, formatBalance, getBlockchainName, getNetworkName } from '@/lib/utils';

interface WalletCardProps {
  wallet: Wallet;
  onDelete?: (wallet: Wallet) => void;
  onViewTransactions?: (wallet: Wallet) => void;
}

export const WalletCard: React.FC<WalletCardProps> = ({
  wallet,
  onDelete,
  onViewTransactions,
}) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const getExplorerUrl = (address: string) => {
    const baseUrls: Record<string, string> = {
      ethereum: wallet.networkType === 'mainnet' 
        ? 'https://etherscan.io/address/'
        : 'https://sepolia.etherscan.io/address/',
      polygon: wallet.networkType === 'mainnet'
        ? 'https://polygonscan.com/address/'
        : 'https://mumbai.polygonscan.com/address/',
    };
    return `${baseUrls[wallet.blockchainType] || ''}${address}`;
  };

  const getCurrencySymbol = () => {
    return wallet.blockchainType === 'ethereum' ? 'ETH' : 'MATIC';
  };

  const getNetworkBadgeVariant = () => {
    return wallet.networkType === 'mainnet' ? 'success' : 'warning';
  };

  return (
    <Card className="hover:shadow-business-md transition-all duration-200 group">
      <CardContent className="p-6">
        {/* Header */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${
              wallet.blockchainType === 'ethereum' 
                ? 'bg-primary-100 text-primary-700' 
                : 'bg-accent-100 text-accent-700'
            }`}>
              <Shield className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-neutral-900">{wallet.name}</h3>
                {wallet.isDefault && (
                  <Star className="w-4 h-4 text-accent-500 fill-current" />
                )}
              </div>
              <p className="text-sm text-neutral-500">{getBlockchainName(wallet.blockchainType)}</p>
            </div>
          </div>
          
          <Badge 
            variant={getNetworkBadgeVariant()}
            size="sm"
          >
            {getNetworkName(wallet.networkType)}
          </Badge>
        </div>

        {/* Balance */}
        <div className="mb-6">
          <p className="text-sm font-medium text-neutral-500 mb-1">Current Balance</p>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-neutral-900">
              {formatBalance(wallet.balance)}
            </span>
            <span className="text-lg font-medium text-neutral-600">
              {getCurrencySymbol()}
            </span>
          </div>
        </div>

        {/* Address */}
        <div className="mb-6">
          <p className="text-sm font-medium text-neutral-500 mb-2">Wallet Address</p>
          <div className="flex items-center gap-2 p-3 bg-neutral-50 rounded-lg border">
            <code className="text-sm font-mono text-neutral-700 flex-1">
              {formatAddress(wallet.address, 8, 6)}
            </code>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => copyToClipboard(wallet.address)}
              className="h-8 w-8 p-0 text-neutral-500 hover:text-neutral-700"
              title="Copy address"
            >
              {copied ? (
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => window.open(getExplorerUrl(wallet.address), '_blank')}
              className="h-8 w-8 p-0 text-neutral-500 hover:text-neutral-700"
              title="View on explorer"
            >
              <ExternalLink className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewTransactions?.(wallet)}
            className="flex-1"
          >
            <Activity className="w-4 h-4 mr-2" />
            Transactions
          </Button>
          
          {onDelete && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onDelete(wallet)}
              className="text-danger-600 hover:text-danger-700 hover:border-danger-300 hover:bg-danger-50"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          )}
        </div>

        {/* Metadata */}
        <div className="mt-4 pt-4 border-t border-neutral-200">
          <div className="flex justify-between text-xs text-neutral-500">
            <span>Created: {new Date(wallet.createdAt).toLocaleDateString()}</span>
            <span>ID: {wallet.id.slice(0, 8)}...</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};