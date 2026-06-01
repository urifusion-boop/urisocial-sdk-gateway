'use client';

import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Webhook, Play, Trash2, Activity, Calendar, Globe, CheckCircle2, XCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { Webhook as WebhookType } from '@/lib/api/webhooks';

interface WebhookCardProps {
  webhook: WebhookType;
  onDelete: (webhookId: string, url: string) => void;
  onTest: (webhookId: string) => void;
  onViewDeliveries: (webhookId: string) => void;
}

export function WebhookCard({ webhook, onDelete, onTest, onViewDeliveries }: WebhookCardProps) {
  return (
    <Card className="p-4 hover:shadow-sm transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-3">
          {/* Header with URL and status */}
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Webhook className="w-4 h-4 text-gray-600" />
              <code className="text-sm font-mono text-gray-900 break-all">{webhook.url}</code>
            </div>
            {webhook.is_active ? (
              <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                <CheckCircle2 className="w-2.5 h-2.5 mr-1" />
                Active
              </Badge>
            ) : (
              <Badge variant="outline" className="bg-gray-50 text-gray-600 border-gray-200">
                <XCircle className="w-2.5 h-2.5 mr-1" />
                Inactive
              </Badge>
            )}
          </div>

          {/* Description */}
          {webhook.description && (
            <p className="text-xs text-gray-600">{webhook.description}</p>
          )}

          {/* Events subscribed */}
          <div className="flex flex-wrap gap-1.5">
            {webhook.events.map((event) => (
              <Badge key={event} variant="secondary" className="text-[10px] font-mono bg-purple-50 text-purple-700 border-purple-200">
                {event}
              </Badge>
            ))}
          </div>

          {/* Metadata */}
          <div className="flex flex-wrap items-center gap-4 text-[10px] text-gray-500">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              Created {formatDistanceToNow(new Date(webhook.created_at), { addSuffix: true })}
            </div>
            {webhook.last_triggered_at && (
              <div className="flex items-center gap-1">
                <Activity className="w-3 h-3" />
                Last triggered {formatDistanceToNow(new Date(webhook.last_triggered_at), { addSuffix: true })}
              </div>
            )}
            <div className="flex items-center gap-1">
              <Globe className="w-3 h-3" />
              {webhook.success_count || 0} successful / {webhook.failure_count || 0} failed
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDeliveries(webhook.id)}
            className="h-7 px-2 text-xs"
          >
            <Activity className="w-3 h-3 mr-1" />
            Deliveries
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onTest(webhook.id)}
            className="h-7 px-2 text-xs"
          >
            <Play className="w-3 h-3 mr-1" />
            Test
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onDelete(webhook.id, webhook.url)}
            className="h-7 px-2 text-xs text-red-600 hover:bg-red-50"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </Card>
  );
}
