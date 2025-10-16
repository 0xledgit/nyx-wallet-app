'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Users, 
  Shield, 
  Key, 
  BarChart3, 
  Settings, 
  UserPlus, 
  Download,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  LogOut
} from 'lucide-react';
import { Button, Card, Badge } from '@/components/ui';
import { Client } from '@/types';
import { nyxApi } from '@/lib/api';

interface EnterpriseDashboardProps {
  client?: Client;
  currentUser?: any; // For now, since we don't have enterprise user types
}

export const EnterpriseDashboard: React.FC<EnterpriseDashboardProps> = ({
  client,
  currentUser,
}) => {
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'security' | 'settings'>('overview');

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      // For now, use mock data since we don't have enterprise API endpoints
      setUsers([]);
      setAnalytics({
        totalUsers: 0,
        activeUsers: 0,
        totalLogins: 0,
        mfaAdoption: 0,
      });
    } catch (error) {
      console.error('Failed to load dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (client) {
      loadDashboardData();
    }
  }, [client]);

  const handleRegenerateApiKey = async () => {
    if (!client?.id) {
      alert('Client ID is not available. Cannot regenerate API key.');
      return;
    }
    
    if (confirm('Are you sure you want to regenerate the API key? This will invalidate the current key.')) {
      try {
        const result = await nyxApi.regenerateClientApiKey(client.id);
        alert(`New API Key: ${result.apiKey}\n\nPlease save this key securely. It will not be shown again.`);
      } catch (error) {
        console.error('Failed to regenerate API key:', error);
        alert('Failed to regenerate API key. Please try again.');
      }
    }
  };

  // Early return if no client data
  if (!client) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-neutral-900 mb-2">No Client Data Available</h2>
          <p className="text-neutral-600">Unable to load enterprise dashboard without client information.</p>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    if (confirm('Are you sure you want to logout?')) {
      // Clear all authentication data
      localStorage.removeItem('access_token');
      localStorage.removeItem('admin_client');
      localStorage.removeItem('nyx_token');
      
      // Call API logout if available
      nyxApi.logout();
      
      // Redirect to login page
      router.push('/enterprise/login');
    }
  };

  const getAuthMethodBadge = (method: string, enabled: boolean) => {
    if (!enabled) return null;
    
    const config = {
      email: { label: 'Email + OTP', variant: 'primary' as const },
      google: { label: 'Google OAuth', variant: 'success' as const },
      webauthn: { label: 'WebAuthn', variant: 'warning' as const },
      totp: { label: 'TOTP', variant: 'neutral' as const },
    };
    
    const { label, variant } = config[method as keyof typeof config] || { label: method, variant: 'neutral' as const };
    
    return <Badge variant={variant} size="sm">{label}</Badge>;
  };

  return (
    <div className="min-h-screen bg-neutral-50">
      {/* Header */}
      <header className="page-header">
        <div className="page-container">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-4">
              <div className="p-2 bg-primary-100 rounded-lg">
                <Shield className="h-6 w-6 text-primary-700" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-neutral-900">{client?.company_name || client?.domain || 'Company'}</h1>
                <p className="text-sm text-neutral-500">Enterprise Console</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm font-medium text-neutral-900">
                  {currentUser?.firstName || 'Admin'} {currentUser?.lastName || 'User'}
                </p>
                <p className="text-xs text-neutral-500 capitalize">{currentUser?.role || 'admin'}</p>
              </div>
              
              <Button 
                variant="outline" 
                size="sm"
                onClick={handleLogout}
                className="flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="page-container py-8">
        {/* Tab Navigation */}
        <div className="mb-8">
          <div className="border-b border-neutral-200">
            <nav className="flex space-x-8">
              {[
                { id: 'overview', label: 'Overview', icon: BarChart3 },
                { id: 'users', label: 'Users', icon: Users },
                { id: 'security', label: 'Security', icon: Shield },
                { id: 'settings', label: 'Settings', icon: Settings },
              ].map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-neutral-500 hover:text-neutral-700 hover:border-neutral-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-primary-100 rounded-lg">
                    <Users className="h-6 w-6 text-primary-700" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-500">Total Users</p>
                    <p className="text-2xl font-semibold text-neutral-900">
                      {analytics?.totalUsers || users.length}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-success-100 rounded-lg">
                    <Activity className="h-6 w-6 text-success-700" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-500">Active Users</p>
                    <p className="text-2xl font-semibold text-neutral-900">
                      {analytics?.activeUsers || users.filter(u => u.isActive).length}
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-warning-100 rounded-lg">
                    <Shield className="h-6 w-6 text-warning-700" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-500">MFA Enabled</p>
                    <p className="text-2xl font-semibold text-neutral-900">
                      {Math.round((analytics?.mfaAdoption || 0) * 100)}%
                    </p>
                  </div>
                </div>
              </Card>

              <Card className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-accent-100 rounded-lg">
                    <BarChart3 className="h-6 w-6 text-accent-700" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-neutral-500">Total Logins</p>
                    <p className="text-2xl font-semibold text-neutral-900">
                      {analytics?.totalLogins || '0'}
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            {/* Company Info & Auth Methods */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <div className="card-header">
                  <h3 className="font-semibold text-neutral-900">Company Information</h3>
                </div>
                <div className="card-body space-y-4">
                  <div>
                    <label className="text-sm font-medium text-neutral-500">Company Name</label>
                    <p className="text-neutral-900">{client?.company_name || client?.domain || 'Company'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-500">Domain</label>
                    <p className="text-neutral-900">{client?.domain || 'No domain configured'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-500">Contact Email</label>
                    <p className="text-neutral-900">{client?.client_email || 'No email configured'}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-neutral-500">Status</label>
                    <div className="flex items-center gap-2">
                      {true ? (
                        <>
                          <CheckCircle className="w-4 h-4 text-success-500" />
                          <span className="text-success-600">Active</span>
                        </>
                      ) : (
                        <>
                          <AlertTriangle className="w-4 h-4 text-warning-500" />
                          <span className="text-warning-600">Inactive</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </Card>

              <Card>
                <div className="card-header">
                  <h3 className="font-semibold text-neutral-900">Authentication Methods</h3>
                </div>
                <div className="card-body space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {getAuthMethodBadge('email', true)}
                    {getAuthMethodBadge('google', (client as any)?.google_enabled || (client as any)?.google || false)}
                    {getAuthMethodBadge('webauthn', (client as any)?.webauthn_enabled || false)}
                    {getAuthMethodBadge('totp', (client as any)?.totp_enabled || false)}
                  </div>
                  
                  <div className="pt-4 border-t border-neutral-200">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-neutral-600">Multi-Factor Authentication</span>
                      <Badge variant={'warning'} size="sm">
                        {'Optional'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-sm text-neutral-600">Session Timeout</span>
                      <span className="text-sm text-neutral-900">30 minutes</span>
                    </div>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-neutral-900">User Management</h2>
              {(currentUser?.role === 'admin' || !currentUser) && (
                <Button>
                  <UserPlus className="w-4 h-4 mr-2" />
                  Add User
                </Button>
              )}
            </div>

            <Card>
              <div className="overflow-x-auto">
                <table className="table">
                  <thead className="table-header">
                    <tr>
                      <th className="table-header-cell">User</th>
                      <th className="table-header-cell">Email</th>
                      <th className="table-header-cell">Role</th>
                      <th className="table-header-cell">MFA</th>
                      <th className="table-header-cell">Status</th>
                      <th className="table-header-cell">Last Login</th>
                      <th className="table-header-cell">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => (
                      <tr key={user.id} className="table-row">
                        <td className="table-cell">
                          <div>
                            <div className="font-medium text-neutral-900">
                              {user.firstName} {user.lastName}
                            </div>
                            <div className="text-sm text-neutral-500">ID: {user.id.slice(0, 8)}</div>
                          </div>
                        </td>
                        <td className="table-cell">{user.email}</td>
                        <td className="table-cell">
                          <Badge variant={user.role === 'admin' ? 'primary' : 'neutral'} size="sm">
                            {user.role}
                          </Badge>
                        </td>
                        <td className="table-cell">
                          <Badge variant={user.mfaEnabled ? 'success' : 'warning'} size="sm">
                            {user.mfaEnabled ? 'Enabled' : 'Disabled'}
                          </Badge>
                        </td>
                        <td className="table-cell">
                          <Badge variant={user.isActive ? 'success' : 'danger'} size="sm">
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="table-cell">
                          {user.lastLogin ? (
                            <div className="text-sm">
                              {new Date(user.lastLogin).toLocaleDateString()}
                            </div>
                          ) : (
                            <span className="text-neutral-400">Never</span>
                          )}
                        </td>
                        <td className="table-cell">
                          {(currentUser?.role === 'admin' || !currentUser) && (
                            <div className="flex gap-2">
                              <Button variant="outline" size="sm">
                                Edit
                              </Button>
                              <Button 
                                variant="outline" 
                                size="sm"
                                className="text-danger-600 hover:text-danger-700"
                              >
                                {user.isActive ? 'Deactivate' : 'Activate'}
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )}

        {/* Security Tab */}
        {activeTab === 'security' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-neutral-900">Security & API Management</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <Card>
                <div className="card-header">
                  <h3 className="font-semibold text-neutral-900">API Key Management</h3>
                </div>
                <div className="card-body space-y-4">
                  <div>
                    <label className="text-sm font-medium text-neutral-500">Current API Key</label>
                    <div className="flex items-center gap-2 mt-1">
                      <code className="text-sm bg-neutral-100 px-3 py-2 rounded flex-1 font-mono">
                        {(client as any)?.api_key?.slice(0, 8) || client?.apiKey?.slice(0, 8) || 'xxxxxxxx'}...{(client as any)?.api_key?.slice(-8) || client?.apiKey?.slice(-8) || 'xxxxxxxx'}
                      </code>
                      <Button variant="outline" size="sm">
                        <Key className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  {(currentUser?.role === 'admin' || !currentUser) && (
                    <Button 
                      variant="outline" 
                      onClick={handleRegenerateApiKey}
                      className="w-full"
                    >
                      Regenerate API Key
                    </Button>
                  )}
                </div>
              </Card>

              <Card>
                <div className="card-header">
                  <h3 className="font-semibold text-neutral-900">Security Policies</h3>
                </div>
                <div className="card-body space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Require MFA</span>
                    <Badge variant={'warning'} size="sm">
                      {'Disabled'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Session Timeout</span>
                    <span className="text-sm text-neutral-900">30 min</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Password Min Length</span>
                    <span className="text-sm text-neutral-900">8 chars</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600">Special Characters</span>
                    <Badge variant={'neutral'} size="sm">
                      {'Optional'}
                    </Badge>
                  </div>
                </div>
              </Card>
            </div>

            <Card>
              <div className="card-header">
                <div className="flex justify-between items-center">
                  <h3 className="font-semibold text-neutral-900">Recent Security Events</h3>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Logs
                  </Button>
                </div>
              </div>
              <div className="card-body">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                    <Clock className="w-4 h-4 text-neutral-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-neutral-900">User login attempt</div>
                      <div className="text-xs text-neutral-500">john@company.com • 2 hours ago</div>
                    </div>
                    <Badge variant="success" size="sm">Success</Badge>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 bg-neutral-50 rounded-lg">
                    <Clock className="w-4 h-4 text-neutral-500" />
                    <div className="flex-1">
                      <div className="text-sm font-medium text-neutral-900">MFA setup completed</div>
                      <div className="text-xs text-neutral-500">jane@company.com • 1 day ago</div>
                    </div>
                    <Badge variant="success" size="sm">Success</Badge>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold text-neutral-900">Company Settings</h2>
            
            <Card>
              <div className="card-header">
                <h3 className="font-semibold text-neutral-900">Coming Soon</h3>
              </div>
              <div className="card-body">
                <p className="text-neutral-600">
                  Company settings and configuration options will be available in the next release.
                </p>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
};