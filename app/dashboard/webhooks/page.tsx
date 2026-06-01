'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { AlertTriangle, Plus, RefreshCw, Loader2, Webhook as WebhookIcon } from 'lucide-react';
import {
  getWebhooks,
  createWebhook,
  deleteWebhook,
  testWebhook,
  getWebhookDeliveries,
  Webhook,
  CreateWebhookRequest
} from '@/lib/api/webhooks';
import { CreateWebhookDialog, WebhookCard, WebhookDeliveryLog } from '@/components/webhooks';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { ErrorDialog } from '@/components/ui/error-dialog';
import { SuccessDialog } from '@/components/ui/success-dialog';

export default function WebhooksPage() {
  const [webhooks, setWebhooks] = useState<Webhook[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  // Delivery log dialog
  const [showDeliveriesDialog, setShowDeliveriesDialog] = useState(false);
  const [selectedWebhookId, setSelectedWebhookId] = useState<string | null>(null);

  // Confirmation & error dialogs
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{ id: string; url: string } | null>(null);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    loadWebhooks();
  }, []);

  const loadWebhooks = async () => {
    try {
      setLoading(true);
      const hooks = await getWebhooks();
      setWebhooks(hooks);
    } catch (error) {
      console.error('Failed to load webhooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateWebhook = async (data: CreateWebhookRequest) => {
    try {
      setCreating(true);
      await createWebhook(data);
      setShowCreateDialog(false);
      setSuccessMessage('Webhook created successfully!');
      setShowSuccess(true);
      await loadWebhooks();
    } catch (error: any) {
      console.error('Failed to create webhook:', error);
      setErrorMessage(error.message || 'Failed to create webhook');
      setShowError(true);
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteWebhook = (webhookId: string, url: string) => {
    setPendingDelete({ id: webhookId, url });
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;

    try {
      await deleteWebhook(pendingDelete.id);
      setSuccessMessage('Webhook deleted successfully!');
      setShowSuccess(true);
      await loadWebhooks();
      setShowDeleteConfirm(false);
      setPendingDelete(null);
    } catch (error: any) {
      console.error('Failed to delete webhook:', error);
      setErrorMessage(error.message || 'Failed to delete webhook');
      setShowError(true);
      setShowDeleteConfirm(false);
    }
  };

  const handleTestWebhook = async (webhookId: string) => {
    try {
      await testWebhook(webhookId);
      setSuccessMessage('Test webhook sent successfully! Check your endpoint.');
      setShowSuccess(true);
    } catch (error: any) {
      console.error('Failed to test webhook:', error);
      setErrorMessage(error.message || 'Failed to test webhook');
      setShowError(true);
    }
  };

  const handleViewDeliveries = (webhookId: string) => {
    setSelectedWebhookId(webhookId);
    setShowDeliveriesDialog(true);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Webhooks</h1>
            <p className="text-sm text-gray-600">
              Configure webhooks to receive real-time notifications about events in your account.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadWebhooks} disabled={loading}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button size="sm" style={{ backgroundColor: '#CD1B78' }} className="text-white" onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Create Webhook
            </Button>
          </div>
        </div>

        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800 text-sm">
            <strong>Webhook Security:</strong> All webhook payloads are signed with HMAC SHA256. Verify the X-Webhook-Signature header.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-3 gap-3">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Total Webhooks</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-gray-900">{webhooks.length}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Active</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-green-600">{webhooks.filter((w) => w.is_active).length}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Inactive</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-gray-400">{webhooks.filter((w) => !w.is_active).length}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white border border-gray-200">
          <CardHeader className="p-4">
            <CardTitle>Your Webhooks</CardTitle>
            <CardDescription>Manage webhook endpoints and event subscriptions</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : webhooks.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <WebhookIcon className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No webhooks configured yet. Create your first webhook to get started.</p>
              </div>
            ) : (
              webhooks.map((webhook) => (
                <WebhookCard
                  key={webhook.id}
                  webhook={webhook}
                  onDelete={handleDeleteWebhook}
                  onTest={handleTestWebhook}
                  onViewDeliveries={handleViewDeliveries}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <CreateWebhookDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
        onSubmit={handleCreateWebhook}
        loading={creating}
      />

      <WebhookDeliveryLog
        webhookId={selectedWebhookId}
        open={showDeliveriesDialog}
        onOpenChange={setShowDeliveriesDialog}
      />

      <ConfirmationDialog
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
        title="Delete Webhook"
        description={`Are you sure you want to delete webhook "${pendingDelete?.url}"? This action cannot be undone and you will no longer receive events.`}
        confirmText="Delete Webhook"
        cancelText="Cancel"
        onConfirm={confirmDelete}
        variant="destructive"
      />

      <ErrorDialog
        open={showError}
        onOpenChange={setShowError}
        title="Operation Failed"
        message={errorMessage}
      />

      <SuccessDialog
        open={showSuccess}
        onOpenChange={setShowSuccess}
        message={successMessage}
      />
    </>
  );
}
