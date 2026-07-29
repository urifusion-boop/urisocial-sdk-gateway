'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Zap, AlertTriangle, Copy, Check } from 'lucide-react';
import Link from 'next/link';
import { Box, IconButton } from '@mui/material';
import { useState } from 'react';

export default function RateLimitingPage() {
  const [copied, setCopied] = useState(false);

  const code = `// The SDK already retries rate-limited (429) and server-error requests
// automatically with exponential backoff — up to 3 attempts by default.
// You only need to handle RateLimitError if you want custom behavior:

import { RateLimitError } from '@urisocial/sdk';

try {
  const content = await client.content.generate({ /* ... */ });
} catch (error) {
  if (error instanceof RateLimitError) {
    console.log(\`Rate limited. Retry after \${error.retryAfter}ms\`);
  } else {
    throw error;
  }
}`;

  const copyToClipboard = async (text: string, setter: (value: boolean) => void) => {
    await navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  return (
    <div className="pb-10">
      <div className="mb-12 pt-6">
        <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-4 leading-tight tracking-tight">
          Rate Limiting
        </h1>
        <p className="text-base md:text-lg text-gray-600 mb-6 leading-relaxed">
          Understand how rate limiting works in URI Social SDK and how to handle rate limit errors effectively.
        </p>
      </div>

      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shadow-md" style={{ backgroundColor: '#CD1B78' }}>
            <Zap className="w-4 h-4 text-white" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-900">Rate Limits by Plan</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          {[
            { plan: 'Free', hourly: '10', daily: '100', credits: '10' },
            { plan: 'Starter', hourly: '5,000', daily: '50,000', credits: '150' },
            { plan: 'Professional', hourly: '50,000', daily: '500,000', credits: '800' },
            { plan: 'Enterprise', hourly: '1,000,000', daily: '10,000,000', credits: '5,000' },
          ].map((tier) => (
            <Card key={tier.plan} className="!ring-1 !ring-gray-100 bg-white shadow-sm">
              <CardHeader className="pb-3.5">
                <CardTitle className="text-xl font-semibold">{tier.plan}</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                <div>
                  <div className="text-2xl font-bold" style={{ color: '#CD1B78' }}>{tier.hourly}</div>
                  <p className="text-gray-600 text-[13px]">requests / hour</p>
                </div>
                <div>
                  <div className="text-lg font-semibold text-gray-800">{tier.daily}</div>
                  <p className="text-gray-600 text-[13px]">requests / day</p>
                </div>
                <div>
                  <div className="text-lg font-semibold text-gray-800">{tier.credits}</div>
                  <p className="text-gray-600 text-[13px]">generation credits / month</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        <p className="text-gray-600 text-[14px] leading-relaxed">
          Hourly/daily limits throttle raw request volume regardless of plan. Generation credits are
          separate: only AI-generation actions consume them, and paid tiers allow metered overage
          beyond the included amount rather than hard-blocking (Free tier hard-blocks at its credit limit).
        </p>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-5">Response Headers</h2>
        <Card className="!ring-1 !ring-gray-100 bg-white shadow-sm">
          <CardContent className="p-5">
            <div className="space-y-3">
              {[
                { header: 'X-RateLimit-Limit', description: 'Maximum number of requests allowed per hour' },
                { header: 'X-RateLimit-Remaining', description: 'Number of requests remaining in current window' },
                { header: 'X-RateLimit-Reset', description: 'Unix timestamp when the rate limit resets' },
              ].map((item) => (
                <div key={item.header} className="p-3 rounded-lg bg-gray-50">
                  <code className="text-sm font-mono font-semibold" style={{ color: '#CD1B78' }}>{item.header}</code>
                  <p className="text-gray-600 text-[14px] mt-1 leading-snug">{item.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-5">Handling Rate Limits</h2>
        <Card className="!ring-1 !ring-gray-100 bg-white shadow-sm">
          <CardContent className="p-5">
            <Box sx={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '12px', overflow: 'hidden' }}>
              <Box sx={{ p: 3, backgroundColor: '#FAFAFA', position: 'relative' }}>
                <IconButton
                  onClick={() => copyToClipboard(code, setCopied)}
                  sx={{
                    position: 'absolute',
                    top: 12,
                    right: 12,
                    color: copied ? '#10B981' : '#6B7280',
                    '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' }
                  }}
                >
                  {copied ? <Check size={18} /> : <Copy size={18} />}
                </IconButton>
                <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '14px', color: '#1a1a1a', whiteSpace: 'pre-wrap', paddingRight: '40px' }}>
                  {code}
                </pre>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </div>

      <Card className="!ring-1 !ring-orange-100 bg-orange-50 shadow-sm mb-8">
        <CardContent className="p-5">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-gray-700 text-[15px] leading-snug mb-2">
                <strong>Best Practices</strong>
              </p>
              <ul className="space-y-1.5 text-gray-600 text-[14px] leading-snug">
                <li>• Implement exponential backoff for retries</li>
                <li>• Cache responses when possible</li>
                <li>• Monitor rate limit headers proactively</li>
                <li>• Batch related work into fewer requests where possible</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="!ring-1 !ring-pink-100 bg-pink-50 shadow-sm">
        <CardContent className="p-8 text-center">
          <h2 className="text-2xl font-semibold text-gray-900 mb-3">Need Higher Limits?</h2>
          <p className="text-[15px] text-gray-600 mb-6 max-w-2xl mx-auto leading-relaxed">
            Upgrade to Starter, Professional, or Enterprise for higher rate limits and priority support.
          </p>
          <Button asChild size="lg" className="h-11 px-7 text-[15px] font-semibold shadow-md hover:shadow-lg transition-all" style={{ backgroundColor: '#CD1B78', color: 'white' }}>
            <Link href="/dashboard/pricing">
              View Pricing <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
