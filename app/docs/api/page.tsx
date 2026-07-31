'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Code, BookOpen, Zap, Copy, Check } from 'lucide-react';
import Link from 'next/link';
import { Box, Tab, Tabs, IconButton } from '@mui/material';
import { useState } from 'react';

export default function APIReferencePage() {
  const [authTab, setAuthTab] = useState('curl');
  const [copiedAuth, setCopiedAuth] = useState(false);

  const getAuthCode = () => {
    if (authTab === 'curl') {
      return `curl https://api.urisocial.com/api/v1/content \\
  -H "X-API-Key: YOUR_API_KEY" \\
  -H "Content-Type: application/json"`;
    }
    if (authTab === 'javascript') {
      return `const response = await fetch('https://api.urisocial.com/api/v1/content', {
  headers: {
    'X-API-Key': 'YOUR_API_KEY',
    'Content-Type': 'application/json'
  }
});`;
    }
    return `import requests

headers = {
    'X-API-Key': 'YOUR_API_KEY',
    'Content-Type': 'application/json'
}

response = requests.get('https://api.urisocial.com/api/v1/content', headers=headers)`;
  };

  const copyToClipboard = async (text: string, setter: (value: boolean) => void) => {
    await navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };
  const endpoints = [
    {
      method: 'POST',
      path: '/api/v1/content/generate',
      description: 'Generate social media content for one or more platforms from a seed description',
      category: 'Content',
    },
    {
      method: 'GET',
      path: '/api/v1/content/{id}',
      description: 'Get previously generated content by ID',
      category: 'Content',
    },
    {
      method: 'GET',
      path: '/api/v1/content',
      description: 'List generated content, paginated',
      category: 'Content',
    },
    {
      method: 'DELETE',
      path: '/api/v1/content/{id}',
      description: 'Delete generated content',
      category: 'Content',
    },
  ];

  const videoEndpoints = [
    {
      method: 'GET',
      path: '/social-media/video-editing/pricing',
      description: 'Current video-editing credit rate (credits per billable minute) — fetch this instead of hard-coding it',
      category: 'Video Editing',
    },
    {
      method: 'POST',
      path: '/social-media/produce-video',
      description: 'Upload a raw clip and start the full AI production pipeline — cuts, zooms, sound effects, captions, hook text',
      category: 'Video Editing',
    },
    {
      method: 'GET',
      path: '/social-media/produce-video-job/{job_id}',
      description: 'Poll a production job for status, progress, and output_url',
      category: 'Video Editing',
    },
    {
      method: 'POST',
      path: '/social-media/produce-video-job/{job_id}/start-render',
      description: 'Approve (optionally edited) AI decisions and start the final render',
      category: 'Video Editing',
    },
    {
      method: 'POST',
      path: '/social-media/submagic-produce',
      description: 'Upload a video to Submagic for AI captions, magic zooms, magic b-roll, and silence/bad-take removal',
      category: 'Video Editing',
    },
    {
      method: 'GET',
      path: '/social-media/submagic-job/{job_id}',
      description: 'Poll a Submagic job for status and output_url',
      category: 'Video Editing',
    },
    {
      method: 'POST',
      path: '/social-media/zapcap-produce',
      description: 'Upload a video to ZapCap for AI captions, with optional b-roll and background music',
      category: 'Video Editing',
    },
    {
      method: 'GET',
      path: '/social-media/zapcap-job/{job_id}',
      description: 'Poll a ZapCap job for status and output_url',
      category: 'Video Editing',
    },
  ];

  const resourceGroups = [
    { name: 'content', description: 'Generate, fetch, list, and delete AI-generated social content (shown above)' },
    { name: 'drafts', description: 'Manage saved content drafts before publishing' },
    { name: 'images', description: 'Generate standalone images' },
    { name: 'connections', description: 'Connect and manage linked social media accounts' },
    { name: 'publishing', description: 'Publish drafts to connected platforms, scheduled or immediate' },
    { name: 'brandProfile', description: 'Manage brand voice/profile settings used during generation' },
    { name: 'analytics', description: 'Retrieve performance analytics for published content' },
    { name: 'calendar', description: 'Content planning and scheduling calendar' },
    {
      name: 'video',
      description:
        'Produce, caption (Submagic/ZapCap), edit, and polish video, plus the AI storyboard/Veo generation pipeline and video drafts — see Video Editing Endpoints below',
    },
    { name: 'blog', description: 'Long-form blog content generation' },
    { name: 'autoGenerate', description: 'Automated recurring content generation' },
    { name: 'workspaces', description: 'Multi-tenant workspace management (since v2.0.0)' },
    { name: 'clients', description: 'Multi-tenant client/organization management (since v2.0.0)' },
    { name: 'agency', description: 'Multi-brand agency management (since v3.0.0)' },
    { name: 'customGuides', description: 'Visual brand guide management (since v3.0.0)' },
    { name: 'canvasEditor', description: 'Layered document/canvas editing (since v3.0.0)' },
    { name: 'utils', description: 'Miscellaneous helper operations' },
  ];

  const methodColors: Record<string, string> = {
    GET: 'bg-green-100 text-green-700',
    POST: 'bg-blue-100 text-blue-700',
    PUT: 'bg-yellow-100 text-yellow-700',
    DELETE: 'bg-red-100 text-red-700',
  };

  return (
    <div className="pb-12">
      {/* Header */}
      <div className="mb-16 pt-8">
        <Badge className="mb-6 px-3 py-1.5 text-xs font-semibold" style={{ backgroundColor: '#CD1B78' }}>
          API Reference
        </Badge>
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">API Reference</h1>
        <p className="text-xl md:text-2xl text-gray-600 mb-8 leading-relaxed max-w-3xl">
          Complete REST API documentation for URI Social SDK. All endpoints use JSON for requests
          and responses.
        </p>
      </div>

      {/* Base URL */}
      <Card className="mb-8 border-2 border-gray-100 hover:border-pink-200 shadow-sm transition-all duration-300">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold">Base URL</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-900 rounded-xl p-5 shadow-md">
            <code className="text-gray-100 font-mono text-base">https://api.urisocial.com</code>
          </div>
          <p className="text-base text-gray-600 mt-4 leading-relaxed">
            This is the SDK's default base URL — all requests must be made over HTTPS. You can
            override it via the <code className="text-sm bg-gray-100 px-1.5 py-0.5 rounded font-mono">baseUrl</code> (JS) /{' '}
            <code className="text-sm bg-gray-100 px-1.5 py-0.5 rounded font-mono">base_url</code> (Python) client option if needed.
          </p>
        </CardContent>
      </Card>

      {/* Authentication */}
      <Card className="mb-8 border-2 border-gray-100 hover:border-pink-200 shadow-sm transition-all duration-300">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold">Authentication</CardTitle>
          <CardDescription className="text-base text-gray-600 mt-2">
            Include your API key in the Authorization header
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Box sx={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '12px', overflow: 'hidden' }}>
            <Tabs
              value={authTab}
              onChange={(_, v) => setAuthTab(v)}
              sx={{
                borderBottom: '1px solid #E5E7EB',
                px: 2,
                '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '14px', minHeight: '48px' },
                '& .Mui-selected': { color: '#CD1B78' },
                '& .MuiTabs-indicator': { backgroundColor: '#CD1B78' },
              }}
            >
              <Tab label="cURL" value="curl" />
              <Tab label="JavaScript" value="javascript" />
              <Tab label="Python" value="python" />
            </Tabs>

            <Box sx={{ p: 3, backgroundColor: '#FAFAFA', position: 'relative' }}>
              <IconButton
                onClick={() => copyToClipboard(getAuthCode(), setCopiedAuth)}
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  color: copiedAuth ? '#10B981' : '#6B7280',
                  '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' }
                }}
              >
                {copiedAuth ? <Check size={18} /> : <Copy size={18} />}
              </IconButton>
              <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '14px', color: '#1a1a1a', whiteSpace: 'pre-wrap', paddingRight: '40px' }}>
                {getAuthCode()}
              </pre>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* Endpoints */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Content Endpoints</h2>
        <p className="text-base text-gray-600 mb-8 max-w-3xl">
          The core content-generation endpoints, shown here as the SDK's <code className="text-sm bg-gray-100 px-1.5 py-0.5 rounded font-mono">client.content</code> resource calls them.
        </p>
        <div className="space-y-5">
          {endpoints.map((endpoint, index) => (
            <Card key={index} className="border-2 border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all duration-300">
              <CardHeader className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Badge className={`${methodColors[endpoint.method]} font-semibold text-xs px-3 py-1`}>
                        {endpoint.method}
                      </Badge>
                      <code className="text-sm md:text-base font-mono text-gray-700 font-semibold">{endpoint.path}</code>
                    </div>
                    <CardDescription className="text-base text-gray-600 leading-relaxed">
                      {endpoint.description}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="ml-4 border-2 text-xs font-semibold px-3 py-1">
                    {endpoint.category}
                  </Badge>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>

      {/* Video Editing Endpoints */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">Video Editing Endpoints</h2>
        <p className="text-base text-gray-600 mb-4 max-w-3xl">
          The production, Submagic, and ZapCap endpoints below are shown here as the SDK's{' '}
          <code className="text-sm bg-gray-100 px-1.5 py-0.5 rounded font-mono">client.video</code> resource calls
          them. Uploads are sent as <code className="text-sm bg-gray-100 px-1.5 py-0.5 rounded font-mono">multipart/form-data</code>
          , not JSON.
        </p>
        <Card className="mb-6 border-2 border-pink-100 bg-pink-50/40">
          <CardContent className="p-5">
            <p className="text-sm text-gray-700 leading-relaxed">
              <strong className="text-gray-900">Billing:</strong> produce-video, submagic-produce, and
              zapcap-produce are charged{' '}
              <code className="text-xs bg-white px-1.5 py-0.5 rounded font-mono border">
                ceil(duration_seconds / 60) × credits_per_minute
              </code>{' '}
              — charged before the job is submitted for processing, and refunded automatically if the job
              later fails (not for bad uploads). The rate is admin-configurable, not a fixed constant — always
              read it from <code className="text-xs bg-white px-1.5 py-0.5 rounded font-mono border">GET /social-media/video-editing/pricing</code>{' '}
              rather than hard-coding it. Every produce response includes a{' '}
              <code className="text-xs bg-white px-1.5 py-0.5 rounded font-mono border">billing</code> object with
              the exact charge.
            </p>
          </CardContent>
        </Card>
        <div className="space-y-5">
          {videoEndpoints.map((endpoint, index) => (
            <Card
              key={index}
              className="border-2 border-gray-100 hover:border-pink-200 hover:shadow-lg transition-all duration-300"
            >
              <CardHeader className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <Badge className={`${methodColors[endpoint.method]} font-semibold text-xs px-3 py-1`}>
                        {endpoint.method}
                      </Badge>
                      <code className="text-sm md:text-base font-mono text-gray-700 font-semibold">{endpoint.path}</code>
                    </div>
                    <CardDescription className="text-base text-gray-600 leading-relaxed">
                      {endpoint.description}
                    </CardDescription>
                  </div>
                  <Badge variant="outline" className="ml-4 border-2 text-xs font-semibold px-3 py-1">
                    {endpoint.category}
                  </Badge>
                </div>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>

      {/* SDK Resources */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-3">SDK Resources</h2>
        <p className="text-base text-gray-600 mb-8 max-w-3xl">
          Beyond content generation, the SDK exposes these resources as <code className="text-sm bg-gray-100 px-1.5 py-0.5 rounded font-mono">client.&lt;resource&gt;</code> (JS/TS) or{' '}
          <code className="text-sm bg-gray-100 px-1.5 py-0.5 rounded font-mono">client.&lt;resource&gt;</code> (Python, snake_case) — each maps to its own set of REST endpoints under the hood.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resourceGroups.map((resource) => (
            <Card key={resource.name} className="border-2 border-gray-100 hover:border-pink-200 transition-all duration-300">
              <CardContent className="p-5">
                <code className="text-sm font-mono font-semibold block mb-1.5" style={{ color: '#CD1B78' }}>
                  client.{resource.name}
                </code>
                <p className="text-gray-600 text-sm leading-snug">{resource.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Rate Limiting */}
      <Card className="mb-16 border-2 border-orange-200 bg-orange-50 shadow-sm">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500 flex items-center justify-center">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <CardTitle className="text-2xl font-bold">Rate Limiting</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-base text-gray-700 mb-5 leading-relaxed">
            Requests are throttled hourly and daily by plan, and AI-generation actions also draw down a
            monthly credit quota. See the <Link href="/docs/rate-limiting" className="font-semibold underline" style={{ color: '#CD1B78' }}>Rate Limiting</Link> page for the full breakdown by tier.
          </p>
          <p className="text-base text-gray-600 mt-5 leading-relaxed">
            Rate limit information is included in response headers: <code className="text-xs bg-white px-2 py-1 rounded font-mono">X-RateLimit-Limit</code> and <code className="text-xs bg-white px-2 py-1 rounded font-mono">X-RateLimit-Remaining</code>
          </p>
        </CardContent>
      </Card>

      {/* Error Codes */}
      <Card className="border-2 border-gray-100 hover:border-pink-200 shadow-sm transition-all duration-300">
        <CardHeader className="pb-4">
          <CardTitle className="text-2xl font-bold">Error Codes</CardTitle>
          <CardDescription className="text-base text-gray-600 mt-2">Standard HTTP status codes are used</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { code: '200', desc: 'OK - Request succeeded' },
              { code: '201', desc: 'Created - Resource created successfully' },
              { code: '400', desc: 'Bad Request - Invalid parameters' },
              { code: '401', desc: 'Unauthorized - Invalid or missing API key' },
              { code: '403', desc: 'Forbidden - Insufficient permissions' },
              { code: '404', desc: 'Not Found - Resource not found' },
              { code: '429', desc: 'Too Many Requests - Rate limit exceeded' },
              { code: '500', desc: 'Internal Server Error - Something went wrong' },
            ].map((error) => (
              <div key={error.code} className="flex items-start gap-4 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <code className="text-base font-mono font-bold text-gray-900 min-w-[70px] px-3 py-1 bg-gray-100 rounded">
                  {error.code}
                </code>
                <span className="text-base text-gray-700 leading-relaxed">{error.desc}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
