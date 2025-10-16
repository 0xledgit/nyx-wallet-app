import axios, { AxiosInstance, AxiosError } from 'axios';
import {
  TokenResponse,
  LoginData,
  SendOtpData,
  Wallet,
  CreateWalletData,
  Transaction,
  SignTransactionData,
  BroadcastTransactionData,
  ContractReadData,
  ContractWriteData,
  Client,
  CreateClientData,
  UpdateClientData,
  EnterpriseClientRegistration,
  ApiError,
  TotpSetupData,
  TotpSetupResponse,
  TotpVerifySetupData,
  TotpLoginData,
  TotpStatusResponse,
  WebAuthnAuthenticationOptions,
  WebAuthnLoginData,
} from '@/types';

export class NyxWalletApi {
  private api: AxiosInstance;
  private apiKey: string | null = null;

  constructor(baseURL: string = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001') {
    this.api = axios.create({
      baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use((config) => {
      const token = this.getToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      if (this.apiKey) {
        config.headers['x-api-key'] = this.apiKey;
      }
      return config;
    });

    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        const apiError: ApiError = {
          message: error.message || 'An error occurred',
          statusCode: error.response?.status || 500,
        };
        return Promise.reject(apiError);
      }
    );
  }

  setApiKey(apiKey: string) {
    this.apiKey = apiKey;
  }

