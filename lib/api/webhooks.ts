/**
 * API client for Webhooks management
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://sdk-gateway.urisocial.com';

// Webhook Events
export enum WebhookEvent {
  // API Key events
  API_KEY_CREATED = "api_key.created",
  API_KEY_ROTATED = "api_key.rotated",
  API_KEY_REVOKED = "api_key.revoked",
  API_KEY_EXPIRED = "api_key.expired",
  API_KEY_EXPIRING_SOON = "api_key.expiring_soon",

  // Usage events
  RATE_LIMIT_EXCEEDED = "rate_limit.exceeded",
  QUOTA_WARNING = "quota.warning",
  QUOTA_EXCEEDED = "quota.exceeded",

  // Billing events
  PAYMENT_SUCCEEDED = "payment.succeeded",
  PAYMENT_FAILED = "payment.failed",
  SUBSCRIPTION_UPDATED = "subscription.updated",
  SUBSCRIPTION_CANCELLED = "subscription.cancelled",

  // Security events
  SUSPICIOUS_ACTIVITY = "security.suspicious_activity",
  IP_BLOCKED = "security.ip_blocked",
}

export interface Webhook {
  id: string;
  url: string;
  description?: string;
  events: WebhookEvent[];
  is_active: boolean;
  created_at: string;
  last_triggered_at?: string;

  // Health stats
  consecutive_failures: number;
  last_failure_at?: string;
  last_success_at?: string;
  success_count?: number;
  failure_count?: number;
}

export interface CreateWebhookRequest {
  url: string;
  description?: string;
  events: WebhookEvent[];
  secret?: string;
}

export interface UpdateWebhookRequest {
  url?: string;
  description?: string;
  events?: WebhookEvent[];
  is_active?: boolean;
}

export interface WebhookDelivery {
  id: string;
  event: WebhookEvent;
  url: string;
  status_code?: number;
  success: boolean;
  error_message?: string;
  created_at: string;
  delivered_at?: string;
  attempt: number;
  max_attempts: number;
}

export interface WebhookStats {
  total_deliveries: number;
  successful: number;
  failed: number;
  success_rate: number;
  recent_deliveries: any[];
}

/**
 * Fetch all webhooks
 */
export async function getWebhooks(): Promise<Webhook[]> {
  const response = await fetch(`${API_URL}/api/v1/webhooks`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch webhooks');
  }

  return response.json();
}

/**
 * Create a new webhook
 */
export async function createWebhook(data: CreateWebhookRequest): Promise<Webhook> {
  const response = await fetch(`${API_URL}/api/v1/webhooks`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to create webhook');
  }

  return response.json();
}

/**
 * Update a webhook
 */
export async function updateWebhook(webhookId: string, data: UpdateWebhookRequest): Promise<Webhook> {
  const response = await fetch(`${API_URL}/api/v1/webhooks/${webhookId}`, {
    method: 'PATCH',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to update webhook');
  }

  return response.json();
}

/**
 * Delete a webhook
 */
export async function deleteWebhook(webhookId: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/v1/webhooks/${webhookId}`, {
    method: 'DELETE',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to delete webhook');
  }
}

/**
 * Get webhook deliveries
 */
export async function getWebhookDeliveries(webhookId: string, limit: number = 50): Promise<WebhookDelivery[]> {
  const response = await fetch(`${API_URL}/api/v1/webhooks/${webhookId}/deliveries?limit=${limit}`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch webhook deliveries');
  }

  return response.json();
}

/**
 * Get webhook statistics
 */
export async function getWebhookStats(webhookId: string): Promise<WebhookStats> {
  const response = await fetch(`${API_URL}/api/v1/webhooks/${webhookId}/stats`, {
    method: 'GET',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to fetch webhook stats');
  }

  return response.json();
}

/**
 * Test a webhook
 */
export async function testWebhook(webhookId: string): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`${API_URL}/api/v1/webhooks/${webhookId}/test`, {
    method: 'POST',
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || 'Failed to test webhook');
  }

  return response.json();
}
