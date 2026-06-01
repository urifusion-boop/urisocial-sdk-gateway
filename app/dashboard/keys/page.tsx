'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { AlertTriangle, Plus, RefreshCw, Loader2, Check, Copy, Key } from 'lucide-react';
import {
  getAPIKeys,
  createAPIKey,
  revokeAPIKey,
  rotateAPIKey,
  updateAPIKey,
  APIKey,
  CreateAPIKeyResponse,
  CreateAPIKeyRequest,
  APIKeyScope
} from '@/lib/api/keys';
import { CreateAPIKeyDialog, APIKeyCard, APIKeyDetailsDialog, ManageAPIKeyDialog } from '@/components/apikeys';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';
import { ErrorDialog } from '@/components/ui/error-dialog';

export default function APIKeysPage() {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showNewKeyDialog, setShowNewKeyDialog] = useState(false);
  const [newKeyData, setNewKeyData] = useState<CreateAPIKeyResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [selectedKey, setSelectedKey] = useState<APIKey | null>(null);

  // Manage dialog
  const [showManageDialog, setShowManageDialog] = useState(false);
  const [managingKey, setManagingKey] = useState<APIKey | null>(null);
  const [updating, setUpdating] = useState(false);

  // Confirmation dialogs
  const [showRevokeConfirm, setShowRevokeConfirm] = useState(false);
  const [showRotateConfirm, setShowRotateConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState<{ keyId: string; keyName?: string } | null>(null);

  // Error dialog
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    loadAPIKeys();
  }, []);

  const loadAPIKeys = async () => {
    try {
      setLoading(true);
      const keys = await getAPIKeys();
      setApiKeys(keys);
    } catch (error) {
      console.error('Failed to load API keys:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async (data: CreateAPIKeyRequest) => {
    try {
      setCreating(true);
      const result = await createAPIKey(data);
      setNewKeyData(result);
      setShowCreateDialog(false);
      setShowNewKeyDialog(true);
      await loadAPIKeys();
    } catch (error: any) {
      console.error('Failed to create API key:', error);
      setErrorMessage(error.message || 'Failed to create API key');
      setShowError(true);
    } finally {
      setCreating(false);
    }
  };

  const handleRevokeKey = (keyId: string, keyName: string) => {
    setPendingAction({ keyId, keyName });
    setShowRevokeConfirm(true);
  };

  const confirmRevoke = async () => {
    if (!pendingAction) return;

    try {
      await revokeAPIKey(pendingAction.keyId);
      await loadAPIKeys();
      setShowRevokeConfirm(false);
      setPendingAction(null);
    } catch (error: any) {
      console.error('Failed to revoke API key:', error);
      setErrorMessage(error.message || 'Failed to revoke API key');
      setShowError(true);
      setShowRevokeConfirm(false);
    }
  };

  const handleRotateKey = (keyId: string) => {
    setPendingAction({ keyId });
    setShowRotateConfirm(true);
  };

  const confirmRotate = async () => {
    if (!pendingAction) return;

    try {
      const result = await rotateAPIKey(pendingAction.keyId);
      setNewKeyData(result);
      setShowNewKeyDialog(true);
      await loadAPIKeys();
      setShowRotateConfirm(false);
      setPendingAction(null);
    } catch (error: any) {
      console.error('Failed to rotate API key:', error);
      setErrorMessage(error.message || 'Failed to rotate API key');
      setShowError(true);
      setShowRotateConfirm(false);
    }
  };

  const handleManageKey = (keyId: string) => {
    const key = apiKeys.find((k) => k.id === keyId);
    if (key) {
      setManagingKey(key);
      setShowManageDialog(true);
    }
  };

  const handleUpdateKey = async (keyId: string, data: { scopes: APIKeyScope[]; whitelisted_ips: string[] }) => {
    try {
      setUpdating(true);
      await updateAPIKey(keyId, data);
      setShowManageDialog(false);
      await loadAPIKeys();
    } catch (error: any) {
      console.error('Failed to update API key:', error);
      setErrorMessage(error.message || 'Failed to update API key');
      setShowError(true);
    } finally {
      setUpdating(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">API Keys</h1>
            <p className="text-sm text-gray-600">
              Manage your API keys for authenticating with the URI Social SDK.
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={loadAPIKeys} disabled={loading}>
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button size="sm" style={{ backgroundColor: '#CD1B78' }} className="text-white" onClick={() => setShowCreateDialog(true)}>
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Create Key
            </Button>
          </div>
        </div>

        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertDescription className="text-orange-800 text-sm">
            <strong>Keep your keys secure:</strong> Never share API keys publicly or commit them to version control.
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-3 gap-3">
          <Card className="bg-white border border-gray-200">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Total Keys</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-gray-900">{apiKeys.length}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Active</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-green-600">{apiKeys.filter((k) => k.is_active).length}</div>
            </CardContent>
          </Card>
          <Card className="bg-white border border-gray-200">
            <CardHeader className="p-4 pb-2">
              <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Inactive</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-0">
              <div className="text-2xl font-bold text-gray-400">{apiKeys.filter((k) => !k.is_active).length}</div>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-white border border-gray-200">
          <CardHeader className="p-4">
            <CardTitle>Your API Keys</CardTitle>
            <CardDescription>Manage permissions, rotation, and security settings for each key</CardDescription>
          </CardHeader>
          <CardContent className="p-4 pt-0 space-y-3">
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
              </div>
            ) : apiKeys.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <Key className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p className="text-sm">No API keys yet. Create your first key to get started.</p>
              </div>
            ) : (
              apiKeys.map((apiKey) => (
                <APIKeyCard
                  key={apiKey.id}
                  apiKey={apiKey}
                  onCopy={copyToClipboard}
                  onRevoke={handleRevokeKey}
                  onRotate={handleRotateKey}
                  onManage={handleManageKey}
                  onViewDetails={(id) => {
                    const key = apiKeys.find((k) => k.id === id);
                    if (key) {
                      setSelectedKey(key);
                      setShowDetailsDialog(true);
                    }
                  }}
                />
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <CreateAPIKeyDialog open={showCreateDialog} onOpenChange={setShowCreateDialog} onSubmit={handleCreateKey} loading={creating} />
      <APIKeyDetailsDialog apiKey={selectedKey} open={showDetailsDialog} onOpenChange={setShowDetailsDialog} />
      <ManageAPIKeyDialog apiKey={managingKey} open={showManageDialog} onOpenChange={setShowManageDialog} onSubmit={handleUpdateKey} loading={updating} />

      <Dialog open={showNewKeyDialog} onOpenChange={setShowNewKeyDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader className="space-y-1">
            <DialogTitle className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                <Check className="w-4 h-4 text-green-600" />
              </div>
              API Key Created Successfully
            </DialogTitle>
            <DialogDescription>{newKeyData?.warning}</DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-3">
            <Alert className="border-red-200 bg-red-50 py-2">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 text-xs">
                <strong>Important:</strong> Copy this key now. You won't be able to see it again!
              </AlertDescription>
            </Alert>

            <div>
              <div className="text-xs font-semibold text-gray-700 mb-2">Your API Key</div>
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-4 border border-gray-200">
                <div className="flex items-center justify-between gap-3">
                  <code className="text-sm font-mono flex-1 overflow-x-auto break-all text-gray-900">{newKeyData?.api_key}</code>
                  <Button variant="outline" size="sm" onClick={() => newKeyData && copyToClipboard(newKeyData.api_key)} className="flex-shrink-0 bg-white hover:bg-gray-50 h-8 px-3">
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-green-600 mr-1.5" />
                        <span className="text-xs font-medium">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-1.5" style={{ color: '#CD1B78' }} />
                        <span className="text-xs font-medium">Copy</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button onClick={() => { setShowNewKeyDialog(false); setNewKeyData(null); setCopied(false); }} style={{ backgroundColor: '#CD1B78' }} className="text-white">
              I've Saved My Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmationDialog
        open={showRevokeConfirm}
        onOpenChange={setShowRevokeConfirm}
        title="Revoke API Key"
        description={`Are you sure you want to revoke "${pendingAction?.keyName}"? This action cannot be undone and the key will stop working immediately.`}
        confirmText="Revoke Key"
        cancelText="Cancel"
        onConfirm={confirmRevoke}
        variant="destructive"
      />

      <ConfirmationDialog
        open={showRotateConfirm}
        onOpenChange={setShowRotateConfirm}
        title="Rotate API Key"
        description="Are you sure you want to rotate this key? The old key will stop working immediately and a new key will be generated."
        confirmText="Rotate Key"
        cancelText="Cancel"
        onConfirm={confirmRotate}
        variant="default"
      />

      <ErrorDialog
        open={showError}
        onOpenChange={setShowError}
        title="Operation Failed"
        message={errorMessage}
      />
    </>
  );
}
