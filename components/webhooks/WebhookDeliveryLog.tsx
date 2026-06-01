'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Loader2, CheckCircle2, XCircle, Clock, RefreshCw } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { getWebhookDeliveries, WebhookDelivery } from '@/lib/api/webhooks';

interface WebhookDeliveryLogProps {
  webhookId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WebhookDeliveryLog({ webhookId, open, onOpenChange }: WebhookDeliveryLogProps) {
  const [deliveries, setDeliveries] = useState<WebhookDelivery[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (open && webhookId) {
      loadDeliveries();
    }
  }, [open, webhookId]);

  const loadDeliveries = async () => {
    if (!webhookId) return;

    try {
      setLoading(true);
      const data = await getWebhookDeliveries(webhookId);
      setDeliveries(data);
    } catch (error) {
      console.error('Failed to load deliveries:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle2 className="w-4 h-4 text-green-600" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'pending':
        return <Clock className="w-4 h-4 text-yellow-600" />;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'success':
        return (
          <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
            Success
          </Badge>
        );
      case 'failed':
        return (
          <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
            Failed
          </Badge>
        );
      case 'pending':
        return (
          <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
            Pending
          </Badge>
        );
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader className="space-y-1">
          <div className="flex items-center justify-between">
            <DialogTitle>Webhook Delivery History</DialogTitle>
            <Button variant="outline" size="sm" onClick={loadDeliveries} disabled={loading}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </DialogHeader>

        <div className="space-y-3 py-3">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
            </div>
          ) : deliveries.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="text-sm">No deliveries yet</p>
            </div>
          ) : (
            deliveries.map((delivery) => {
              const status = delivery.success ? 'success' : 'failed';
              return (
              <Card key={delivery.id} className="p-4">
                <div className="space-y-3">
                  {/* Header */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(status)}
                      <div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-[10px] font-mono">
                            {delivery.event}
                          </Badge>
                          {getStatusBadge(status)}
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          {formatDistanceToNow(new Date(delivery.created_at), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                    {delivery.status_code && (
                      <Badge variant="outline" className="font-mono text-xs">
                        HTTP {delivery.status_code}
                      </Badge>
                    )}
                  </div>

                  {/* Error message */}
                  {delivery.error_message && (
                    <div className="bg-red-50 rounded-lg p-3 border border-red-200">
                      <p className="text-[10px] font-semibold text-red-700 mb-1">Error</p>
                      <p className="text-xs text-red-600">{delivery.error_message}</p>
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="flex items-center gap-4 text-[10px] text-gray-500">
                    {delivery.attempt && (
                      <span>Attempt {delivery.attempt}/{delivery.max_attempts || 3}</span>
                    )}
                  </div>
                </div>
              </Card>
              );
            })
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