  private getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('nyx_token');
    }
    return null;
  }

  private setToken(token: string) {
    if (typeof window !== 'undefined') {
      localStorage.setItem('nyx_token', token);
    }
  }

  private removeToken() {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('nyx_token');
    }
  }

  async sendOtp(data: SendOtpData): Promise<void> {
    await this.api.post('/api/auth/send-otp', data);
  }

  async login(data: LoginData): Promise<TokenResponse> {
    const response = await this.api.post<TokenResponse>('/api/auth/login', data);
    this.setToken(response.data.access_token);
    return response.data;
  }

  async getDemoToken(apiKey?: string): Promise<TokenResponse> {
    if (apiKey) {
      this.setApiKey(apiKey);
    }
    const response = await this.api.post<TokenResponse>('/api/auth/demo-token');
    this.setToken(response.data.access_token);
    return response.data;
  }

  async checkAuthStatus(): Promise<any> {
    const response = await this.api.get('/api/auth/check-auth-status');
    return response.data;
  }

  logout() {
    this.removeToken();
  }

  async getWallets(): Promise<Wallet[]> {
    const response = await this.api.get<Wallet[]>('/api/wallets');
    return response.data;
  }

  async getWallet(id: string): Promise<Wallet> {
    const response = await this.api.get<Wallet>(`/api/wallets/${id}`);
    return response.data;
  }

  async createWallet(data: CreateWalletData): Promise<Wallet> {
    const response = await this.api.post<Wallet>('/api/wallets', data);
    return response.data;
  }

  async updateWallet(id: string, data: Partial<Wallet>): Promise<Wallet> {
    const response = await this.api.put<Wallet>(`/api/wallets/${id}`, data);
    return response.data;
  }

  async deleteWallet(id: string): Promise<void> {
    await this.api.delete(`/api/wallets/${id}`);
  }

  async getWalletTransactions(walletId: string): Promise<Transaction[]> {
    const response = await this.api.get<Transaction[]>(`/api/wallets/${walletId}/transactions`);
    return response.data;
  }

  async getWalletPrivateKey(walletId: string): Promise<{ privateKey: string }> {
    const response = await this.api.get(`/api/wallets/${walletId}/private-key`);
    return response.data;
  }

  async getWalletMnemonic(walletId: string): Promise<{ mnemonic: string }> {
    const response = await this.api.post(`/api/wallets/${walletId}/mnemonic`);
    return response.data;
  }

  async signTransaction(walletId: string, data: SignTransactionData): Promise<any> {
    const response = await this.api.post(`/api/transactions/${walletId}/sign`, data);
    return response.data;
  }

  async broadcastTransaction(walletId: string, data: BroadcastTransactionData): Promise<{ txHash: string }> {
    const response = await this.api.post(`/api/transactions/${walletId}/send`, data);
    return response.data;
  }

  async readContract(walletId: string, data: ContractReadData): Promise<any> {
    const response = await this.api.post(`/api/transactions/${walletId}/read`, data);
    return response.data;
  }

  async writeContract(walletId: string, data: ContractWriteData): Promise<{ txHash: string }> {
    const response = await this.api.post(`/api/transactions/${walletId}/write`, data);
    return response.data;
  }

  // ===============================
  // Client Management (Existing API)
  // ===============================

  async getClients(): Promise<Client[]> {
    const response = await this.api.get<Client[]>('/api/clients');
    return response.data;
  }

  async createClient(data: CreateClientData): Promise<Client> {
    const response = await this.api.post<Client>('/api/clients', data);
    return response.data;
  }

  async getClient(id: string): Promise<Client> {
    const response = await this.api.get<Client>(`/api/clients/${id}`);
    return response.data;
  }

  async updateClient(id: string, data: UpdateClientData): Promise<Client> {
    const response = await this.api.put<Client>(`/api/clients/${id}`, data);
    return response.data;
  }

  async deleteClient(id: string): Promise<void> {
    await this.api.delete(`/api/clients/${id}`);
  }

  async regenerateClientApiKey(id: string): Promise<{ apiKey: string }> {
    const response = await this.api.post(`/api/clients/${id}/regenerate-key`);
    return response.data;
  }

  async validateApiKey(apiKey: string): Promise<boolean> {
    try {
      await this.api.get(`/api/clients/validate-key/${apiKey}`);
      return true;
    } catch {
      return false;
    }
  }

  async getClientByApiKey(apiKey: string): Promise<Client | null> {
    try {
      const response = await this.api.get<Client>(`/api/clients/by-api-key/${apiKey}`);
      return response.data;
    } catch {
      return null;
    }
  }

  // ===============================
  // Domain-Based Client Lookup (Frontend Logic)
  // ===============================

  async findClientByDomain(domain: string): Promise<Client | null> {
    try {
      const clients = await this.getClients();
      // In a real implementation, this would be stored in the client record
      // For now, we'll use localStorage to simulate domain mapping
      const domainMapping = this.getDomainMapping();
      const clientId = domainMapping[domain];
      
      if (clientId) {
        return clients.find(c => c.id === clientId) || null;
      }
      
      // Fallback: try to match by email domain
      return clients.find(c => c.client_email.includes(`@${domain}`)) || null;
    } catch {
      return null;
    }
  }

  private getDomainMapping(): Record<string, string> {
    if (typeof window !== 'undefined') {
      const mapping = localStorage.getItem('nyx_domain_mapping');
      return mapping ? JSON.parse(mapping) : {};
    }
    return {};
  }

  private saveDomainMapping(domain: string, clientId: string, companyName: string) {
    if (typeof window !== 'undefined') {
      const mapping = this.getDomainMapping();
      mapping[domain] = clientId;
      localStorage.setItem('nyx_domain_mapping', JSON.stringify(mapping));
      
      // Also save company info for branding
      const companyInfo = JSON.parse(localStorage.getItem('nyx_company_info') || '{}');
      companyInfo[clientId] = { domain, companyName };
      localStorage.setItem('nyx_company_info', JSON.stringify(companyInfo));
    }
  }

  // ===============================
  // Enhanced Authentication with API Key
  // ===============================

  async sendOtpWithApiKey(data: { email: string; apiKey: string }): Promise<void> {
    // Validate API key first
    const isValidKey = await this.validateApiKey(data.apiKey);
    if (!isValidKey) {
      throw new Error('Invalid API key. Please contact your administrator.');
    }

    // Set API key for this request
    this.setApiKey(data.apiKey);
    
    // Send OTP with API key validation
    await this.sendOtp({ email: data.email });
  }

  async loginWithApiKey(data: { email: string; otp: string; apiKey: string }): Promise<TokenResponse> {
    // Validate API key first
    const isValidKey = await this.validateApiKey(data.apiKey);
    if (!isValidKey) {
      throw new Error('Invalid API key. Please contact your administrator.');
    }

    // Set API key for this request
    this.setApiKey(data.apiKey);
    
    // Login with API key validation
    return await this.login({ email: data.email, otp: data.otp });
  }

  // ===============================
  // Enterprise Registration Helper
  // ===============================

  async registerEnterpriseClient(data: EnterpriseClientRegistration): Promise<{ client: Client; apiKey: string }> {
    // Use the new enterprise registration endpoint
    const response = await this.api.post<{ client: Client; apiKey: string }>('/api/clients/enterprise', data);

    // Save domain mapping for frontend use
    this.saveDomainMapping(data.domain, response.data.client.id, data.company_name);

    return response.data;
  }

  // ===============================
  // TOTP Authentication Methods
  // ===============================

  async setupTotp(data: TotpSetupData): Promise<TotpSetupResponse> {
    const response = await this.api.post<TotpSetupResponse>('/api/totp/setup', data);
    return response.data;
  }

  async verifyTotpSetup(data: TotpVerifySetupData): Promise<{ verified: boolean; message: string }> {
    const response = await this.api.post('/api/totp/verify-setup', data);
    return response.data;
  }

  async totpLogin(data: TotpLoginData): Promise<{ verified: boolean; message: string }> {
    const response = await this.api.post('/api/totp/login', data);
    return response.data;
  }

  async authTotpLogin(email: string, totpCode: string): Promise<TokenResponse> {
    const response = await this.api.post<TokenResponse>('/api/auth/totp-login', {
      email,
      totp_code: totpCode
    });
    this.setToken(response.data.access_token);
    return response.data;
  }

  async getTotpStatus(email: string): Promise<TotpStatusResponse> {
    const response = await this.api.post<TotpStatusResponse>('/api/totp/status', {
      email
    });
    return response.data;
  }

  async disableTotp(): Promise<{ success: boolean; message: string }> {
    const response = await this.api.post('/api/totp/disable');
    return response.data;
  }

  // ===============================
  // WebAuthn Authentication Methods
  // ===============================

  async getWebAuthnAuthenticationOptions(email: string): Promise<WebAuthnAuthenticationOptions> {
    const response = await this.api.post<WebAuthnAuthenticationOptions>('/api/webauthn/client/authenticate/options', { email });
    return response.data;
  }

  async webAuthnLogin(data: WebAuthnLoginData): Promise<TokenResponse & { verified: boolean; message: string }> {
    const response = await this.api.post('/api/webauthn/client/login', data);
    if (response.data.access_token) {
      this.setToken(response.data.access_token);
    }
    return response.data;
  }

  // ===============================
  // Admin Authentication Methods (No API Key Required)
  // ===============================

  async verifyAdminDomain(domain: string, email: string): Promise<{ client: Client; authMethods: any }> {
    const response = await this.api.post('/api/admin-auth/verify-domain', { domain, email });
    return response.data;
  }

  async setupAdminTotp(domain: string, email: string): Promise<TotpSetupResponse> {
    const response = await this.api.post<TotpSetupResponse>('/api/admin-auth/totp/setup', { domain, email });
    return response.data;
  }

  async verifyAdminTotpSetup(domain: string, email: string, token: string): Promise<{ verified: boolean; message: string }> {
    const response = await this.api.post('/api/admin-auth/totp/verify-setup', { domain, email, token });
    return response.data;
  }

  async adminTotpLogin(domain: string, email: string, token: string): Promise<TokenResponse & { client: Client; user: any }> {
    const response = await this.api.post('/api/admin-auth/totp/login', { domain, email, token });
    this.setToken(response.data.access_token);
    return response.data;
  }

  async setupAdminWebAuthn(domain: string, email: string): Promise<any> {
    const response = await this.api.post('/api/admin-auth/webauthn/setup', { domain, email });
    return response.data;
  }

  async getAdminWebAuthnAuthOptions(domain: string, email: string): Promise<any> {
    const response = await this.api.post('/api/admin-auth/webauthn/authenticate-options', { domain, email });
    return response.data;
  }

  async verifyAdminWebAuthnSetup(domain: string, email: string, credential: any): Promise<{ verified: boolean; message: string }> {
    const response = await this.api.post('/api/admin-auth/webauthn/verify-setup', { domain, email, credential });
    return response.data;
  }

  async adminWebAuthnLogin(domain: string, email: string, credential: any): Promise<TokenResponse & { client: Client; user: any }> {
    const response = await this.api.post('/api/admin-auth/webauthn/login', { domain, email, credential });
    this.setToken(response.data.access_token);
    return response.data;
  }

  async setupAdminGoogle(domain: string, email: string, redirectUrl?: string): Promise<{ authUrl: string; message: string }> {
    const response = await this.api.post('/api/admin-auth/google/setup', { domain, email, redirectUrl });
    return response.data;
  }

  async getHealth(): Promise<any> {
    const response = await this.api.get('/api/health');
    return response.data;
  }
}

export const nyxApi = new NyxWalletApi();