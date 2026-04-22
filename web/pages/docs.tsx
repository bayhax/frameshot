import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import Header from '../components/Header';
import CodeBlock from '../components/SimpleCodeBlock';

const API_BASE = 'https://frameshot-processor.vod-mates.workers.dev';

// ============ Nav sections ============
const navSections = [
  {
    title: 'Getting Started',
    items: [
      { id: 'authentication', label: 'Authentication' },
      { id: 'base-url', label: 'Base URL' },
    ],
  },
  {
    title: 'Extract',
    items: [
      { id: 'extract-frame', label: 'POST /api/v1/extract' },
    ],
  },
  {
    title: 'Usage',
    items: [
      { id: 'get-usage', label: 'GET /api/v1/usage' },
    ],
  },
  {
    title: 'Key Management',
    items: [
      { id: 'request-code', label: 'POST /api/v1/keys/request' },
      { id: 'create-key', label: 'POST /api/v1/keys' },
      { id: 'recover-key', label: 'POST /api/v1/keys/recover' },
    ],
  },
  {
    title: 'Reference',
    items: [
      { id: 'rate-limits', label: 'Rate Limits & Storage' },
      { id: 'error-codes', label: 'Error Codes' },
      { id: 'notes', label: 'Notes' },
    ],
  },
];

// ============ Components ============
interface ParamRow {
  name: string;
  type: string;
  required?: boolean;
  description: string;
}

