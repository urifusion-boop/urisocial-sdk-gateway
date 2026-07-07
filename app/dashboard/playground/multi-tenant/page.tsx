'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Users, UserPlus, FileText, Layers, CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface EndUser {
  end_user_id: string;
  external_user_id: string;
  email?: string;
  name?: string;
  brand_profile_id?: string;
  created_at: string;
}

interface BrandProfile {
  brand_name?: string;
  industry?: string;
  target_audience?: string;
  brand_voice?: string;
}

export default function MultiTenantTestPage() {
  const [apiKey, setApiKey] = useState('');
  const [externalUserId, setExternalUserId] = useState('');
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [endUsers, setEndUsers] = useState<EndUser[]>([]);
  const [selectedEndUser, setSelectedEndUser] = useState<string | null>(null);

  // Brand profile form
  const [brandName, setBrandName] = useState('');
  const [industry, setIndustry] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [brandVoice, setBrandVoice] = useState('');

  // Content generation
  const [contentTopic, setContentTopic] = useState('');
  const [generatedContent, setGeneratedContent] = useState<any>(null);

  const handleOnboardUser = async () => {
    if (!apiKey || !externalUserId) {
      setError('API Key and External User ID are required');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      // Call the brand profile endpoint with X-End-User-ID header
      const response = await fetch('https://api.urisocial.com/api/social-media-manager/brand-profile', {
        method: 'GET',
        headers: {
          'X-API-Key': apiKey,
          'X-End-User-ID': externalUserId,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to onboard user');
      }

      setResult({
        message: 'User onboarded successfully!',
        data: data,
        status: 'success',
      });

      // Refresh end users list
      await fetchEndUsers();
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateBrandProfile = async () => {
    if (!apiKey || !selectedEndUser) {
      setError('API Key and End User selection are required');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('https://api.urisocial.com/api/social-media-manager/brand-profile', {
        method: 'POST',
        headers: {
          'X-API-Key': apiKey,
          'X-End-User-ID': selectedEndUser,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          brand_name: brandName,
          industry: industry,
          target_audience: targetAudience,
          brand_voice: brandVoice,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to create brand profile');
      }

      setResult({
        message: 'Brand profile created successfully!',
        data: data,
        status: 'success',
      });

      // Clear form
      setBrandName('');
      setIndustry('');
      setTargetAudience('');
      setBrandVoice('');
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateContent = async () => {
    if (!apiKey || !selectedEndUser || !contentTopic) {
      setError('API Key, End User, and Topic are required');
      return;
    }

    setLoading(true);
    setError(null);
    setGeneratedContent(null);

    try {
      const response = await fetch('https://api.urisocial.com/api/social-media-manager/generate-content', {
        method: 'POST',
        headers: {
          'X-API-Key': apiKey,
          'X-End-User-ID': selectedEndUser,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          topic: contentTopic,
          platform: 'instagram',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Failed to generate content');
      }

      setGeneratedContent(data);
      setResult({
        message: 'Content generated successfully!',
        status: 'success',
      });
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const fetchEndUsers = async () => {
    // This would call a backend endpoint to list all end-users for this SDK client
    // For now, we'll simulate it
    setEndUsers([]);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center">
              <Layers className="w-6 h-6 text-white" />
            </div>
            <div>
              <CardTitle className="text-2xl">Multi-Tenant SDK Testing Playground</CardTitle>
              <CardDescription>
                Complete end-to-end testing environment for SDK client architecture, end-user onboarding, and data isolation
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Complete User Flow Explanation */}
      <Card className="bg-white border-2 border-indigo-200">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <span className="text-2xl">📖</span>
            Complete User Flow: Your App → URI Social SDK
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Visual Flow Diagram */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-6">
            <h3 className="font-bold text-sm mb-4 text-blue-900">🔄 Real-World Integration Flow</h3>
            <div className="space-y-4">
              {/* Step 1 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  1
                </div>
                <div>
                  <p className="font-semibold text-sm">End-User Signs Up in Your App</p>
                  <p className="text-xs text-gray-600 mt-1">
                    User creates account in <strong>YourSaaS.com</strong> → You assign them ID: <code className="bg-gray-100 px-1 rounded">user_12345</code>
                  </p>
                </div>
              </div>

              {/* Step 2 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                  2
                </div>
                <div>
                  <p className="font-semibold text-sm">User Completes Brand Onboarding in Your App</p>
                  <p className="text-xs text-gray-600 mt-1">
                    Your app shows brand setup form → User enters: Brand Name, Industry, Voice, etc.
                  </p>
                  <div className="mt-2 bg-white border border-gray-200 rounded p-2 text-xs font-mono">
                    <span className="text-gray-500">// Your app calls URI Social SDK</span><br/>
                    <span className="text-purple-600">const</span> client = <span className="text-purple-600">new</span> URISocial({'{'}<br/>
                    &nbsp;&nbsp;apiKey: <span className="text-green-600">'your_api_key'</span>,<br/>
                    &nbsp;&nbsp;endUserId: <span className="text-green-600">'user_12345'</span> <span className="text-gray-500">// Your user's ID</span><br/>
                    {'}'});<br/>
                    <span className="text-purple-600">await</span> client.brandProfile.<span className="text-blue-600">update</span>({'{'}...data{'}'});
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center font-bold text-sm">
                  3
                </div>
                <div>
                  <p className="font-semibold text-sm">URI Social Stores Profile (Isolated per User)</p>
                  <p className="text-xs text-gray-600 mt-1">
                    ✅ Profile saved for <code className="bg-gray-100 px-1 rounded">user_12345</code> only<br/>
                    🔒 Other users cannot see this data
                  </p>
                </div>
              </div>

              {/* Step 4 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-600 text-white flex items-center justify-center font-bold text-sm">
                  4
                </div>
                <div>
                  <p className="font-semibold text-sm">User Generates Content in Your App</p>
                  <p className="text-xs text-gray-600 mt-1">
                    User clicks "Generate Post" → Your app calls SDK with their ID
                  </p>
                  <div className="mt-2 bg-white border border-gray-200 rounded p-2 text-xs font-mono">
                    <span className="text-purple-600">await</span> client.content.<span className="text-blue-600">generate</span>({'{'}<br/>
                    &nbsp;&nbsp;topic: <span className="text-green-600">'Summer product launch'</span>,<br/>
                    &nbsp;&nbsp;platforms: [<span className="text-green-600">'instagram'</span>]<br/>
                    {'}'});<br/>
                    <span className="text-gray-500">// ✅ Uses user_12345's brand profile automatically</span>
                  </div>
                </div>
              </div>

              {/* Step 5 */}
              <div className="flex items-start gap-3">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-orange-600 text-white flex items-center justify-center font-bold text-sm">
                  5
                </div>
                <div>
                  <p className="font-semibold text-sm">User Updates Profile Later</p>
                  <p className="text-xs text-gray-600 mt-1">
                    User goes to settings, changes brand name → Your app calls update endpoint again
                  </p>
                  <div className="mt-2 bg-white border border-gray-200 rounded p-2 text-xs font-mono">
                    <span className="text-purple-600">await</span> client.brandProfile.<span className="text-blue-600">update</span>({'{'}<br/>
                    &nbsp;&nbsp;brand_name: <span className="text-green-600">'New Brand Name'</span><br/>
                    {'}'});<br/>
                    <span className="text-gray-500">// ✅ Future content uses updated profile</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Testing This Flow */}
          <div className="bg-yellow-50 border-2 border-yellow-300 rounded-lg p-4">
            <h3 className="font-bold text-sm mb-2 text-yellow-900 flex items-center gap-2">
              <span className="text-xl">🧪</span>
              Test This Entire Flow Below (Tabs 1-4)
            </h3>
            <div className="space-y-2 text-xs text-yellow-800">
              <p>
                <strong>Tab 1 "Onboard User":</strong> Simulates step 1 (user signup) - Quick test with just ID
              </p>
              <p>
                <strong>Tab 2 "Full Onboarding":</strong> Simulates step 2 (complete brand setup) - Use templates for instant realistic data
              </p>
              <p>
                <strong>Tab 3 "Brand Profile":</strong> Simulates step 5 (profile updates) - Modify existing user's profile
              </p>
              <p>
                <strong>Tab 4 "Generate Content":</strong> Simulates step 4 (content generation) - See brand profile in action
              </p>
            </div>
          </div>

          {/* Key Benefits */}
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <div className="text-2xl mb-2">🔒</div>
              <p className="font-semibold text-xs text-green-900">Data Isolation</p>
              <p className="text-xs text-green-700 mt-1">Each user only sees their own brand profile and content</p>
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <div className="text-2xl mb-2">⚡</div>
              <p className="font-semibold text-xs text-blue-900">Zero Setup</p>
              <p className="text-xs text-blue-700 mt-1">No database required - URI Social manages all user data for you</p>
            </div>
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
              <div className="text-2xl mb-2">🎯</div>
              <p className="font-semibold text-xs text-purple-900">Brand Context</p>
              <p className="text-xs text-purple-700 mt-1">All content automatically personalized to each user's brand</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* API Key Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Configuration</CardTitle>
          <CardDescription>Enter your SDK Gateway API key to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="apiKey">API Key</Label>
            <Input
              id="apiKey"
              type="password"
              placeholder="sk_live_..."
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <p className="text-xs text-gray-500">
              Get your API key from the <a href="/dashboard/keys" className="text-blue-600 hover:underline">API Keys</a> page
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Testing Tabs */}
      <Tabs defaultValue="onboard" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="onboard" className="text-xs">
            <UserPlus className="w-4 h-4 mr-2" />
            <div className="flex flex-col items-start">
              <span>1️⃣ Onboard User</span>
              <span className="text-[10px] text-gray-500 font-normal">Quick ID test</span>
            </div>
          </TabsTrigger>
          <TabsTrigger value="full-onboarding" className="text-xs">
            <Users className="w-4 h-4 mr-2" />
            <div className="flex flex-col items-start">
              <span>2️⃣ Full Onboarding</span>
              <span className="text-[10px] text-gray-500 font-normal">Complete setup</span>
            </div>
          </TabsTrigger>
          <TabsTrigger value="brand" className="text-xs">
            <FileText className="w-4 h-4 mr-2" />
            <div className="flex flex-col items-start">
              <span>3️⃣ Update Profile</span>
              <span className="text-[10px] text-gray-500 font-normal">Modify existing</span>
            </div>
          </TabsTrigger>
          <TabsTrigger value="content" className="text-xs">
            <Layers className="w-4 h-4 mr-2" />
            <div className="flex flex-col items-start">
              <span>4️⃣ Test Content</span>
              <span className="text-[10px] text-gray-500 font-normal">Generate post</span>
            </div>
          </TabsTrigger>
        </TabsList>

        {/* Onboard End-User Tab */}
        <TabsContent value="onboard">
          <Card>
            <CardHeader>
              <CardTitle>Onboard New End-User</CardTitle>
              <CardDescription>
                Simulate onboarding a new user in your application. This will auto-create the SDK client profile and end-user record.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="externalUserId">External User ID *</Label>
                <Input
                  id="externalUserId"
                  placeholder="user_123"
                  value={externalUserId}
                  onChange={(e) => setExternalUserId(e.target.value)}
                />
                <p className="text-xs text-gray-500">Your application's user ID</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="name">Name (Optional)</Label>
                <Input
                  id="name"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <Button
                onClick={handleOnboardUser}
                disabled={loading || !apiKey || !externalUserId}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Onboarding...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4 mr-2" />
                    Onboard User
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Full Onboarding Flow Tab */}
        <TabsContent value="full-onboarding">
          <Card>
            <CardHeader>
              <CardTitle>Full Onboarding Simulator</CardTitle>
              <CardDescription>
                Experience the complete brand setup flow your end-users will go through. Pre-filled with sample data for quick testing.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullOnboardUser">End User ID *</Label>
                <Input
                  id="fullOnboardUser"
                  placeholder="demo_user_001"
                  value={selectedEndUser || ''}
                  onChange={(e) => setSelectedEndUser(e.target.value)}
                />
              </div>

              {/* Quick Fill Presets */}
              <div className="space-y-2">
                <Label>Quick Fill Templates</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBrandName('TechFlow AI');
                      setIndustry('Technology');
                      setTargetAudience('Tech professionals, developers, and AI enthusiasts');
                      setBrandVoice('Professional yet approachable, data-driven, innovative');
                    }}
                    className="text-xs"
                  >
                    🚀 Tech Startup
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBrandName('StyleVibe');
                      setIndustry('Fashion');
                      setTargetAudience('Young professionals 25-35, fashion-forward, urban lifestyle');
                      setBrandVoice('Trendy, bold, confident, Gen Z slang');
                    }}
                    className="text-xs"
                  >
                    👗 Fashion Brand
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setBrandName('The Urban Kitchen');
                      setIndustry('Food & Beverage');
                      setTargetAudience('Food lovers, families, health-conscious millennials');
                      setBrandVoice('Warm, inviting, passionate about food, community-focused');
                    }}
                    className="text-xs"
                  >
                    🍽️ Restaurant
                  </Button>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
                <h4 className="font-semibold text-sm text-blue-900">Complete Brand Profile</h4>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label htmlFor="fullBrandName" className="text-xs">Brand Name</Label>
                    <Input
                      id="fullBrandName"
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="fullIndustry" className="text-xs">Industry</Label>
                    <Input
                      id="fullIndustry"
                      value={industry}
                      onChange={(e) => setIndustry(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullTargetAudience" className="text-xs">Target Audience</Label>
                  <Input
                    id="fullTargetAudience"
                    value={targetAudience}
                    onChange={(e) => setTargetAudience(e.target.value)}
                    className="text-sm"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="fullBrandVoice" className="text-xs">Brand Voice</Label>
                  <Input
                    id="fullBrandVoice"
                    value={brandVoice}
                    onChange={(e) => setBrandVoice(e.target.value)}
                    className="text-sm"
                  />
                </div>

                <p className="text-xs text-blue-700">
                  💡 <strong>Tip:</strong> Click a template above to auto-fill with realistic data, or customize manually.
                </p>
              </div>

              <Button
                onClick={handleCreateBrandProfile}
                disabled={loading || !apiKey || !selectedEndUser}
                className="w-full"
                style={{ backgroundColor: '#0A66C2', color: '#fff' }}
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Creating Full Profile...
                  </>
                ) : (
                  <>
                    <Users className="w-4 h-4 mr-2" />
                    Create Complete Brand Profile
                  </>
                )}
              </Button>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                <p className="text-xs text-gray-600 leading-relaxed">
                  <strong>What happens:</strong> This creates a comprehensive brand profile for the end-user,
                  simulating what would happen when a user completes the full onboarding flow in your application.
                  All data is isolated to this specific end-user ID.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Update Profile Tab */}
        <TabsContent value="brand">
          <Card>
            <CardHeader>
              <CardTitle>Update Brand Profile</CardTitle>
              <CardDescription>
                Modify an existing user's brand profile (simulates user editing settings in your app). If profile doesn't exist, it will be created.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="selectedEndUser">End User ID *</Label>
                <Input
                  id="selectedEndUser"
                  placeholder="user_123"
                  value={selectedEndUser || ''}
                  onChange={(e) => setSelectedEndUser(e.target.value)}
                />
                <p className="text-xs text-gray-500">The external user ID to create profile for</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="brandName">Brand Name</Label>
                <Input
                  id="brandName"
                  placeholder="My Awesome Brand"
                  value={brandName}
                  onChange={(e) => setBrandName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Input
                  id="industry"
                  placeholder="Technology, Fashion, etc."
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetAudience">Target Audience</Label>
                <Input
                  id="targetAudience"
                  placeholder="Young professionals, Students, etc."
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="brandVoice">Brand Voice</Label>
                <Input
                  id="brandVoice"
                  placeholder="Professional, Casual, Humorous, etc."
                  value={brandVoice}
                  onChange={(e) => setBrandVoice(e.target.value)}
                />
              </div>

              <Button
                onClick={handleCreateBrandProfile}
                disabled={loading || !apiKey || !selectedEndUser}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Updating...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 mr-2" />
                    Update Brand Profile
                  </>
                )}
              </Button>
              <p className="text-xs text-gray-500 text-center">
                💡 This will update the profile if it exists, or create it if it doesn't (simulates your app's settings page)
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Generate Content Tab */}
        <TabsContent value="content">
          <Card>
            <CardHeader>
              <CardTitle>Generate Content</CardTitle>
              <CardDescription>
                Generate content for a specific end-user to test data isolation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contentEndUser">End User ID *</Label>
                <Input
                  id="contentEndUser"
                  placeholder="user_123"
                  value={selectedEndUser || ''}
                  onChange={(e) => setSelectedEndUser(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="contentTopic">Content Topic *</Label>
                <Input
                  id="contentTopic"
                  placeholder="Summer product launch"
                  value={contentTopic}
                  onChange={(e) => setContentTopic(e.target.value)}
                />
              </div>

              <Button
                onClick={handleGenerateContent}
                disabled={loading || !apiKey || !selectedEndUser || !contentTopic}
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Layers className="w-4 h-4 mr-2" />
                    Generate Content
                  </>
                )}
              </Button>

              {generatedContent && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-semibold mb-2">Generated Content:</h4>
                  <pre className="text-sm overflow-auto">
                    {JSON.stringify(generatedContent, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Results Display */}
      {error && (
        <Alert variant="destructive">
          <XCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && result.status === 'success' && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            {result.message}
          </AlertDescription>
        </Alert>
      )}

      {result && result.data && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Response Data</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="text-sm bg-gray-50 p-4 rounded-lg overflow-auto">
              {JSON.stringify(result.data, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}

      {/* Testing Instructions */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="text-lg">Testing Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex gap-2">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
              1
            </div>
            <div>
              <strong>Onboard a user:</strong> Enter an external user ID (e.g., "user_123") and click "Onboard User". This simulates a user signing up in your application.
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
              2
            </div>
            <div>
              <strong>Create brand profile:</strong> Use the same external user ID to create a brand profile. This data is isolated to that specific end-user.
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
              3
            </div>
            <div>
              <strong>Generate content:</strong> Generate content for the end-user to verify data isolation. Each end-user sees only their own data.
            </div>
          </div>
          <div className="flex gap-2">
            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold">
              4
            </div>
            <div>
              <strong>Test isolation:</strong> Repeat with different external user IDs to verify that data is properly isolated between end-users.
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
