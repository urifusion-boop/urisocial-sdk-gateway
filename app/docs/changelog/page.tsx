import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Plus, Bug, Zap, Shield } from 'lucide-react';

export default function ChangelogPage() {
  const releases = [
    {
      version: '3.2.0',
      isNew: true,
      changes: [
        { type: 'feature', text: 'Video Editing: client.video.produceVideo() — full AI production pipeline (cuts, zooms, sound effects, captions, hook text), billed per minute of video and refunded automatically on job failure' },
        { type: 'feature', text: 'Video Editing: client.video.submagicProduce() and client.video.zapcapProduce() — AI captioning pipelines with magic zooms, b-roll, and background music' },
        { type: 'feature', text: 'client.video.getPricing() — the video-editing credit rate is admin-configurable server-side, not a fixed constant' },
        { type: 'fix', text: 'client.video methods now send real multipart file uploads and correct field names matching the actual backend endpoints (previously sent JSON shapes the API never accepted)' },
        { type: 'fix', text: 'Python SDK: added real multipart/form-data upload support (brandProfile.upload_logo() and friends previously raised NotImplementedError)' },
      ],
    },
    {
      version: '3.1.0',
      changes: [
        { type: 'feature', text: 'Multi-tenant end-user support: setEndUserId() isolates brand profiles per end-user for SaaS platforms built on URI Social' },
        { type: 'feature', text: 'Agency resource for multi-brand agency management' },
        { type: 'feature', text: 'Custom Guides resource for visual brand guide management' },
        { type: 'feature', text: 'Canvas Editor resource for layered document/canvas editing' },
      ],
    },
    {
      version: '2.0.0',
      changes: [
        { type: 'feature', text: 'Multi-tenant workspace support: setWorkspaceId() and the workspaces / clients resources' },
        { type: 'feature', text: 'Per-request workspace overrides on content generation, image generation, and publish requests' },
      ],
    },
    {
      version: '1.x',
      changes: [
        { type: 'feature', text: 'Core SDK: content generation, drafts, images, connections, publishing, brand profile, analytics, calendar, video, blog, and auto-generate resources' },
        { type: 'feature', text: 'Automatic retry with exponential backoff for rate-limited and server-error responses' },
      ],
    },
  ];

  const getChangeIcon = (type: string) => {
    switch (type) {
      case 'feature':
        return <Plus className="w-4 h-4 text-green-600" />;
      case 'fix':
        return <Bug className="w-4 h-4 text-red-600" />;
      case 'improvement':
        return <Zap className="w-4 h-4 text-blue-600" />;
      case 'security':
        return <Shield className="w-4 h-4 text-purple-600" />;
      case 'breaking':
        return <Sparkles className="w-4 h-4 text-orange-600" />;
      default:
        return null;
    }
  };

  const getChangeBadge = (type: string) => {
    const badges: Record<string, { label: string; className: string }> = {
      feature: { label: 'New', className: 'bg-green-100 text-green-700 border-green-200' },
      fix: { label: 'Fix', className: 'bg-red-100 text-red-700 border-red-200' },
      improvement: { label: 'Improved', className: 'bg-blue-100 text-blue-700 border-blue-200' },
      security: { label: 'Security', className: 'bg-purple-100 text-purple-700 border-purple-200' },
      breaking: { label: 'Breaking', className: 'bg-orange-100 text-orange-700 border-orange-200' },
    };

    const badge = badges[type];
    return (
      <Badge className={`${badge.className} text-[11px] font-semibold px-2 py-0.5`} variant="outline">
        {badge.label}
      </Badge>
    );
  };

  return (
    <div className="pb-10">
      {/* Header */}
      <div className="mb-12 pt-6">
        <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 mb-4 leading-tight tracking-tight">
          Changelog
        </h1>
        <p className="text-base md:text-lg text-gray-600 mb-6 leading-relaxed">
          Stay up to date with the latest features, improvements, and bug fixes to URI Social SDK.
        </p>
      </div>

      {/* Releases */}
      <div className="space-y-6 mb-12">
        {releases.map((release) => (
          <Card
            key={release.version}
            className={
              release.isNew
                ? '!ring-2 !ring-pink-200 bg-white shadow-md hover:shadow-lg transition-all duration-200'
                : '!ring-1 !ring-gray-100 bg-white shadow-sm hover:!ring-pink-200 hover:shadow-md transition-all duration-200'
            }
          >
            <CardHeader className="pb-4">
              <div className="flex items-center gap-3">
                <CardTitle className="text-2xl font-semibold text-gray-900">v{release.version}</CardTitle>
                {release.isNew && (
                  <Badge className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm" style={{ backgroundColor: '#CD1B78' }}>
                    <Sparkles className="w-3.5 h-3.5" />
                    Latest
                  </Badge>
                )}
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              <ul className="space-y-2.5">
                {release.changes.map((change, index) => (
                  <li key={index} className="flex items-start gap-3 p-2.5 rounded-md hover:bg-gray-50 transition-colors">
                    <div className="mt-0.5 flex-shrink-0">
                      {getChangeIcon(change.type)}
                    </div>
                    <div className="flex-1 flex items-center justify-between gap-3">
                      <span className="text-[15px] text-gray-700 leading-snug">{change.text}</span>
                      <div className="flex-shrink-0">
                        {getChangeBadge(change.type)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

    </div>
  );
}
