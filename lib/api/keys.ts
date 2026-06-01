/**
 * API client for API Keys management
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';

// API Key Scopes
export enum APIKeyScope {
  // Social Media Management
  SOCIAL_MEDIA_READ = "social_media:read",
  SOCIAL_MEDIA_WRITE = "social_media:write",
  SOCIAL_MEDIA_DELETE = "social_media:delete",

  // Content Generation
  CONTENT_GENERATE = "content:generate",
  CONTENT_ANALYZE = "content:analyze",

  // Analytics
  ANALYTICS_READ = "analytics:read",

  // Campaigns
  CAMPAIGNS_READ = "campaigns:read",
  CAMPAIGNS_WRITE = "campaigns:write",
  CAMPAIGNS_DELETE = "campaigns:delete",

  // Account Management
  ACCOUNT_READ = "account:read",
  ACCOUNT_WRITE = "account:write",

  // Admin (full access)
  ADMIN = "admin:*",
}

export interface APIKey {
  id: string;
  key_prefix: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  last_used_at?: string;
  expires_at?: string;

  // Advanced features
  scopes: APIKeyScope[];
  whitelisted_ips: string[];
  environment?: string;
  rotation_enabled: boolean;
  rotation_days?: number;
  last_rotated_at?: string;
  next_rotation_at?: string;

  // Metadata
  last_ip_address?: string;
  user_agent?: string;
}

export interface CreateAPIKeyRequest {
  name: string;
  description?: string;
  scopes?: APIKeyScope[];
  whitelisted_ips?: string[];
  environment?: string;
  rotation_enabled?: boolean;
  rotation_days?: number;
}

export interface UpdateAPIKeyRequest {
  name?: string;
  description?: string;
  scopes?: APIKeyScope[];
  whitelisted_ips?: string[];
  environment?: string;
  rotation_enabled?: boolean;
  rotation_days?: number;
}

export interface CreateAPIKeyResponse {
  api_key: string; // Full key shown once
  key_id: string;
  key_prefix: string;
  name: string;
  description?: string;
  created_at: string;
  warning: string;
}

export interface APIKeyInfo {
  key_id: string;
  name: string;
  is_active: boolean;

  // Expiry information
  expiry: {
    expires: boolean;
    expires_at?: string;
    days_until_expiry?: number;
    is_expired: boolean;
    status: string;
  };

  // Rotation information
  rotation: {
    enabled: boolean;
    rotation_days?: number;
    last_rotated_at?: string;
    next_rotation_at?: string;
    days_until_rotation?: number;
    is_due: boolean;
  };

  // Scope information
  scopes: {
    assigned: string[];
    effective: string[];
  };

  // IP whitelist
  ip_whitelist: {
    enabled: boolean;
    ips: string[];
  };

  environment?: string;
  last_used_at?: string;
  last_ip_address?: string;
  user_agent?: string;
}

/**
 * Fetch all API keys for the current developer
 */
export async function getAPIKeys(): Promise<APIKey[]> {
  const response = await fetch(`${API_URL}/api/v1/keys`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch API keys');
  }

  return response.json();
}

/**
 * Create a new API key
 */
export async function createAPIKey(data: CreateAPIKeyRequest): Promise<CreateAPIKeyResponse> {
  const response = await fetch(`${API_URL}/api/v1/keys`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create API key');
  }

  return response.json();
}

/**
 * Update API key permissions and IP whitelist
 */
export async function updateAPIKey(keyId: string, data: { scopes: APIKeyScope[]; whitelisted_ips: string[] }): Promise<APIKey> {
  const response = await fetch(`${API_URL}/api/v1/keys/${keyId}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update API key');
  }

  return response.json();
}

/**
 * Revoke (delete) an API key
 */
export async function revokeAPIKey(keyId: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/v1/keys/${keyId}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to revoke API key');
  }
}

/**
 * Rotate an API key (generate new key value)
 */
export async function rotateAPIKey(keyId: string): Promise<CreateAPIKeyResponse> {
  const response = await fetch(`${API_URL}/api/v1/keys/${keyId}/rotate`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to rotate API key');
  }

  return response.json();
}

/**
 * Get detailed information about an API key
 */
export async function getAPIKeyInfo(keyId: string): Promise<APIKeyInfo> {
  const response = await fetch(`${API_URL}/api/v1/keys/${keyId}/info`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch API key info');
  }

  return response.json();
}
