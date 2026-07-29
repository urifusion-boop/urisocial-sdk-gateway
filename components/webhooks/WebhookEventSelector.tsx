'use client';

import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { WebhookEvent } from '@/lib/api/webhooks';
import { Zap, Key, RefreshCw, XCircle, Calendar, CreditCard, ShieldAlert } from 'lucide-react';

interface WebhookEventSelectorProps {
  selectedEvents: WebhookEvent[];
  onChange: (events: WebhookEvent[]) => void;
  disabled?: boolean;
}

const EVENT_CATEGORIES = {
  'API Key Events': [
    {
      value: WebhookEvent.API_KEY_CREATED,
      label: 'API Key Created',
      description: 'Triggered when a new API key is created',
      icon: Key,
    },
    {
      value: WebhookEvent.API_KEY_ROTATED,
      label: 'API Key Rotated',
      description: 'Triggered when an API key is rotated',
      icon: RefreshCw,
    },
    {
      value: WebhookEvent.API_KEY_REVOKED,
      label: 'API Key Revoked',
      description: 'Triggered when an API key is revoked',
      icon: XCircle,
    },
    {
      value: WebhookEvent.API_KEY_EXPIRING_SOON,
      label: 'API Key Expiring Soon',
      description: 'Triggered 7 days before key expiration',
      icon: Calendar,
    },
    {
      value: WebhookEvent.API_KEY_EXPIRED,
      label: 'API Key Expired',
      description: 'Triggered when an API key expires',
      icon: XCircle,
    },
  ],
  'Usage Events': [
    {
      value: WebhookEvent.RATE_LIMIT_EXCEEDED,
      label: 'Rate Limit Exceeded',
      description: 'Triggered when rate limit is exceeded',
      icon: Zap,
    },
    {
      value: WebhookEvent.QUOTA_WARNING,
      label: 'Quota Warning',
      description: 'Triggered at 80% of your monthly credit quota',
      icon: Zap,
    },
    {
      value: WebhookEvent.QUOTA_EXCEEDED,
      label: 'Quota Exceeded',
      description: 'Triggered when your monthly credit quota is exceeded',
      icon: Zap,
    },
  ],
  'Billing Events': [
    {
      value: WebhookEvent.PAYMENT_SUCCEEDED,
      label: 'Payment Succeeded',
      description: 'Triggered when a subscription payment completes successfully',
      icon: CreditCard,
    },
    {
      value: WebhookEvent.PAYMENT_FAILED,
      label: 'Payment Failed',
      description: 'Triggered when a subscription payment fails',
      icon: CreditCard,
    },
    {
      value: WebhookEvent.SUBSCRIPTION_UPDATED,
      label: 'Subscription Updated',
      description: 'Triggered when your subscription plan changes',
      icon: RefreshCw,
    },
    {
      value: WebhookEvent.SUBSCRIPTION_CANCELLED,
      label: 'Subscription Cancelled',
      description: 'Triggered when your subscription is cancelled',
      icon: XCircle,
    },
  ],
  'Security Events': [
    {
      value: WebhookEvent.SUSPICIOUS_ACTIVITY,
      label: 'Suspicious Activity',
      description: 'Triggered when suspicious account activity is detected',
      icon: ShieldAlert,
    },
    {
      value: WebhookEvent.IP_BLOCKED,
      label: 'IP Blocked',
      description: 'Triggered when a request from a non-whitelisted IP is blocked',
      icon: ShieldAlert,
    },
  ],
};

export function WebhookEventSelector({ selectedEvents, onChange, disabled }: WebhookEventSelectorProps) {
  const handleToggle = (event: WebhookEvent) => {
    if (selectedEvents.includes(event)) {
      onChange(selectedEvents.filter((e) => e !== event));
    } else {
      onChange([...selectedEvents, event]);
    }
  };

  const handleSelectAll = (category: string) => {
    const categoryEvents = EVENT_CATEGORIES[category as keyof typeof EVENT_CATEGORIES].map((e) => e.value);
    const allSelected = categoryEvents.every((e) => selectedEvents.includes(e));

    if (allSelected) {
      // Deselect all in category
      onChange(selectedEvents.filter((e) => !categoryEvents.includes(e)));
    } else {
      // Select all in category
      const newEvents = [...selectedEvents];
      categoryEvents.forEach((e) => {
        if (!newEvents.includes(e)) {
          newEvents.push(e);
        }
      });
      onChange(newEvents);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <Label className="text-sm font-semibold text-gray-900">Event Subscriptions</Label>
        <p className="text-xs text-gray-600 mt-1">
          Select which events should trigger this webhook
        </p>
      </div>

      <div className="space-y-4">
        {Object.entries(EVENT_CATEGORIES).map(([category, events]) => {
          const allSelected = events.every((e) => selectedEvents.includes(e.value));
          const someSelected = events.some((e) => selectedEvents.includes(e.value));

          return (
            <div key={category} className="space-y-2 p-3 rounded-lg border border-gray-200 bg-gray-50">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-gray-700">{category}</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSelectAll(category)}
                  disabled={disabled}
                  className="h-6 text-xs"
                >
                  {allSelected ? 'Deselect All' : 'Select All'}
                </Button>
              </div>

              <div className="space-y-2">
                {events.map((event) => {
                  const Icon = event.icon;
                  const isChecked = selectedEvents.includes(event.value);

                  return (
                    <div key={event.value} className="flex items-start space-x-3 p-2 rounded hover:bg-white transition-colors">
                      <Checkbox
                        id={event.value}
                        checked={isChecked}
                        onCheckedChange={() => handleToggle(event.value)}
                        disabled={disabled}
                        className="mt-0.5"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="w-3.5 h-3.5 text-gray-600" />
                          <Label htmlFor={event.value} className="text-xs font-medium cursor-pointer">
                            {event.label}
                          </Label>
                        </div>
                        <p className="text-[10px] text-gray-600 mt-0.5">{event.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
