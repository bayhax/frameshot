# Frameshot — RapidAPI Listing Guide

## 上架步骤

1. 登录 https://rapidapi.com/studio → "Add New API"
2. 填写下方信息
3. 配置 Base URL + Endpoints
4. 设置 Pricing Plans
5. 发布

---

## API 基本信息

- **Name:** Frameshot
- **Category:** Video / Media
- **Short Description:** Extract high-quality frames from any video with one API call. Simpler and cheaper than Cloudinary.
- **Long Description:**

```
Frameshot is the simplest API for video frame extraction. Give it a video URL and a timestamp, get back a CDN-hosted thumbnail in seconds.

✅ One endpoint, one API call — no SDKs, no setup
✅ Supports any direct video URL (.mp4, .webm, .avi) including signed URLs (GCS, S3, Azure)
✅ Returns a CDN-hosted thumbnail URL with automatic expiration
✅ Output formats: JPG, PNG, WebP with configurable resolution
✅ Global edge network via Cloudflare for fast delivery worldwide

Perfect for:
• Generating video thumbnails for CMS/media platforms
• Creating video previews for content pipelines
• Extracting specific frames for analysis or documentation
• Any workflow that needs "video URL in, image URL out"

Why Frameshot over Cloudinary/Transloadit?
• 10x simpler — one endpoint vs. complex transformation pipelines
• 10x cheaper — free tier included, paid plans from $9/mo
• No vendor lock-in — standard REST API, no proprietary SDKs needed
```

- **Website:** https://frameshot-web.vod-mates.workers.dev (later: https://frameshot.dev)
- **Terms of Use URL:** (optional, can add later)

---

## Base URL Configuration

```
Base URL: https://frameshot-processor.vod-mates.workers.dev
```

RapidAPI 会替换 auth header。你需要在 worker 里加一层兼容：
- RapidAPI 会发 `X-RapidAPI-Proxy-Secret` header
- 你验证这个 header 来认证 RapidAPI 流量
- 同时保留现有 Bearer token 认证给直接用户

---

## Endpoints

### 1. Extract Frame

```
POST /api/v1/extract
```

**Headers:**
- Content-Type: application/json

**Body Parameters:**
| Name | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| url | string | ✅ | — | Direct video file URL |
| timestamp | number | ❌ | 0 | Time in seconds |
| format | string | ❌ | jpg | jpg, png, or webp |
| width | number | ❌ | 1280 | Output width in pixels |

**Query Parameters:**
| Name | Type | Description |
|------|------|-------------|
| persist | string | `permanent` = no expiration. Default: auto-expire by plan |
| raw | boolean | `true` = return binary image instead of JSON |

**Example Request Body:**
```json
{
  "url": "https://example.com/video.mp4",
  "timestamp": 10,
  "format": "jpg"
}
```

**Example Response (200):**
```json
{
  "thumbnail_url": "https://frameshot-images.vod-mates.workers.dev/thumbnails/abc123.jpg",
  "size": 44406,
  "format": "jpg",
  "expires_at": "2026-04-29T12:00:00.000Z"
}
```

### 2. Check Usage

```
GET /api/v1/usage
```

**Example Response:**
```json
{
  "tier": "free",
  "usage": 12,
  "limit": 50,
  "reset_date": "2026-05-01T00:00:00.000Z"
}
```

---

## Pricing Plans (RapidAPI)

考虑 RapidAPI 20% 抽成，价格比自有站点略高：

| Plan | Price | Requests/month | Rate Limit | Storage TTL |
|------|-------|----------------|------------|-------------|
| BASIC | Free | 20/month | 5/min | 7 days |
| PRO | $12/mo | 5,000/month | 60/min | 30 days |
| ULTRA | $39/mo | 50,000/month | 120/min | 90 days |
| MEGA | Contact | Custom | Custom | Custom |

注意：
- Free tier 给 20 次（比自有站点的 50 少），促进升级
- PRO $12（自有站点 $9），覆盖 RapidAPI 抽成
- ULTRA $39（自有站点 $29），同理

---

## RapidAPI Auth 兼容改造

需要在 worker.js 里加一个判断：如果请求来自 RapidAPI（带 X-RapidAPI-Proxy-Secret），就用 RapidAPI 的认证方式，否则走现有 Bearer token。

```javascript
// In authenticate() function, add at the top:
const rapidSecret = request.headers.get('X-RapidAPI-Proxy-Secret');
if (rapidSecret && rapidSecret === env.RAPIDAPI_PROXY_SECRET) {
  // RapidAPI handles billing, use a shared internal key for usage tracking
  const rapidUser = request.headers.get('X-RapidAPI-User') || 'rapidapi-user';
  // ... track usage per rapidUser
  return { key: { tier: 'rapidapi', usage: 0 }, apiKeyStr: `rapidapi:${rapidUser}` };
}
```

---

## TODO

1. [ ] 注册 RapidAPI 账号 (https://rapidapi.com/studio)
2. [ ] 创建 API listing，填入上方信息
3. [ ] 配置 endpoints 和 pricing
4. [ ] 在 worker 中加 RapidAPI auth 兼容
5. [ ] 设置 RAPIDAPI_PROXY_SECRET 环境变量
6. [ ] 测试 RapidAPI 代理请求是否正常
7. [ ] 发布上线
