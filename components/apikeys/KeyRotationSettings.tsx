'use client';

import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { RefreshCw } from 'lucide-react';

interface KeyRotationSettingsProps {
  enabled: boolean;
  days: number;
  onEnabledChange: (enabled: boolean) => void;
  onDaysChange: (days: number) => void;
  disabled?: boolean;
}

export function KeyRotationSettings({
  enabled,
  days,
  onEnabledChange,
  onDaysChange,
  disabled
}: KeyRotationSettingsProps) {
  return (
    <div className="space-y-3 p-3 rounded-lg border border-gray-200 bg-gray-50">
      <div className="flex items-start space-x-3">
        <Checkbox
          id="rotation-enabled"
          checked={enabled}
          onCheckedChange={(checked) => onEnabledChange(checked as boolean)}
          disabled={disabled}
          className="mt-1"
        />
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <RefreshCw className="w-4 h-4 text-gray-600" />
            <Label htmlFor="rotation-enabled" className="text-sm font-semibold cursor-pointer">
              Automatic Key Rotation
            </Label>
          </div>
          <p className="text-[10px] text-gray-600 mt-1">
            Automatically rotate this API key on a scheduled basis for enhanced security
          </p>
        </div>
      </div>

      {enabled && (
        <div className="pl-7 space-y-2">
          <Label className="text-xs font-medium text-gray-700">Rotation Interval (days)</Label>
          <div className="flex items-center gap-2">
            <Input
              type="number"
              min={7}
              max={365}
              value={days}
              onChange={(e) => onDaysChange(parseInt(e.target.value) || 90)}
              disabled={disabled}
              className="w-24 text-xs"
            />
            <span className="text-xs text-gray-600">days</span>
          </div>
          <p className="text-[10px] text-gray-500">
            Key will be automatically rotated every {days} days. Recommended: 90 days.
          </p>
        </div>
      )}
    </div>
  );
}
