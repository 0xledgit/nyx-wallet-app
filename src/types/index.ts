export interface User {
  id: string;
  email: string;
}

export interface TokenResponse {
  access_token: string;
  user: User;
}

export interface LoginData {
  email: string;
  otp: string;
}

export interface SendOtpData {
  email: string;
}

export interface Wallet {
  id: string;
  name: string;
  blockchainType: 'ethereum' | 'polygon';
  networkType: 'mainnet' | 'testnet';
  address: string;
  publicKey: string;
  isDefault: boolean;
  balance: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWalletData {
  name: string;
  blockchainType: 'ethereum' | 'polygon';
  networkType: 'mainnet' | 'testnet';
}

export interface Transaction {
  id: string;
  blockchainType: 'ethereum' | 'polygon';
  type: 'send' | 'receive';
  status: 'pending' | 'confirmed' | 'failed';
  txHash: string;
  amount: number;
  fee: string;
  fromAddress: string;
  toAddress: string;
  walletId: string;
  blockNumber: number;
  blockTimestamp: string;
  createdAt: string;
}

export interface Client {
  id: string;
  client_email: string;
  password: boolean;
  google: boolean;
  totp_enabled?: boolean;
  webauthn_enabled?: boolean;
  frontend_url: string;
  apiKey?: string;
  // Extended fields for frontend use
  company_name?: string;
  domain?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateClientData {
  client_email: string;
  password: boolean;
  google: boolean;
  totp?: boolean;
  webauthn?: boolean;
  frontend_url: string;
  domain?: string;
}

export interface UpdateClientData {
  client_email?: string;
  password?: boolean;
  google?: boolean;
  totp?: boolean;
  webauthn?: boolean;
  frontend_url?: string;
  domain?: string;
}

// Enhanced client registration with domain mapping
export interface EnterpriseClientRegistration {
  client_email: string;
  password: boolean;
  google: boolean;
  totp?: boolean;
  webauthn?: boolean;
  frontend_url: string;
  // Frontend-only fields for domain mapping
  company_name: string;
  domain: string;
  admin_name: string;
}

export interface SignTransactionData {
  transactionData: {
    to: string;
    value: string;
    [key: string]: any;
  };
  challengeResponse: string;
}

export interface BroadcastTransactionData {
  transactionData: {
    to: string;
    signedTransaction: string;
    [key: string]: any;
  };
}

export interface ContractReadData {
  contractAddress: string;
  abi: any;
  method: string;
  params: string[];
}

export interface ContractWriteData {
  contractAddress: string;
  abi: any;
  method: string;
  params?: string[];
  challengeResponse?: any;
}

export interface ApiError {
  message: string;
  statusCode: number;
}

// TOTP Authentication Types
export interface TotpSetupData {
  email: string;
}

export interface TotpSetupResponse {
  secret: string;
  qrCodeUrl: string;
  backupCodes: string[];
}

export interface TotpVerifySetupData {
  email: string;
  token: string;
}

export interface TotpLoginData {
  email: string;
  token: string;
}

export interface TotpStatusResponse {
  email: string;
  totp_enabled: boolean;
  enabled?: boolean; // For backward compatibility
  backupCodesCount?: number;
}

// WebAuthn Authentication Types
export interface WebAuthnCredential {
  id: string;
  rawId: string;
  response: {
    clientDataJSON: string;
    authenticatorData: string;
    signature: string;
    userHandle?: string;
  };
  type: string;
}

export interface WebAuthnAuthenticationOptions {
  challenge: string;
  timeout?: number;
  rpId?: string;
  allowCredentials?: Array<{
    id: string;
    type: string;
    transports?: string[];
  }>;
}

export interface WebAuthnLoginData {
  email: string;
  credential: WebAuthnCredential;
}