'use client';

import { useState } from 'react';
import { APIKey } from '@/lib/api/keys';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Key, Copy, Trash2, RefreshCw, Info, Shield, Globe, Calendar, Check, Settings } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface APIKeyCardProps {
  apiKey: APIKey;
  onCopy: (text: string) => void;
  onRevoke: (keyId: string, name: string) => void;
  onRotate: (keyId: string) => void;
  onViewDetails: (keyId: string) => void;
  onManage?: (keyId: string) => void;
}

export function APIKeyCard({ apiKey, onCopy, onRevoke, onRotate, onViewDetails, onManage }: APIKeyCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    onCopy(apiKey.key_prefix);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getEnvironmentColor = (env?: string) => {
    switch (env) {
      case 'production': return 'bg-red-100 text-red-800';
      case 'staging': return 'bg-yellow-100 text-yellow-800';
      case 'development': return 'bg-blue-100 text-blue-800';
      case 'testing': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:border-pink-300 transition-colors bg-white">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ backgroundColor: '#CD1B7820' }}
          >
            <Key className="w-5 h-5" style={{ color: '#CD1B78' }} />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-semibold text-gray-900 mb-1 text-sm truncate">{apiKey.name}</h3>
            {apiKey.description && (
              <p className="text-xs text-gray-600 mb-2">{apiKey.description}</p>
            )}
            <div className="flex flex-wrap gap-1.5">
              <Badge className={`${apiKey.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'} hover:bg-green-100 text-[10px] px-1.5 py-0.5`}>
                {apiKey.is_active ? 'Active' : 'Revoked'}
              </Badge>
              {apiKey.environment && (
                <Badge className={`${getEnvironmentColor(apiKey.environment)} hover:${getEnvironmentColor(apiKey.environment)} text-[10px] px-1.5 py-0.5`}>
                  {apiKey.environment}
                </Badge>
              )}
              {apiKey.rotation_enabled && (
                <Badge className="bg-purple-100 text-purple-800 hover:bg-purple-100 text-[10px] px-1.5 py-0.5 flex items-center gap-1">
                  <RefreshCw className="w-2.5 h-2.5" />
                  Auto-rotate
                </Badge>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-1 flex-shrink-0">
          {onManage && (
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={() => onManage(apiKey.id)}
              title="Manage permissions & IP whitelist"
            >
              <Settings className="w-3.5 h-3.5" />
            </Button>
          )}
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={() => onViewDetails(apiKey.id)}
            title="View details"
          >
            <Info className="w-3.5 h-3.5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className={`h-8 w-8 transition-all ${copied ? 'bg-green-50 border-green-300' : ''}`}
            onClick={handleCopy}
            title={copied ? 'Copied!' : 'Copy key prefix'}
          >
            {copied ? (
              <Check className="w-3.5 h-3.5 text-green-600 animate-in zoom-in-50 duration-200" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
          </Button>
          {apiKey.is_active && (
            <>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                onClick={() => onRotate(apiKey.id)}
                title="Rotate key"
                style={{ color: '#CD1B78', borderColor: '#CD1B78' }}
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-red-600 hover:text-red-700"
                onClick={() => onRevoke(apiKey.id, apiKey.name)}
                title="Revoke key"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Key Display */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-lg p-3 mb-3">
        <code className="text-xs font-mono text-gray-900">
          {apiKey.key_prefix}
        </code>
      </div>

      {/* Metadata */}
      <div className="grid grid-cols-2 gap-2 text-[10px] text-gray-600">
        <div className="flex items-center gap-1.5">
          <Calendar className="w-3 h-3" />
          <span>Created {formatDistanceToNow(new Date(apiKey.created_at), { addSuffix: true })}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <RefreshCw className="w-3 h-3" />
          <span>
            {apiKey.last_used_at
              ? `Used ${formatDistanceToNow(new Date(apiKey.last_used_at), { addSuffix: true })}`
              : 'Never used'}
          </span>
        </div>
        {apiKey.whitelisted_ips.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Globe className="w-3 h-3" />
            <span>{apiKey.whitelisted_ips.length} IP(s) whitelisted</span>
          </div>
        )}
        {apiKey.scopes.length > 0 && (
          <div className="flex items-center gap-1.5">
            <Shield className="w-3 h-3" />
            <span>{apiKey.scopes.includes('admin:*' as any) ? 'Full access' : `${apiKey.scopes.length} permissions`}</span>
          </div>
        )}
      </div>
    </div>
  );
}
