'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  Key, Copy, Trash2, Plus, AlertTriangle, Check, Loader2, RefreshCw,
  Code2, BookOpen, TrendingUp, Clock, Activity, Terminal
} from 'lucide-react';
import { getAPIKeys, createAPIKey, revokeAPIKey, APIKey, CreateAPIKeyResponse } from '@/lib/api/keys';

type CopiedState = { [key: string]: boolean };

export default function APIKeysPage() {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showNewKeyDialog, setShowNewKeyDialog] = useState(false);
  const [newKeyData, setNewKeyData] = useState<CreateAPIKeyResponse | null>(null);
  const [copiedStates, setCopiedStates] = useState<CopiedState>({});
  const [notification, setNotification] = useState<{type: 'success' | 'error', message: string} | null>(null);

  // Create key form
  const [keyName, setKeyName] = useState('');
  const [keyDescription, setKeyDescription] = useState('');

  // Load API keys on mount
  useEffect(() => {
    loadAPIKeys();
  }, []);

  const loadAPIKeys = async () => {
    try {
      setLoading(true);
      const keys = await getAPIKeys();
      setApiKeys(keys);
    } catch (error: any) {
      showNotification('error', error.message || 'Failed to load API keys');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateKey = async () => {
    if (!keyName.trim()) return;

    try {
      setCreating(true);
      const result = await createAPIKey({
        name: keyName,
        description: keyDescription || undefined,
      });

      // Show the new key in modal (ONLY SHOWN ONCE!)
      setNewKeyData(result);
      setShowCreateDialog(false);
      setShowNewKeyDialog(true);

      // Reload keys list
      await loadAPIKeys();

      // Reset form
      setKeyName('');
      setKeyDescription('');

      showNotification('success', `API key "${result.name}" created successfully!`);
    } catch (error: any) {
      showNotification('error', error.message || 'Failed to create API key');
    } finally {
      setCreating(false);
    }
  };

  const handleRevokeKey = async (keyId: string, keyName: string) => {
    if (!confirm(`Are you sure you want to revoke "${keyName}"? This action cannot be undone.`)) {
      return;
    }

    try {
      await revokeAPIKey(keyId);
      await loadAPIKeys();
      showNotification('success', `API key "${keyName}" has been revoked`);
    } catch (error: any) {
      showNotification('error', error.message || 'Failed to revoke API key');
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedStates(prev => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates(prev => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 5000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const getTimeAgo = (dateString?: string) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (seconds < 60) return 'Just now';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  const activeKeys = apiKeys.filter(k => k.is_active);
  const revokedKeys = apiKeys.filter(k => !k.is_active);

  return (
    <>
      <div className="space-y-4 md:space-y-6">
        {/* Notification */}
        {notification && (
          <Alert className={`border ${notification.type === 'success' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
            {notification.type === 'success' ? (
              <Check className="h-4 w-4 text-green-600" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription className={`${notification.type === 'success' ? 'text-green-800' : 'text-red-800'} text-xs md:text-sm`}>
              {notification.message}
            </AlertDescription>
          </Alert>
        )}

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900 mb-1">API Keys</h1>
            <p className="text-sm md:text-base text-gray-600">
              Manage your API keys for authenticating with the URI Social SDK.
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={loadAPIKeys}
              disabled={loading}
              className="self-start"
            >
              <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
            <Button
              size="sm"
              className="text-white shadow-sm self-start"
              style={{ backgroundColor: '#CD1B78' }}
              onClick={() => setShowCreateDialog(true)}
            >
              <Plus className="w-3.5 h-3.5 mr-1.5" />
              Create Key
            </Button>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="keys" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="keys">Keys</TabsTrigger>
            <TabsTrigger value="quickstart">Quick Start</TabsTrigger>
            <TabsTrigger value="docs">Documentation</TabsTrigger>
          </TabsList>

          {/* Keys Tab */}
          <TabsContent value="keys" className="space-y-4 mt-4">
            {/* Security Alert */}
            <Alert className="border-orange-200 bg-orange-50">
              <AlertTriangle className="h-4 w-4 text-orange-600 flex-shrink-0" />
              <AlertDescription className="text-orange-800 text-xs md:text-sm">
                <strong className="font-semibold">Keep your keys secure:</strong> Never share API keys publicly or commit them to version control. Use environment variables instead.
              </AlertDescription>
            </Alert>

            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader className="p-3 md:p-4 pb-2">
                  <CardTitle className="text-[10px] md:text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                    <Key className="w-3 h-3" />
                    Total Keys
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 md:p-4 pt-0">
                  <div className="text-xl md:text-2xl font-bold text-gray-900">{apiKeys.length}</div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader className="p-3 md:p-4 pb-2">
                  <CardTitle className="text-[10px] md:text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                    <Activity className="w-3 h-3" />
                    Active
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 md:p-4 pt-0">
                  <div className="text-xl md:text-2xl font-bold text-green-600">{activeKeys.length}</div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader className="p-3 md:p-4 pb-2">
                  <CardTitle className="text-[10px] md:text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                    <Trash2 className="w-3 h-3" />
                    Revoked
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 md:p-4 pt-0">
                  <div className="text-xl md:text-2xl font-bold text-gray-400">{revokedKeys.length}</div>
                </CardContent>
              </Card>

              <Card className="bg-white border border-gray-200 shadow-sm">
                <CardHeader className="p-3 md:p-4 pb-2">
                  <CardTitle className="text-[10px] md:text-xs font-semibold text-gray-500 uppercase tracking-wide flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Last Used
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-3 md:p-4 pt-0">
                  <div className="text-sm md:text-base font-bold text-gray-900">
                    {activeKeys.length > 0 && activeKeys[0].last_used_at
                      ? getTimeAgo(activeKeys[0].last_used_at)
                      : 'Never'}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* API Keys List */}
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-base md:text-lg">Your API Keys</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Active API keys for your account. Click copy to copy the key prefix.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin text-gray-400" />
                  </div>
                ) : apiKeys.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Key className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                    <p className="text-sm mb-4">No API keys yet. Create your first key to get started.</p>
                    <Button
                      size="sm"
                      style={{ backgroundColor: '#CD1B78' }}
                      onClick={() => setShowCreateDialog(true)}
                    >
                      <Plus className="w-3.5 h-3.5 mr-1.5" />
                      Create Your First Key
                    </Button>
                  </div>
                ) : (
                  apiKeys.map((apiKey) => (
                    <div
                      key={apiKey.id}
                      className={`border rounded-lg p-3 md:p-4 transition-colors ${
                        apiKey.is_active
                          ? 'border-gray-200 hover:border-pink-300'
                          : 'border-gray-100 bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-start gap-2 md:gap-3 min-w-0 flex-1">
                          <div
                            className={`w-8 h-8 md:w-9 md:h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                              apiKey.is_active ? 'bg-pink-100' : 'bg-gray-200'
                            }`}
                          >
                            <Key className={`w-4 h-4 md:w-5 md:h-5 ${apiKey.is_active ? 'text-pink-600' : 'text-gray-400'}`} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h3 className="font-semibold text-gray-900 text-sm md:text-base truncate">
                                {apiKey.name}
                              </h3>
                              <Badge className={`${
                                apiKey.is_active
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-gray-200 text-gray-700'
                              } text-[10px] px-1.5 py-0.5`}>
                                {apiKey.is_active ? 'Active' : 'Revoked'}
                              </Badge>
                            </div>
                            {apiKey.description && (
                              <p className="text-xs text-gray-600 mb-2">{apiKey.description}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex gap-1 md:gap-1.5 flex-shrink-0">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-7 w-7 md:h-8 md:w-8"
                            onClick={() => copyToClipboard(apiKey.key_prefix, apiKey.id)}
                            title="Copy key prefix"
                          >
                            {copiedStates[apiKey.id] ? (
                              <Check className="w-3.5 h-3.5 text-green-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </Button>
                          {apiKey.is_active && (
                            <Button
                              variant="outline"
                              size="icon"
                              className="h-7 w-7 md:h-8 md:w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                              onClick={() => handleRevokeKey(apiKey.id, apiKey.name)}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          )}
                        </div>
                      </div>

                      <div className="bg-gray-900 rounded-lg p-2.5 md:p-3 mb-2 md:mb-3 overflow-x-auto">
                        <code className="text-[11px] md:text-xs text-gray-100 font-mono whitespace-nowrap">
                          {apiKey.key_prefix}
                        </code>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[10px] md:text-xs text-gray-600">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          Created: <span className="font-medium">{formatDate(apiKey.created_at)}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Activity className="w-3 h-3" />
                          Last used: <span className="font-medium">{getTimeAgo(apiKey.last_used_at)}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quick Start Tab */}
          <TabsContent value="quickstart" className="space-y-4 mt-4">
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="p-4">
                <div className="flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-pink-600" />
                  <CardTitle className="text-base md:text-lg">Quick Start Guide</CardTitle>
                </div>
                <CardDescription className="text-xs md:text-sm">
                  Get started with the URI Social SDK in minutes
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-4">
                {/* Step 1 */}
                <div>
                  <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">1</span>
                    Install the SDK
                  </h3>
                  <div className="bg-gray-900 rounded-lg p-3">
                    <code className="text-xs text-gray-100 font-mono">
                      npm install @urisocial/sdk
                    </code>
                  </div>
                </div>

                {/* Step 2 */}
                <div>
                  <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">2</span>
                    Initialize with your API Key
                  </h3>
                  <div className="bg-gray-900 rounded-lg p-3 overflow-x-auto">
                    <pre className="text-xs text-gray-100 font-mono">
{`import { URISocial } from '@urisocial/sdk';

const client = new URISocial({
  apiKey: '${activeKeys.length > 0 ? activeKeys[0].key_prefix : 'your-api-key'}',
  baseURL: 'http://localhost:8001/api/v1'
});`}
                    </pre>
                  </div>
                </div>

                {/* Step 3 */}
                <div>
                  <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">3</span>
                    Make your first API call
                  </h3>
                  <div className="bg-gray-900 rounded-lg p-3 overflow-x-auto">
                    <pre className="text-xs text-gray-100 font-mono">
{`const result = await client.socialMedia.generateCaption({
  topic: 'AI innovation',
  platform: 'linkedin',
  tone: 'professional'
});

console.log(result.caption);`}
                    </pre>
                  </div>
                </div>

                {/* Step 4 */}
                <div>
                  <h3 className="font-semibold text-sm mb-2 flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center text-xs font-bold">4</span>
                    Environment Variables (Recommended)
                  </h3>
                  <div className="bg-gray-900 rounded-lg p-3 overflow-x-auto">
                    <pre className="text-xs text-gray-100 font-mono">
{`// .env.local
URISOCIAL_API_KEY=${activeKeys.length > 0 ? activeKeys[0].key_prefix : 'your-api-key'}
URISOCIAL_BASE_URL=http://localhost:8001/api/v1

// your-app.js
const client = new URISocial({
  apiKey: process.env.URISOCIAL_API_KEY,
  baseURL: process.env.URISOCIAL_BASE_URL
});`}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* cURL Example */}
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-base md:text-lg">cURL Example</CardTitle>
                <CardDescription className="text-xs md:text-sm">
                  Test your API key directly from the command line
                </CardDescription>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <div className="bg-gray-900 rounded-lg p-3 overflow-x-auto">
                  <pre className="text-xs text-gray-100 font-mono whitespace-pre-wrap">
{`curl -X GET "http://localhost:8001/api/v1/social-media/test" \\
  -H "X-API-Key: ${activeKeys.length > 0 ? activeKeys[0].key_prefix : 'your-api-key'}"`}
                  </pre>
                </div>
                {activeKeys.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={() => copyToClipboard(
                      `curl -X GET "http://localhost:8001/api/v1/social-media/test" -H "X-API-Key: ${activeKeys[0].key_prefix}"`,
                      'curl-example'
                    )}
                  >
                    {copiedStates['curl-example'] ? (
                      <>
                        <Check className="w-3.5 h-3.5 mr-1.5 text-green-600" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 mr-1.5" />
                        Copy Command
                      </>
                    )}
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Documentation Tab */}
          <TabsContent value="docs" className="space-y-4 mt-4">
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="p-4">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-pink-600" />
                  <CardTitle className="text-base md:text-lg">Authentication</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <p className="text-sm text-gray-700">
                  All API requests must include your API key in the <code className="bg-gray-100 px-2 py-0.5 rounded text-pink-600">X-API-Key</code> header.
                </p>
                <div className="bg-gray-900 rounded-lg p-3">
                  <pre className="text-xs text-gray-100 font-mono">
{`X-API-Key: your-api-key`}
                  </pre>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="p-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-pink-600" />
                  <CardTitle className="text-base md:text-lg">Rate Limits</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="p-4 pt-0 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="border border-gray-200 rounded-lg p-3">
                    <div className="text-2xl font-bold text-pink-600">1,000</div>
                    <div className="text-xs text-gray-600">requests per hour</div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-3">
                    <div className="text-2xl font-bold text-pink-600">10,000</div>
                    <div className="text-xs text-gray-600">requests per day</div>
                  </div>
                </div>
                <p className="text-xs text-gray-600">
                  When you exceed rate limits, you'll receive a <code className="bg-gray-100 px-2 py-0.5 rounded text-red-600">429 Too Many Requests</code> response.
                </p>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardHeader className="p-4">
                <CardTitle className="text-base md:text-lg">Best Practices</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <ul className="space-y-2 md:space-y-2.5">
                  {[
                    'Store API keys in environment variables, never in code',
                    'Use different keys for development and production',
                    'Rotate keys regularly (every 90 days recommended)',
                    'Delete unused keys immediately',
                    'Monitor key usage for suspicious activity',
                    'Never share keys via email, chat, or other insecure channels',
                    'Implement proper error handling for 401 and 429 responses',
                    'Use HTTPS in production environments',
                  ].map((practice, i) => (
                    <li key={i} className="flex items-start gap-2 md:gap-3">
                      <div className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-pink-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-[10px] md:text-xs font-bold text-pink-600">{i + 1}</span>
                      </div>
                      <span className="text-gray-700 text-xs md:text-sm">{practice}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Create Key Dialog */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New API Key</DialogTitle>
            <DialogDescription>
              Give your API key a descriptive name and optional description.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                placeholder="e.g., Production Key, Development Key"
                value={keyName}
                onChange={(e) => setKeyName(e.target.value)}
                disabled={creating}
              />
            </div>
            <div>
              <Label htmlFor="description">Description (optional)</Label>
              <Textarea
                id="description"
                placeholder="What will this key be used for?"
                value={keyDescription}
                onChange={(e) => setKeyDescription(e.target.value)}
                disabled={creating}
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreateDialog(false)} disabled={creating}>
              Cancel
            </Button>
            <Button
              style={{ backgroundColor: '#CD1B78' }}
              onClick={handleCreateKey}
              disabled={!keyName.trim() || creating}
            >
              {creating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Creating...
                </>
              ) : (
                'Create Key'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* New Key Created Dialog */}
      <Dialog open={showNewKeyDialog} onOpenChange={setShowNewKeyDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-600" />
              API Key Created Successfully
            </DialogTitle>
            <DialogDescription>
              {newKeyData?.warning}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Alert className="border-red-200 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 text-sm">
                <strong>Important:</strong> Copy this key now. You won't be able to see it again!
              </AlertDescription>
            </Alert>

            <div>
              <Label>Your API Key</Label>
              <div className="bg-gray-900 rounded-lg p-3 mt-2 flex items-center justify-between gap-3">
                <code className="text-xs text-gray-100 font-mono flex-1 overflow-x-auto">
                  {newKeyData?.api_key}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => newKeyData && copyToClipboard(newKeyData.api_key, 'new-key')}
                  className="flex-shrink-0"
                >
                  {copiedStates['new-key'] ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="text-sm text-gray-600">
              <p className="font-semibold mb-2">Key Details:</p>
              <ul className="space-y-1">
                <li>• <strong>Name:</strong> {newKeyData?.name}</li>
                {newKeyData?.description && <li>• <strong>Description:</strong> {newKeyData.description}</li>}
                <li>• <strong>Created:</strong> {newKeyData?.created_at && formatDate(newKeyData.created_at)}</li>
              </ul>
            </div>
          </div>
          <DialogFooter>
            <Button
              style={{ backgroundColor: '#CD1B78' }}
              onClick={() => {
                setShowNewKeyDialog(false);
                setNewKeyData(null);
                setCopiedStates({});
              }}
            >
              I've Saved My Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
