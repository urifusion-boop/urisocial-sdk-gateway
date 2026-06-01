'use client';

import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Plus, AlertCircle } from 'lucide-react';
import { Label } from '@/components/ui/label';

interface IPWhitelistInputProps {
  ips: string[];
  onChange: (ips: string[]) => void;
  disabled?: boolean;
}

export function IPWhitelistInput({ ips, onChange, disabled }: IPWhitelistInputProps) {
  const [inputValue, setInputValue] = useState('');
  const [error, setError] = useState('');

  const validateIP = (ip: string): boolean => {
    // Basic IPv4 validation
    const ipv4Regex = /^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/;
    // Basic IPv6 validation (simplified)
    const ipv6Regex = /^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;

    if (ipv4Regex.test(ip)) {
      // Validate each octet is 0-255
      const parts = ip.split('/')[0].split('.');
      return parts.every(part => parseInt(part) >= 0 && parseInt(part) <= 255);
    }

    return ipv6Regex.test(ip);
  };

  const addIP = () => {
    const trimmed = inputValue.trim();

    if (!trimmed) {
      setError('Please enter an IP address');
      return;
    }

    if (!validateIP(trimmed)) {
      setError('Invalid IP address format. Use IPv4 (e.g., 192.168.1.1) or CIDR (e.g., 192.168.1.0/24)');
      return;
    }

    if (ips.includes(trimmed)) {
      setError('This IP is already in the whitelist');
      return;
    }

    onChange([...ips, trimmed]);
    setInputValue('');
    setError('');
  };

  const removeIP = (ip: string) => {
    onChange(ips.filter(i => i !== ip));
  };

  return (
    <div className="space-y-3">
      <div>
        <Label className="text-xs font-medium text-gray-700">IP Whitelist (Optional)</Label>
        <p className="text-[10px] text-gray-500 mt-0.5 mb-2">
          Restrict API key usage to specific IP addresses or CIDR ranges
        </p>

        <div className="flex gap-2">
          <Input
            type="text"
            placeholder="192.168.1.1 or 192.168.1.0/24"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setError('');
            }}
            onKeyPress={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addIP();
              }
            }}
            disabled={disabled}
            className="text-xs"
          />
          <Button
            type="button"
            size="sm"
            onClick={addIP}
            disabled={disabled}
            style={{ backgroundColor: '#CD1B78' }}
            className="text-white"
          >
            <Plus className="w-3.5 h-3.5" />
          </Button>
        </div>

        {error && (
          <div className="flex items-center gap-1.5 mt-2 text-red-600">
            <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
            <p className="text-[10px]">{error}</p>
          </div>
        )}
      </div>

      {ips.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-medium text-gray-600">Whitelisted IPs:</p>
          <div className="flex flex-wrap gap-1.5">
            {ips.map((ip) => (
              <Badge
                key={ip}
                variant="outline"
                className="text-xs px-2 py-0.5 bg-gray-50"
              >
                {ip}
                {!disabled && (
                  <button
                    onClick={() => removeIP(ip)}
                    className="ml-1.5 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </Badge>
            ))}
          </div>
        </div>
      )}

      {ips.length === 0 && (
        <p className="text-[10px] text-gray-500 italic">
          No IP restrictions - key can be used from any IP address
        </p>
      )}
    </div>
  );
}
