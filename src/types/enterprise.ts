export interface EnterpriseClient {
  id: string;
  companyName: string;
  domain: string; // e.g., "acme.com"
  contactEmail: string;
  apiKey: string;
  isActive: boolean;
  authMethods: {
    email: boolean;
    google: boolean;
    webauthn: boolean;
    totp: boolean;
  };
  settings: {
    requireMFA: boolean;
    allowedEmailDomains: string[];
    sessionTimeout: number; // minutes
    passwordPolicy: {
      minLength: number;
      requireSpecialChars: boolean;
      requireNumbers: boolean;
    };
  };
  branding: {
    logo?: string;
    primaryColor?: string;
    companyName: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface ClientRegistrationData {
  companyName: string;
  domain: string;
  contactEmail: string;
  adminFirstName: string;
  adminLastName: string;
  allowedEmailDomains: string[];
  authMethods: {
    email: boolean;
    google: boolean;
    webauthn: boolean;
    totp: boolean;
  };
}

export interface EnterpriseUser {
  id: string;
  clientId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: 'admin' | 'user';
  isActive: boolean;
  mfaEnabled: boolean;
  totpSecret?: string;
  lastLogin?: string;
  createdAt: string;
}

export interface MFASetup {
  secret: string;
  qrCode: string;
  backupCodes: string[];
}

export interface LoginRequest {
  clientDomain: string; // "acme.com"
  email: string;
  otp?: string;
  totpCode?: string;
  webauthnResponse?: any;
}

export interface ClientDomainInfo {
  clientId: string;
  companyName: string;
  authMethods: {
    email: boolean;
    google: boolean;
    webauthn: boolean;
    totp: boolean;
  };
  branding: {
    logo?: string;
    primaryColor?: string;
    companyName: string;
  };
  requiresMFA: boolean;
}