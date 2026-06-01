'use client';

import { APIKeyScope } from '@/lib/api/keys';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

interface ScopeSelectorProps {
  selectedScopes: APIKeyScope[];
  onChange: (scopes: APIKeyScope[]) => void;
  disabled?: boolean;
}

const SCOPE_GROUPS = {
  'Social Media': [
    { value: APIKeyScope.SOCIAL_MEDIA_READ, label: 'Read', description: 'View social media posts and analytics' },
    { value: APIKeyScope.SOCIAL_MEDIA_WRITE, label: 'Write', description: 'Create and edit posts' },
    { value: APIKeyScope.SOCIAL_MEDIA_DELETE, label: 'Delete', description: 'Delete posts' },
  ],
  'Content': [
    { value: APIKeyScope.CONTENT_GENERATE, label: 'Generate', description: 'AI content generation' },
    { value: APIKeyScope.CONTENT_ANALYZE, label: 'Analyze', description: 'Content analysis and insights' },
  ],
  'Analytics': [
    { value: APIKeyScope.ANALYTICS_READ, label: 'Read', description: 'View analytics and reports' },
  ],
  'Campaigns': [
    { value: APIKeyScope.CAMPAIGNS_READ, label: 'Read', description: 'View campaigns' },
    { value: APIKeyScope.CAMPAIGNS_WRITE, label: 'Write', description: 'Create and edit campaigns' },
    { value: APIKeyScope.CAMPAIGNS_DELETE, label: 'Delete', description: 'Delete campaigns' },
  ],
  'Account': [
    { value: APIKeyScope.ACCOUNT_READ, label: 'Read', description: 'View account settings' },
    { value: APIKeyScope.ACCOUNT_WRITE, label: 'Write', description: 'Modify account settings' },
  ],
};

export function ScopeSelector({ selectedScopes, onChange, disabled }: ScopeSelectorProps) {
  const hasAdminScope = selectedScopes.includes(APIKeyScope.ADMIN);

  const toggleScope = (scope: APIKeyScope) => {
    if (disabled) return;

    if (scope === APIKeyScope.ADMIN) {
      if (hasAdminScope) {
        onChange([]);
      } else {
        onChange([APIKeyScope.ADMIN]);
      }
    } else {
      const filteredScopes = selectedScopes.filter(s => s !== APIKeyScope.ADMIN);
      if (filteredScopes.includes(scope)) {
        onChange(filteredScopes.filter(s => s !== scope));
      } else {
        onChange([...filteredScopes, scope]);
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start space-x-3 p-3 rounded-lg border border-gray-200 bg-gradient-to-r from-pink-50 to-purple-50">
        <Checkbox
          id="scope-admin"
          checked={hasAdminScope}
          onCheckedChange={() => toggleScope(APIKeyScope.ADMIN)}
          disabled={disabled}
          className="mt-1"
        />
        <div className="flex-1">
          <Label htmlFor="scope-admin" className="text-sm font-semibold cursor-pointer" style={{ color: '#CD1B78' }}>
            Full Access (Admin)
          </Label>
          <p className="text-xs text-gray-600 mt-0.5">
            Grants all permissions. Recommended for server-side applications.
          </p>
        </div>
      </div>

      <div className={`space-y-3 ${hasAdminScope ? 'opacity-50 pointer-events-none' : ''}`}>
        <p className="text-xs text-gray-500 font-medium">Or select specific permissions:</p>
        {Object.entries(SCOPE_GROUPS).map(([groupName, scopes]) => (
          <div key={groupName} className="space-y-2">
            <h4 className="text-xs font-semibold text-gray-700">{groupName}</h4>
            <div className="space-y-2 pl-2">
              {scopes.map((scope) => (
                <div key={scope.value} className="flex items-start space-x-2">
                  <Checkbox
                    id={`scope-${scope.value}`}
                    checked={selectedScopes.includes(scope.value)}
                    onCheckedChange={() => toggleScope(scope.value)}
                    disabled={disabled || hasAdminScope}
                    className="mt-0.5"
                  />
                  <div className="flex-1">
                    <Label htmlFor={`scope-${scope.value}`} className="text-xs font-medium cursor-pointer">
                      {scope.label}
                    </Label>
                    <p className="text-[10px] text-gray-500">{scope.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
