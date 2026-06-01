'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Loader2, Webhook } from 'lucide-react';
import { CreateWebhookRequest, WebhookEvent } from '@/lib/api/webhooks';
import { WebhookEventSelector } from './WebhookEventSelector';

interface CreateWebhookDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateWebhookRequest) => Promise<void>;
  loading?: boolean;
}

export function CreateWebhookDialog({ open, onOpenChange, onSubmit, loading }: CreateWebhookDialogProps) {
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [events, setEvents] = useState<WebhookEvent[]>([WebhookEvent.API_KEY_CREATED]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!url || events.length === 0) {
      alert('Please provide a URL and select at least one event');
      return;
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      alert('Please provide a valid URL (must include https://)');
      return;
    }

    await onSubmit({
      url,
      description: description || undefined,
      events,
    });

    // Reset form
    setUrl('');
    setDescription('');
    setEvents([WebhookEvent.API_KEY_CREATED]);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader className="space-y-1">
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
              <Webhook className="w-4 h-4 text-purple-600" />
            </div>
            Create Webhook
          </DialogTitle>
          <DialogDescription>
            Configure a webhook endpoint to receive real-time notifications about events in your account.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-3">
          {/* URL */}
          <div className="space-y-2">
            <Label htmlFor="webhook-url" className="text-sm font-semibold text-gray-900">
              Webhook URL <span className="text-red-500">*</span>
            </Label>
            <Input
              id="webhook-url"
              type="url"
              placeholder="https://your-domain.com/webhooks/urisocial"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={loading}
              className="text-sm"
              required
            />
            <p className="text-xs text-gray-600">
              Must be a valid HTTPS URL that can receive POST requests
            </p>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="webhook-description" className="text-sm font-semibold text-gray-900">
              Description
            </Label>
            <Textarea
              id="webhook-description"
              placeholder="E.g., Production webhook for Slack notifications"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
              className="text-sm resize-none"
              rows={2}
            />
          </div>

          {/* Event Selector */}
          <WebhookEventSelector selectedEvents={events} onChange={setEvents} disabled={loading} />
        </form>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={loading || !url || events.length === 0}
            style={{ backgroundColor: '#CD1B78' }}
            className="text-white"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Creating...
              </>
            ) : (
              'Create Webhook'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
