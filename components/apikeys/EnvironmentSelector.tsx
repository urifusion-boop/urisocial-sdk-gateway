'use client';

import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface EnvironmentSelectorProps {
  value?: string;
  onChange: (env?: string) => void;
  disabled?: boolean;
}

const ENVIRONMENTS = [
  { value: 'production', label: 'Production', color: 'bg-red-100 text-red-800 border-red-200' },
  { value: 'staging', label: 'Staging', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  { value: 'development', label: 'Development', color: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'testing', label: 'Testing', color: 'bg-purple-100 text-purple-800 border-purple-200' },
];

export function EnvironmentSelector({ value, onChange, disabled }: EnvironmentSelectorProps) {
  return (
    <div className="space-y-2">
      <Label className="text-xs font-medium text-gray-700">Environment Tag (Optional)</Label>
      <p className="text-[10px] text-gray-500 mb-2">
        Tag this key with an environment for better organization
      </p>

      <div className="flex flex-wrap gap-2">
        {ENVIRONMENTS.map((env) => (
          <Badge
            key={env.value}
            variant="outline"
            className={`cursor-pointer text-xs px-3 py-1 transition-all ${
              value === env.value
                ? env.color + ' border-2'
                : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            onClick={() => !disabled && onChange(value === env.value ? undefined : env.value)}
          >
            {env.label}
          </Badge>
        ))}
      </div>

      {value && (
        <button
          type="button"
          onClick={() => !disabled && onChange(undefined)}
          disabled={disabled}
          className="text-[10px] text-gray-500 hover:text-gray-700 underline"
        >
          Clear environment tag
        </button>
      )}
    </div>
  );
}
