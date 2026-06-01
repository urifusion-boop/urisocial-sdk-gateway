'use client';

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Key, Calendar, RefreshCw, Globe, Shield, Activity, AlertTriangle, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { APIKey } from '@/lib/api/keys';

interface APIKeyDetailsDialogProps {
  apiKey: APIKey | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function APIKeyDetailsDialog({ apiKey, open, onOpenChange }: APIKeyDetailsDialogProps) {
  if (!apiKey) return null;

  const getEnvironmentColor = (env?: string) => {
    switch (env) {
      case 'production': return 'bg-red-100 text-red-800 border-red-200';
      case 'staging': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'development': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'testing': return 'bg-purple-100 text-purple-800 border-purple-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getScopeLabel = (scope: string) => {
    const labels: Record<string, string> = {
      'admin:*': 'Full Admin Access',
      'social_media:read': 'Social Media Read',
      'social_media:write': 'Social Media Write',
      'content:generate': 'Content Generation',
      'analytics:read': 'Analytics Read',
      'brand:read': 'Brand Read',
      'brand:write': 'Brand Write',
    };
    return labels[scope] || scope;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader className="space-y-3">
          <div className="flex items-center gap-3">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: '#CD1B7820' }}
            >
              <Key className="w-6 h-6" style={{ color: '#CD1B78' }} />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-xl">{apiKey.name}</DialogTitle>
              {apiKey.description && (
                <DialogDescription className="mt-1">{apiKey.description}</DialogDescription>
              )}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Badge className={apiKey.is_active ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-800 border-gray-200'}>
              {apiKey.is_active ? 'Active' : 'Revoked'}
            </Badge>
            {apiKey.environment && (
              <Badge className={getEnvironmentColor(apiKey.environment)}>
                {apiKey.environment.charAt(0).toUpperCase() + apiKey.environment.slice(1)}
              </Badge>
            )}
          </div>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* API Key */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-2 flex items-center gap-2">
              <Key className="w-4 h-4" />
              API Key
            </h3>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-4 border border-gray-200">
              <code className="text-sm font-mono text-gray-900 break-all">{apiKey.key_prefix}</code>
            </div>
          </div>

          <Separator />

          {/* Permissions */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Permissions ({apiKey.scopes.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {apiKey.scopes.map((scope) => (
                <Badge key={scope} variant="secondary" className="bg-purple-50 text-purple-700 border-purple-200">
                  {getScopeLabel(scope)}
                </Badge>
              ))}
            </div>
          </div>

          <Separator />

          {/* IP Whitelisting */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Globe className="w-4 h-4" />
              IP Whitelisting
            </h3>
            {apiKey.whitelisted_ips.length > 0 ? (
              <div className="space-y-2">
                {apiKey.whitelisted_ips.map((ip, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg px-3 py-2 border border-gray-200">
                    <code className="text-xs font-mono text-gray-900">{ip}</code>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <div className="text-sm text-yellow-800">
                  <p className="font-medium">No IP restrictions</p>
                  <p className="text-xs mt-1">This key can be used from any IP address. Consider adding IP whitelisting for enhanced security.</p>
                </div>
              </div>
            )}
          </div>

          <Separator />

          {/* Rotation Settings */}
          {apiKey.rotation_enabled && (
            <>
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <RefreshCw className="w-4 h-4" />
                  Automatic Rotation
                </h3>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-start gap-2">
                    <RefreshCw className="w-4 h-4 text-purple-600 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-purple-900">Enabled</p>
                      <p className="text-xs text-purple-700 mt-1">
                        Key will automatically rotate every {apiKey.rotation_days || 90} days
                      </p>
                      {apiKey.last_rotated_at && (
                        <p className="text-xs text-purple-600 mt-2">
                          Last rotated {formatDistanceToNow(new Date(apiKey.last_rotated_at), { addSuffix: true })}
                        </p>
                      )}
                      {apiKey.next_rotation_at && (
                        <p className="text-xs text-purple-600 mt-1">
                          Next rotation {formatDistanceToNow(new Date(apiKey.next_rotation_at), { addSuffix: true })}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
              <Separator />
            </>
          )}

          {/* Usage Statistics */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Usage Statistics
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-3.5 h-3.5 text-gray-500" />
                  <span className="text-xs font-medium text-gray-600">Created</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {formatDistanceToNow(new Date(apiKey.created_at), { addSuffix: true })}
                </p>
              </div>

              <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                <div className="flex items-center gap-2 mb-1">
                  <Clock className="w-3.5 h-3.5 text-gray-500" />
                  <span className="text-xs font-medium text-gray-600">Last Used</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">
                  {apiKey.last_used_at
                    ? formatDistanceToNow(new Date(apiKey.last_used_at), { addSuffix: true })
                    : 'Never'}
                </p>
              </div>

              {apiKey.last_ip_address && (
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 col-span-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Globe className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-xs font-medium text-gray-600">Last IP Address</span>
                  </div>
                  <code className="text-sm font-mono font-semibold text-gray-900">{apiKey.last_ip_address}</code>
                </div>
              )}

              {apiKey.user_agent && (
                <div className="bg-gray-50 rounded-lg p-3 border border-gray-200 col-span-2">
                  <div className="flex items-center gap-2 mb-1">
                    <Activity className="w-3.5 h-3.5 text-gray-500" />
                    <span className="text-xs font-medium text-gray-600">Last User Agent</span>
                  </div>
                  <p className="text-xs text-gray-900 break-all">{apiKey.user_agent}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
