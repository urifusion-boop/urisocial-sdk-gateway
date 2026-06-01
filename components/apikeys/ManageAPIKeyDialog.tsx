'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Loader2, Settings } from 'lucide-react';
import { APIKey, APIKeyScope } from '@/lib/api/keys';
import { ScopeSelector } from './ScopeSelector';
import { IPWhitelistInput } from './IPWhitelistInput';
import { Separator } from '@/components/ui/separator';

interface ManageAPIKeyDialogProps {
  apiKey: APIKey | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (keyId: string, data: { scopes: APIKeyScope[]; whitelisted_ips: string[] }) => Promise<void>;
  loading?: boolean;
}

export function ManageAPIKeyDialog({ apiKey, open, onOpenChange, onSubmit, loading }: ManageAPIKeyDialogProps) {
  const [scopes, setScopes] = useState<APIKeyScope[]>([]);
  const [whitelistedIps, setWhitelistedIps] = useState<string[]>([]);

  useEffect(() => {
    if (apiKey) {
      setScopes(apiKey.scopes);
      setWhitelistedIps(apiKey.whitelisted_ips);
    }
  }, [apiKey]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!apiKey) return;

    await onSubmit(apiKey.id, { scopes, whitelisted_ips: whitelistedIps });
  };

  if (!apiKey) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader className="space-y-1">
          <DialogTitle className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
              <Settings className="w-4 h-4 text-purple-600" />
            </div>
            Manage API Key
          </DialogTitle>
          <DialogDescription>
            Configure permissions and IP whitelist for "{apiKey.name}"
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-3">
          {/* Scopes */}
          <ScopeSelector selectedScopes={scopes} onChange={setScopes} />

          <Separator />

          {/* IP Whitelist */}
          <IPWhitelistInput ips={whitelistedIps} onChange={setWhitelistedIps} />
        </form>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
            Cancel
          </Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            disabled={loading || scopes.length === 0}
            style={{ backgroundColor: '#CD1B78' }}
            className="text-white"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