function ParamTable({ title, params }: { title: string; params: ParamRow[] }) {
  return (
    <div className="mb-6">
      <h4 className="text-white font-semibold mb-3">{title}</h4>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left text-text-muted py-2 pr-4">Name</th>
              <th className="text-left text-text-muted py-2 pr-4">Type</th>
              {params.some(p => p.required !== undefined) && (
                <th className="text-left text-text-muted py-2 pr-4">Required</th>
              )}
              <th className="text-left text-text-muted py-2">Description</th>
            </tr>
          </thead>
          <tbody>
            {params.map((p) => (
              <tr key={p.name} className="border-b border-border/50">
                <td className="py-2 pr-4"><code className="text-accent-indigo">{p.name}</code></td>
                <td className="py-2 pr-4 text-text-muted">{p.type}</td>
                {params.some(pp => pp.required !== undefined) && (
                  <td className="py-2 pr-4">
                    {p.required
                      ? <span className="text-red-400 text-xs">required</span>
                      : <span className="text-text-muted text-xs">optional</span>}
                  </td>
                )}
                <td className="py-2 text-text-secondary">{p.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MethodBadge({ method }: { method: string }) {
  const colors: Record<string, string> = {
    GET: 'bg-green-500/20 text-green-400 border-green-500/30',
    POST: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  };
  return (
    <span className={`px-3 py-1 rounded-md text-sm font-bold border ${colors[method] || 'bg-gray-500/20 text-gray-400 border-gray-500/30'}`}>
      {method}
    </span>
  );
}

function AuthBadge() {
  return (
    <div className="flex items-center gap-2 mb-6 text-sm">
      <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded">Auth Required</span>
      <span className="text-text-muted">Bearer token in Authorization header</span>
    </div>
  );
}

// ============ Page ============
export default function Docs() {
  const [activeSection, setActiveSection] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
            break;
          }
        }
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0 }
    );

    const ids = navSections.flatMap(s => s.items.map(i => i.id));
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setSidebarOpen(false);
    }
  };

  return (
    <>
      <Head>
        <title>API Documentation - Frameshot</title>
        <meta name="description" content="Frameshot API documentation. Extract video frames, manage API keys, check usage." />
      </Head>

      <Header />

      <div className="min-h-screen bg-background-primary pt-16 flex">
        {/* Mobile sidebar toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden fixed bottom-6 right-6 z-50 bg-accent-indigo text-white w-12 h-12 rounded-full shadow-lg flex items-center justify-center"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        {/* Left sidebar */}
        <aside className={`
          fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)] w-64 
          bg-background-primary lg:bg-transparent border-r border-border 
          overflow-y-auto py-8 px-4 transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <nav>
            {navSections.map((section) => (
              <div key={section.title} className="mb-6">
                <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2 px-2">
                  {section.title}
                </h3>
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollTo(item.id)}
                    className={`block w-full text-left px-2 py-1.5 rounded text-sm transition-colors ${
                      activeSection === item.id
                        ? 'text-accent-indigo bg-accent-indigo/10'
                        : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-30 bg-black/50" onClick={() => setSidebarOpen(false)} />
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0 py-8 px-4 sm:px-8 lg:px-12 max-w-4xl">
          {/* Title */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">API Documentation</h1>
            <p className="text-lg text-text-secondary">
              Everything you need to integrate Frameshot into your application.
            </p>
          </div>

          {/* ============ Getting Started ============ */}
          <section id="base-url" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold text-white mb-4">Base URL</h2>
            <CodeBlock code={API_BASE} language="bash" />
          </section>

          <section id="authentication" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold text-white mb-4">Authentication</h2>
            <p className="text-text-secondary mb-4">
              All API requests (except key creation) require a Bearer token in the Authorization header:
            </p>
            <CodeBlock code={`curl -H "Authorization: Bearer fs_your_api_key_here" ...`} language="bash" />
            <p className="text-text-muted text-sm mt-3">
              Get your API key by verifying your email on the <a href="/#get-started" className="text-accent-indigo hover:underline">homepage</a> or via the API below.
            </p>
          </section>

          {/* ============ Extract ============ */}
          <section id="extract-frame" className="mb-12 scroll-mt-20">
            <div className="bg-background-secondary border border-border rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <MethodBadge method="POST" />
                <code className="text-white font-mono text-lg">/api/v1/extract</code>
              </div>
              <p className="text-text-secondary mb-6">Extract a frame from a video at a specific timestamp. Returns a JSON response with the thumbnail URL by default.</p>
              <AuthBadge />

              <ParamTable title="Body Parameters" params={[
                { name: 'url', type: 'string', required: true, description: 'Direct video file URL (.mp4, .webm, etc.). Also accepts video_url as alias.' },
                { name: 'timestamp', type: 'number', required: false, description: 'Time in seconds to extract frame from. Default: 0 (first frame).' },
                { name: 'format', type: 'string', required: false, description: 'Output format: jpg, png, or webp. Default: jpg.' },
                { name: 'width', type: 'number', required: false, description: 'Output width in pixels (height auto-scaled). Default: 1280.' },
              ]} />

              <ParamTable title="Query Parameters" params={[
                { name: 'raw', type: 'boolean', description: 'Set to true to return the image binary directly instead of JSON.' },
                { name: 'persist', type: 'string', description: 'false = return binary (no storage), permanent = store with no expiration. Default: store with TTL (Free: 7 days, Pro: 30 days, Scale: 90 days).' },
              ]} />

              <h4 className="text-white font-semibold mb-2">Request</h4>
              <CodeBlock code={`curl -X POST "${API_BASE}/api/v1/extract" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com/video.mp4",
    "timestamp": 10,
    "format": "jpg"
  }'`} language="bash" />

              <h4 className="text-white font-semibold mb-2 mt-6">Response <span className="text-text-muted font-normal text-sm">(200)</span></h4>
              <CodeBlock code={`{
  "thumbnail_url": "https://frameshot-images.vod-mates.workers.dev/thumbnails/abc123.jpg",
  "size": 44406,
  "format": "jpg",
  "expires_at": "2026-04-29T12:00:00.000Z"
}`} language="json" />
            </div>
          </section>

          {/* ============ Usage ============ */}
          <section id="get-usage" className="mb-12 scroll-mt-20">
            <div className="bg-background-secondary border border-border rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <MethodBadge method="GET" />
                <code className="text-white font-mono text-lg">/api/v1/usage</code>
              </div>
              <p className="text-text-secondary mb-6">Check your current API usage, tier, and limits.</p>
              <AuthBadge />

              <h4 className="text-white font-semibold mb-2">Request</h4>
              <CodeBlock code={`curl "${API_BASE}/api/v1/usage" \\
  -H "Authorization: Bearer YOUR_API_KEY"`} language="bash" />

              <h4 className="text-white font-semibold mb-2 mt-6">Response <span className="text-text-muted font-normal text-sm">(200)</span></h4>
              <CodeBlock code={`{
  "tier": "free",
  "usage": 12,
  "limit": 50,
  "reset_date": "2026-05-01T00:00:00.000Z",
  "email": "you@example.com"
}`} language="json" />
            </div>
          </section>

          {/* ============ Key Management ============ */}
          <section id="request-code" className="mb-12 scroll-mt-20">
            <div className="bg-background-secondary border border-border rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <MethodBadge method="POST" />
                <code className="text-white font-mono text-lg">/api/v1/keys/request</code>
              </div>
              <p className="text-text-secondary mb-6">
                Send a 6-digit verification code to your email. Works for both new key creation and key recovery/reset.
              </p>

              <ParamTable title="Body Parameters" params={[
                { name: 'email', type: 'string', required: true, description: 'Your email address. Rate limited to 3 requests per hour.' },
              ]} />

              <h4 className="text-white font-semibold mb-2">Request</h4>
              <CodeBlock code={`curl -X POST "${API_BASE}/api/v1/keys/request" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com"}'`} language="bash" />

              <h4 className="text-white font-semibold mb-2 mt-6">Response <span className="text-text-muted font-normal text-sm">(200)</span></h4>
              <CodeBlock code={`{
  "success": true,
  "message": "Verification code sent to your email"
}`} language="json" />
            </div>
          </section>

          <section id="create-key" className="mb-12 scroll-mt-20">
            <div className="bg-background-secondary border border-border rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <MethodBadge method="POST" />
                <code className="text-white font-mono text-lg">/api/v1/keys</code>
              </div>
              <p className="text-text-secondary mb-6">Verify the code and create a new API key. One key per email. The key is also sent to your email.</p>

              <ParamTable title="Body Parameters" params={[
                { name: 'email', type: 'string', required: true, description: 'Same email used in /keys/request.' },
                { name: 'code', type: 'string', required: true, description: '6-digit verification code from your email.' },
              ]} />

              <h4 className="text-white font-semibold mb-2">Request</h4>
              <CodeBlock code={`curl -X POST "${API_BASE}/api/v1/keys" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com", "code": "123456"}'`} language="bash" />

              <h4 className="text-white font-semibold mb-2 mt-6">Response <span className="text-text-muted font-normal text-sm">(200)</span></h4>
              <CodeBlock code={`{
  "api_key": "fs_abc123def456...",
  "tier": "free",
  "max_requests": 50
}`} language="json" />
            </div>
          </section>

          <section id="recover-key" className="mb-12 scroll-mt-20">
            <div className="bg-background-secondary border border-border rounded-xl p-6">
              <div className="flex items-center gap-3 mb-2">
                <MethodBadge method="POST" />
                <code className="text-white font-mono text-lg">/api/v1/keys/recover</code>
              </div>
              <p className="text-text-secondary mb-6">
                Recover your existing API key or reset it with a new one. Requires a verification code from <code className="text-accent-indigo">/api/v1/keys/request</code>.
              </p>

              <ParamTable title="Body Parameters" params={[
                { name: 'email', type: 'string', required: true, description: 'Email associated with your API key.' },
                { name: 'code', type: 'string', required: true, description: '6-digit verification code.' },
                { name: 'reset', type: 'boolean', required: false, description: 'Set to true to revoke the old key and generate a new one. Default: false (resend existing key).' },
              ]} />

              <h4 className="text-white font-semibold mb-2">Recover existing key</h4>
              <CodeBlock code={`curl -X POST "${API_BASE}/api/v1/keys/recover" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com", "code": "123456"}'`} language="bash" />

              <h4 className="text-white font-semibold mb-2 mt-6">Reset to new key</h4>
              <CodeBlock code={`curl -X POST "${API_BASE}/api/v1/keys/recover" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com", "code": "123456", "reset": true}'`} language="bash" />

              <h4 className="text-white font-semibold mb-2 mt-6">Response <span className="text-text-muted font-normal text-sm">(200)</span></h4>
              <CodeBlock code={`{
  "success": true,
  "message": "API key sent to your email.",
  "reset": false
}`} language="json" />
            </div>
          </section>

          {/* ============ Reference ============ */}
          <section id="rate-limits" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold text-white mb-4">Rate Limits & Storage</h2>
            <div className="bg-background-secondary border border-border rounded-xl p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left text-text-muted py-2 pr-6">Plan</th>
                      <th className="text-left text-text-muted py-2 pr-6">Requests / month</th>
                      <th className="text-left text-text-muted py-2 pr-6">Storage TTL</th>
                      <th className="text-left text-text-muted py-2">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-border/50">
                      <td className="py-3 pr-6 text-white font-medium">Free</td>
                      <td className="py-3 pr-6 text-text-secondary">50</td>
                      <td className="py-3 pr-6 text-text-secondary">7 days</td>
                      <td className="py-3 text-text-secondary">$0</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-3 pr-6 text-white font-medium">Pro</td>
                      <td className="py-3 pr-6 text-text-secondary">5,000</td>
                      <td className="py-3 pr-6 text-text-secondary">30 days</td>
                      <td className="py-3 text-text-secondary">$9/mo</td>
                    </tr>
                    <tr>
                      <td className="py-3 pr-6 text-white font-medium">Scale</td>
                      <td className="py-3 pr-6 text-text-secondary">50,000</td>
                      <td className="py-3 pr-6 text-text-secondary">90 days</td>
                      <td className="py-3 text-text-secondary">$29/mo</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-text-muted text-sm mt-4">
                Use <code className="text-accent-indigo">?persist=permanent</code> on any plan for permanent storage (no auto-expiration).
              </p>
            </div>
          </section>

          <section id="error-codes" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold text-white mb-4">Error Codes</h2>
            <div className="bg-background-secondary border border-border rounded-xl p-6">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left text-text-muted py-2 pr-6">Code</th>
                      <th className="text-left text-text-muted py-2">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ['400', 'Bad request — missing or invalid parameters'],
                      ['401', 'Unauthorized — missing or invalid API key'],
                      ['404', 'Not found — no API key for this email (recover endpoint)'],
                      ['409', 'Conflict — email already has an API key'],
                      ['429', 'Too many requests — usage limit exceeded or rate limited'],
                      ['500', 'Server error — extraction failed (e.g., unsupported URL or video format)'],
                    ].map(([code, desc]) => (
                      <tr key={code} className="border-b border-border/50 last:border-0">
                        <td className="py-2 pr-6"><code className="text-red-400">{code}</code></td>
                        <td className="py-2 text-text-secondary">{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          <section id="notes" className="mb-12 scroll-mt-20">
            <h2 className="text-2xl font-bold text-white mb-4">Notes</h2>
            <ul className="space-y-3 text-text-secondary">
              {[
                <>Only <strong className="text-white">direct video file URLs</strong> are supported (.mp4, .webm, .avi, etc.). Social media page URLs (TikTok, YouTube) are not supported.</>,
                <>Signed URLs (GCS, S3, Azure) are fully supported.</>,
                <>Large videos ({'>'}50MB) may take longer on first request (cold start ~45s). Subsequent requests are faster (~3-5s).</>,
                <>Both <code className="text-accent-indigo">url</code> and <code className="text-accent-indigo">video_url</code> field names are accepted for backward compatibility.</>,
                <>Verification codes expire after 10 minutes with a maximum of 5 attempts.</>,
                <>Email rate limit: 3 verification requests per hour per email address.</>,
              ].map((note, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-accent-indigo mt-1">•</span>
                  <span>{note}</span>
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-border">
        <div className="max-w-4xl mx-auto flex justify-between items-center">
          <h3 className="text-lg font-bold text-white">
            <span className="text-accent-indigo">Frame</span>shot
          </h3>
          <p className="text-text-muted text-sm">© 2024 Frameshot</p>
        </div>
      </footer>
    </>
  );
}
