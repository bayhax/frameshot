import React from 'react';
import Head from 'next/head';
import Header from '../components/Header';
import CodeBlock from '../components/SimpleCodeBlock';

const API_BASE = 'https://frameshot-processor.vod-mates.workers.dev';

interface EndpointProps {
  method: string;
  path: string;
  description: string;
  auth?: boolean;
  params?: { name: string; type: string; required: boolean; description: string }[];
  queryParams?: { name: string; type: string; description: string }[];
  requestExample?: string;
  responseExample: string;
  responseCode?: number;
}

function Endpoint({ method, path, description, auth = true, params, queryParams, requestExample, responseExample, responseCode = 200 }: EndpointProps) {
  const methodColor = {
    GET: 'bg-green-500/20 text-green-400 border-green-500/30',
    POST: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  }[method] || 'bg-gray-500/20 text-gray-400 border-gray-500/30';

  return (
    <div className="bg-background-secondary border border-border rounded-xl p-6 mb-8">
      {/* Endpoint header */}
      <div className="flex items-center gap-3 mb-4">
        <span className={`px-3 py-1 rounded-md text-sm font-bold border ${methodColor}`}>
          {method}
        </span>
        <code className="text-white font-mono text-lg">{path}</code>
      </div>
      <p className="text-text-secondary mb-6">{description}</p>

      {auth && (
        <div className="flex items-center gap-2 mb-6 text-sm">
          <span className="bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 px-2 py-0.5 rounded">
            Auth Required
          </span>
          <span className="text-text-muted">Bearer token in Authorization header</span>
        </div>
      )}

      {/* Parameters */}
      {params && params.length > 0 && (
        <div className="mb-6">
          <h4 className="text-white font-semibold mb-3">Body Parameters</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-text-muted py-2 pr-4">Name</th>
                  <th className="text-left text-text-muted py-2 pr-4">Type</th>
                  <th className="text-left text-text-muted py-2 pr-4">Required</th>
                  <th className="text-left text-text-muted py-2">Description</th>
                </tr>
              </thead>
              <tbody>
                {params.map((p) => (
                  <tr key={p.name} className="border-b border-border/50">
                    <td className="py-2 pr-4"><code className="text-accent-indigo">{p.name}</code></td>
                    <td className="py-2 pr-4 text-text-muted">{p.type}</td>
                    <td className="py-2 pr-4">
                      {p.required
                        ? <span className="text-red-400 text-xs">required</span>
                        : <span className="text-text-muted text-xs">optional</span>}
                    </td>
                    <td className="py-2 text-text-secondary">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {queryParams && queryParams.length > 0 && (
        <div className="mb-6">
          <h4 className="text-white font-semibold mb-3">Query Parameters</h4>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left text-text-muted py-2 pr-4">Name</th>
                  <th className="text-left text-text-muted py-2 pr-4">Type</th>
                  <th className="text-left text-text-muted py-2">Description</th>
                </tr>
              </thead>
              <tbody>
                {queryParams.map((p) => (
                  <tr key={p.name} className="border-b border-border/50">
                    <td className="py-2 pr-4"><code className="text-accent-indigo">{p.name}</code></td>
                    <td className="py-2 pr-4 text-text-muted">{p.type}</td>
                    <td className="py-2 text-text-secondary">{p.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Request example */}
      {requestExample && (
        <div className="mb-4">
          <h4 className="text-white font-semibold mb-2">Request</h4>
          <CodeBlock code={requestExample} language="bash" />
        </div>
      )}

      {/* Response example */}
      <div>
        <h4 className="text-white font-semibold mb-2">
          Response <span className="text-text-muted font-normal text-sm">({responseCode})</span>
        </h4>
        <CodeBlock code={responseExample} language="json" />
      </div>
    </div>
  );
}

export default function Docs() {
  return (
    <>
      <Head>
        <title>API Documentation - Frameshot</title>
        <meta name="description" content="Frameshot API documentation. Extract video frames, manage API keys, check usage." />
      </Head>

      <Header />

      <main className="min-h-screen bg-background-primary pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Title */}
          <div className="mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">API Documentation</h1>
            <p className="text-xl text-text-secondary">
              Base URL: <code className="text-accent-indigo bg-background-tertiary px-2 py-1 rounded">{API_BASE}</code>
            </p>
          </div>

          {/* Auth section */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-4">Authentication</h2>
            <p className="text-text-secondary mb-4">
              All API requests (except key creation) require a Bearer token in the Authorization header:
            </p>
            <CodeBlock
              code={`Authorization: Bearer fs_your_api_key_here`}
              language="bash"
            />
          </section>

          {/* Endpoints */}
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6">Endpoints</h2>

            {/* Extract */}
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-accent-indigo">●</span> Frame Extraction
            </h3>
            <Endpoint
              method="POST"
              path="/api/v1/extract"
              description="Extract a frame from a video at a specific timestamp. By default, the frame is stored to CDN and a JSON response with the thumbnail URL is returned."
              params={[
                { name: 'url', type: 'string', required: true, description: 'Direct video file URL (.mp4, .webm, etc.). Also accepts video_url as alias.' },
                { name: 'timestamp', type: 'number', required: false, description: 'Time in seconds to extract frame from. Default: 0 (first frame).' },
                { name: 'format', type: 'string', required: false, description: 'Output format: jpg, png, or webp. Default: jpg.' },
                { name: 'width', type: 'number', required: false, description: 'Output width in pixels (height auto-scaled). Default: 1280.' },
              ]}
              queryParams={[
                { name: 'raw', type: 'boolean', description: 'Set to true to return the image binary directly instead of JSON.' },
                { name: 'persist', type: 'string', description: 'false = return binary (no storage), permanent = store with no expiration. Default: store with TTL (Free: 7 days, Pro: 30 days, Scale: 90 days).' },
              ]}
              requestExample={`curl -X POST "${API_BASE}/api/v1/extract" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://example.com/video.mp4",
    "timestamp": 10,
    "format": "jpg"
  }'`}
              responseExample={`{
  "thumbnail_url": "https://frameshot-images.vod-mates.workers.dev/thumbnails/abc123.jpg",
  "size": 44406,
  "format": "jpg",
  "expires_at": "2026-04-29T12:00:00.000Z"
}`}
            />

            {/* Usage */}
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-accent-indigo">●</span> Usage
            </h3>
            <Endpoint
              method="GET"
              path="/api/v1/usage"
              description="Check your current API usage, tier, and limits."
              requestExample={`curl "${API_BASE}/api/v1/usage" \\
  -H "Authorization: Bearer YOUR_API_KEY"`}
              responseExample={`{
  "tier": "free",
  "usage": 12,
  "limit": 50,
  "reset_date": "2026-04-01T00:00:00.000Z",
  "email": "you@example.com"
}`}
            />

            {/* Request verification code */}
            <h3 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
              <span className="text-accent-indigo">●</span> API Key Management
            </h3>
            <Endpoint
              method="POST"
              path="/api/v1/keys/request"
              description="Request a verification code to create an API key. A 6-digit code will be sent to your email."
              auth={false}
              params={[
                { name: 'email', type: 'string', required: true, description: 'Your email address. One API key per email.' },
              ]}
              requestExample={`curl -X POST "${API_BASE}/api/v1/keys/request" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com"}'`}
              responseExample={`{
  "success": true,
  "message": "Verification code sent to your email"
}`}
            />

            <Endpoint
              method="POST"
              path="/api/v1/keys"
              description="Verify the code and create your API key. The key will also be sent to your email."
              auth={false}
              params={[
                { name: 'email', type: 'string', required: true, description: 'Same email used in /keys/request.' },
                { name: 'code', type: 'string', required: true, description: '6-digit verification code from your email.' },
              ]}
              requestExample={`curl -X POST "${API_BASE}/api/v1/keys" \\
  -H "Content-Type: application/json" \\
  -d '{"email": "you@example.com", "code": "123456"}'`}
              responseExample={`{
  "api_key": "fs_abc123def456...",
  "tier": "free",
  "max_requests": 50
}`}
            />
          </section>

          {/* Rate limits */}
          <section className="mb-12">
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

          {/* Error codes */}
          <section className="mb-12">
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
                    <tr className="border-b border-border/50">
                      <td className="py-2 pr-6"><code className="text-red-400">400</code></td>
                      <td className="py-2 text-text-secondary">Bad request — missing or invalid parameters</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 pr-6"><code className="text-red-400">401</code></td>
                      <td className="py-2 text-text-secondary">Unauthorized — missing or invalid API key</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 pr-6"><code className="text-red-400">409</code></td>
                      <td className="py-2 text-text-secondary">Conflict — email already has an API key</td>
                    </tr>
                    <tr className="border-b border-border/50">
                      <td className="py-2 pr-6"><code className="text-red-400">429</code></td>
                      <td className="py-2 text-text-secondary">Too many requests — usage limit exceeded or rate limited</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-6"><code className="text-red-400">500</code></td>
                      <td className="py-2 text-text-secondary">Server error — extraction failed (e.g., unsupported URL or video format)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Notes */}
          <section>
            <h2 className="text-2xl font-bold text-white mb-4">Notes</h2>
            <ul className="space-y-3 text-text-secondary">
              <li className="flex items-start gap-2">
                <span className="text-accent-indigo mt-1">•</span>
                <span>Only <strong className="text-white">direct video file URLs</strong> are supported (.mp4, .webm, .avi, etc.). Social media page URLs (TikTok, YouTube) are not supported.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-indigo mt-1">•</span>
                <span>Signed URLs (GCS, S3, Azure) are fully supported.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-indigo mt-1">•</span>
                <span>Large videos ({'>'}50MB) may take longer to process on first request (cold start ~45s). Subsequent requests are faster (~3-5s).</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-accent-indigo mt-1">•</span>
                <span>Both <code className="text-accent-indigo">url</code> and <code className="text-accent-indigo">video_url</code> field names are accepted for backward compatibility.</span>
              </li>
            </ul>
          </section>
        </div>
      </main>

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
