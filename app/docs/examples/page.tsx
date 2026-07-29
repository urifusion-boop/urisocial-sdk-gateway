'use client';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Code, ArrowRight, Copy, Check } from 'lucide-react';
import Link from 'next/link';
import { Box, Tab, Tabs, IconButton } from '@mui/material';
import { useState } from 'react';

export default function ExamplesPage() {
  const [quickStartTab, setQuickStartTab] = useState('javascript');
  const [copiedQuickStart, setCopiedQuickStart] = useState(false);
  const [copiedReact, setCopiedReact] = useState(false);

  const getQuickStartCode = () => {
    if (quickStartTab === 'javascript') {
      return `import { URISocial } from '@urisocial/sdk';

const client = new URISocial({
  apiKey: process.env.URISOCIAL_API_KEY
});

async function generatePost() {
  const content = await client.content.generate({
    seedContent: 'Hello from URI Social SDK! 🚀',
    platforms: ['instagram', 'facebook'],
    referenceImage: 'https://example.com/image.jpg'
  });

  console.log('Generated content:', content);
}

generatePost();`;
    }
    return `from urisocial import URISocial
import os

client = URISocial(
    api_key=os.environ.get('URISOCIAL_API_KEY')
)

def generate_post():
    content = client.content.generate(
        seed_content='Hello from URI Social SDK! 🚀',
        platforms=['instagram', 'facebook'],
        reference_image='https://example.com/image.jpg'
    )

    print('Generated content:', content)

generate_post()`;
  };

  const reactCode = `import { useState } from 'react';
import { useContentGeneration } from '@urisocial/react';

export default function ContentGeneratorForm() {
  const [seedContent, setSeedContent] = useState('');
  const [platforms, setPlatforms] = useState(['instagram', 'facebook']);
  const { content, isGenerating, error, generate } = useContentGeneration();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await generate({ seedContent, platforms });
    } catch {
      // error is already available via the hook's "error" value
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <textarea
        value={seedContent}
        onChange={(e) => setSeedContent(e.target.value)}
        placeholder="Describe what you want to generate..."
        className="w-full p-3 border rounded"
        rows={4}
      />

      <div className="flex gap-2">
        {['instagram', 'facebook', 'twitter', 'linkedin', 'tiktok'].map(platform => (
          <label key={platform} className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={platforms.includes(platform)}
              onChange={(e) => {
                if (e.target.checked) {
                  setPlatforms([...platforms, platform]);
                } else {
                  setPlatforms(platforms.filter(p => p !== platform));
                }
              }}
            />
            {platform}
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={isGenerating || !seedContent}
        className="px-4 py-2 bg-pink-600 text-white rounded disabled:opacity-50"
      >
        {isGenerating ? 'Generating...' : 'Generate Content'}
      </button>

      {error && <p className="text-red-600">Error: {error.message}</p>}
      {content && <pre className="text-sm bg-gray-50 p-3 rounded">{JSON.stringify(content, null, 2)}</pre>}
    </form>
  );
}`;

  const copyToClipboard = async (text: string, setter: (value: boolean) => void) => {
    await navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  return (
    <div className="pb-10">
      {/* Header */}
      <div className="mb-12 pt-6">
        <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-4 leading-tight tracking-tight">
          Code Examples
        </h1>
        <p className="text-base md:text-lg text-gray-600 mb-6 leading-relaxed">
          Real-world code examples to help you integrate URI Social SDK into your application.
        </p>
      </div>

      {/* Quick Start Example */}
      <Card className="mb-8 !ring-1 !ring-gray-100 hover:!ring-pink-200 bg-white shadow-sm hover:shadow-md transition-all duration-200">
        <CardHeader className="pb-3.5">
          <CardTitle className="text-xl font-semibold">Quick Start - Generate Content for Multiple Platforms</CardTitle>
          <CardDescription className="text-gray-600 text-[14px] mt-0.5">
            Generate content for Instagram and Facebook simultaneously from a single seed description
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <Box sx={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '12px', overflow: 'hidden' }}>
            <Tabs
              value={quickStartTab}
              onChange={(_, v) => setQuickStartTab(v)}
              sx={{
                borderBottom: '1px solid #E5E7EB',
                px: 2,
                '& .MuiTab-root': { textTransform: 'none', fontWeight: 600, fontSize: '14px', minHeight: '48px' },
                '& .Mui-selected': { color: '#CD1B78' },
                '& .MuiTabs-indicator': { backgroundColor: '#CD1B78' },
              }}
            >
              <Tab label="JavaScript" value="javascript" />
              <Tab label="Python" value="python" />
            </Tabs>

            <Box sx={{ p: 3, backgroundColor: '#FAFAFA', position: 'relative' }}>
              <IconButton
                onClick={() => copyToClipboard(getQuickStartCode(), setCopiedQuickStart)}
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  color: copiedQuickStart ? '#10B981' : '#6B7280',
                  '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' }
                }}
              >
                {copiedQuickStart ? <Check size={18} /> : <Copy size={18} />}
              </IconButton>
              <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '14px', color: '#1a1a1a', whiteSpace: 'pre-wrap', paddingRight: '40px' }}>
                {getQuickStartCode()}
              </pre>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* React Integration */}
      <Card className="mb-8 !ring-1 !ring-gray-100 hover:!ring-pink-200 bg-white shadow-sm hover:shadow-md transition-all duration-200">
        <CardHeader className="pb-3.5">
          <CardTitle className="text-xl font-semibold">React Integration</CardTitle>
          <CardDescription className="text-gray-600 text-[14px] mt-0.5">
            Using @urisocial/react's useContentGeneration hook to build a content generator form
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <Box sx={{ backgroundColor: '#fff', border: '1px solid #E5E7EB', borderRadius: '12px', overflow: 'hidden' }}>
            <Box sx={{ p: 3, backgroundColor: '#FAFAFA', position: 'relative' }}>
              <IconButton
                onClick={() => copyToClipboard(reactCode, setCopiedReact)}
                sx={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  color: copiedReact ? '#10B981' : '#6B7280',
                  '&:hover': { backgroundColor: 'rgba(0,0,0,0.05)' }
                }}
              >
                {copiedReact ? <Check size={18} /> : <Copy size={18} />}
              </IconButton>
              <pre style={{ margin: 0, fontFamily: 'monospace', fontSize: '14px', color: '#1a1a1a', whiteSpace: 'pre-wrap', paddingRight: '40px' }}>
                {reactCode}
              </pre>
            </Box>
          </Box>
        </CardContent>
      </Card>

      {/* More Examples */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-5">More Examples</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: 'Webhook Setup',
              description: 'Configure webhooks for real-time event notifications',
              href: '/docs/api/webhooks',
            },
            {
              title: 'Rate Limiting',
              description: 'Understand plan limits and handle 429 responses',
              href: '/docs/rate-limiting',
            },
            {
              title: 'Error Handling',
              description: 'Handle SDK error classes gracefully',
              href: '/docs/errors',
            },
            {
              title: 'Best Practices',
              description: 'Production-ready patterns for the SDK',
              href: '/docs/best-practices',
            },
          ].map((example) => (
            <Link key={example.href} href={example.href}>
              <Card className="h-full !ring-1 !ring-gray-100 hover:!ring-pink-200 hover:shadow-sm transition-all duration-200 cursor-pointer group bg-white">
                <CardHeader className="p-5">
                  <CardTitle className="text-lg font-semibold flex items-center justify-between mb-1.5 group-hover:text-pink-700 transition-colors">
                    {example.title}
                    <ArrowRight className="h-4 w-4 text-gray-400 group-hover:text-pink-600 transition-all duration-200 group-hover:translate-x-0.5" />
                  </CardTitle>
                  <CardDescription className="text-[15px] text-gray-600 leading-snug">{example.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* GitHub Repository CTA */}
      <Card className="!ring-1 !ring-pink-100 bg-pink-50 shadow-sm">
        <CardContent className="p-8 text-center">
          <div className="w-14 h-14 rounded-xl mx-auto mb-5 flex items-center justify-center shadow-md" style={{ backgroundColor: '#CD1B78' }}>
            <Code className="w-7 h-7 text-white" />
          </div>
          <h3 className="text-2xl font-semibold text-gray-900 mb-3">Full Example Repository</h3>
          <p className="text-[15px] text-gray-600 mb-6 max-w-2xl mx-auto leading-relaxed">
            Check out the SDK's GitHub repository for the source code, its own example projects, and full API types.
          </p>
          <Button asChild size="lg" className="h-11 px-7 text-[15px] font-semibold shadow-md hover:shadow-lg transition-all" style={{ backgroundColor: '#CD1B78', color: 'white' }}>
            <a href="https://github.com/uri-social/urisocial-sdk" target="_blank" rel="noopener noreferrer">
              <Code className="mr-2 h-4 w-4" />
              View on GitHub
            </a>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
