'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';
import { APIKeyScope, CreateAPIKeyRequest } from '@/lib/api/keys';
import { ScopeSelector } from './ScopeSelector';
import { IPWhitelistInput } from './IPWhitelistInput';
import { EnvironmentSelector } from './EnvironmentSelector';
import { KeyRotationSettings } from './KeyRotationSettings';

interface CreateAPIKeyDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateAPIKeyRequest) => Promise<void>;
  loading?: boolean;
}

export function CreateAPIKeyDialog({ open, onOpenChange, onSubmit, loading }: CreateAPIKeyDialogProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [scopes, setScopes] = useState<APIKeyScope[]>([APIKeyScope.ADMIN]);
  const [whitelistedIps, setWhitelistedIps] = useState<string[]>([]);
  const [environment, setEnvironment] = useState<string | undefined>();
  const [rotationEnabled, setRotationEnabled] = useState(false);
  const [rotationDays, setRotationDays] = useState(90);

  const handleSubmit = async () => {
    if (!name.trim()) return;

    await onSubmit({
      name: name.trim(),
      description: description.trim() || undefined,
      scopes: scopes.length > 0 ? scopes : [APIKeyScope.ADMIN],
      whitelisted_ips: whitelistedIps.length > 0 ? whitelistedIps : undefined,
      environment,
      rotation_enabled: rotationEnabled,
      rotation_days: rotationEnabled ? rotationDays : undefined,
    });

    // Reset form
    setName('');
    setDescription('');
    setScopes([APIKeyScope.ADMIN]);
    setWhitelistedIps([]);
    setEnvironment(undefined);
    setRotationEnabled(false);
    setRotationDays(90);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New API Key</DialogTitle>
          <DialogDescription>
            Configure your API key with custom permissions and security settings
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Basic Info */}
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              placeholder="e.g., Production Key, Development Key"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
            />
          </div>

          <div>
            <Label htmlFor="description">Description (optional)</Label>
            <Textarea
              id="description"
              placeholder="What will this key be used for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
              rows={2}
            />
          </div>

          {/* Environment */}
          <EnvironmentSelector
            value={environment}
            onChange={setEnvironment}
            disabled={loading}
          />

          {/* Scopes */}
          <div>
            <Label className="text-sm font-semibold">Permissions</Label>
            <p className="text-xs text-gray-600 mb-3">
              Control what this API key can access
            </p>
            <ScopeSelector
              selectedScopes={scopes}
              onChange={setScopes}
              disabled={loading}
            />
          </div>

          {/* IP Whitelist */}
          <IPWhitelistInput
            ips={whitelistedIps}
            onChange={setWhitelistedIps}
            disabled={loading}
          />

          {/* Rotation */}
          <KeyRotationSettings
            enabled={rotationEnabled}
            days={rotationDays}
            onEnabledChange={setRotationEnabled}
            onDaysChange={setRotationDays}
            disabled={loading}
          />
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!name.trim() || loading}
            style={{ backgroundColor: '#CD1B78' }}
            className="text-white"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              'Create API Key'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
