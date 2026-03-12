# CSE 135 Analytics Project — jgamba.site

A full-stack web analytics pipeline built from scratch. Collects behavioral data from a test site, stores it in a MySQL database, exposes it via a REST API, and visualizes it in a protected SPA dashboard.

---

## Live URLs

| Site | URL | Purpose |
|------|-----|---------|
| Test Site | https://test.jgamba.site | Wrecked Tech — site being tracked |
| Collector | https://collector.jgamba.site | Receives beacons + serves SDK |
| Dashboard | https://reporting.jgamba.site | Analytics SPA dashboard |

---

## File Structure

```
/var/www/
├── collector.jgamba.site/
│   ├── public_html/                    ← served to browsers
│   │   ├── collector.js                ← analytics SDK (runs on test site)
│   │   ├── consent.js                  ← ConsentManager (GPC + cookie check)
│   │   └── pixel.php                   ← tracking pixel (1x1 GIF)
│   └── app/                            ← Node.js (not in repo)
│       ├── endpoint.js                 ← receives beacons, inserts to MySQL
│       ├── package.json
│       └── node_modules/
│
├── reporting.jgamba.site/
│   ├── public_html/                    ← served to browsers
│   │   ├── login.php                   ← auth form + session creation
│   │   ├── logout.php                  ← destroys session
│   │   ├── dashboard.php               ← SPA shell (auth protected)
│   │   ├── users-admin.php             ← PHP proxy for admin user management
│   │   ├── favicon.png
│   │   ├── includes/
│   │   │   ├── auth.php                ← session check, redirects to login
│   │   │   ├── admin-auth.php          ← role check for admin endpoints
│   │   │   └── db.php                  ← PDO connection to MySQL
│   │   └── assets/
│   │       └── js/
│   │           └── dashboard.js        ← SPA router + all views
│   └── app/                            ← Node.js (not in repo)
│       ├── reporting-api.js            ← REST API on port 3006
│       ├── package.json
│       └── node_modules/
│
└── test.jgamba.site/
    └── public_html/                    ← Wrecked Tech test site
        ├── index.html
        ├── product-detail.html
        ├── cart.html
        └── ...                         ← all pages embed collector.js
```

---

## Overall Workflow

```
┌─────────────────────────────────────────────────────────────┐
│                    test.jgamba.site                         │
│                                                             │
│  Every page embeds:                                         │
│  1. consent.js    → ConsentManager (GPC + cookie check)     │
│  2. collector.js  → analytics SDK                           │
│  3. pixel.php     → tracking pixel (1x1 GIF)                │
└──────────────────────────┬──────────────────────────────────┘
                           │ user visits page
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                 collector.js fires beacons                  │
│                                                             │
│  Captures:                                                  │
│  • pageview  → url, referrer, timing, technographics        │
│  • vitals    → LCP, CLS, INP on visibilitychange            │
│  • error     → JS errors, resource errors, rejections       │
│  • click     → ClickTracker extension                       │
│  • scroll    → ScrollTracker extension (depth + final)      │
│                                                             │
│  Delivery cascade:                                          │
│  sendBeacon → fetch(keepalive) → fetch → retry queue        │
└──────────────────────────┬──────────────────────────────────┘
                           │ POST /collect
                           ▼
┌─────────────────────────────────────────────────────────────┐
│          collector.jgamba.site/collect (port 3005)          │
│                      endpoint.js                            │
│                                                             │
│  • Validates payload                                        │
│  • Adds server timestamp + IP                               │
│  • Inserts row into MySQL analytics.events table            │
└──────────────────────────┬──────────────────────────────────┘
                           │ INSERT INTO events
                           ▼
┌─────────────────────────────────────────────────────────────┐
│                MySQL — analytics database                   │
│                                                             │
│  events table:                                              │
│  id, session_id, event_type, url, page_title, referrer,     │
│  user_agent, ip, timestamp, server_ts, language,            │
│  screen_width, screen_height, viewport_w, viewport_h,       │
│  device_memory, connection, timezone, touch,                │
│  ttfb, dom_complete, load_event, dns_lookup, tcp_connect,   │
│  lcp, lcp_score, cls, cls_score, inp, inp_score,            │
│  time_on_page, raw                                          │
│                                                             │
│  users table:                                               │
│  id, username, email, password_hash, display_name,          │
│  role, created_at, last_login                               │
└──────────────────────────┬──────────────────────────────────┘
                           │ SELECT aggregated data
                           ▼
┌─────────────────────────────────────────────────────────────┐
│        reporting.jgamba.site/api/* (port 3006)              │
│                   reporting-api.js                          │
│                                                             │
│  GET /api/dashboard   → summary cards                       │
│  GET /api/pageviews   → byDay + topPages                    │
│  GET /api/performance → per-page LCP/CLS/INP averages       │
│  GET /api/errors      → byMessage + daily trend             │
│  GET /api/events      → raw last 100 events                 │
│  GET/POST/PUT/DELETE                                        │
│      /api/users       → user management (via Node)          │
│                                                             │
│  users-admin.php      → PHP proxy (enforces role check      │
│                          before forwarding to Node)         │
└──────────────────────────┬──────────────────────────────────┘
                           │ JSON responses
                           ▼
┌─────────────────────────────────────────────────────────────┐
│         reporting.jgamba.site (PHP + JavaScript)            │
│                                                             │
│  login.php       → bcrypt verify, session_start,           │
│                    session_regenerate_id                     │
│  auth.php        → protects all dashboard pages             │
│  admin-auth.php  → protects admin endpoints by role         │
│  dashboard.php   → SPA shell, CSS, Chart.js CDN             │
│                                                             │
│  dashboard.js SPA router:                                   │
│  #/overview     → 4 cards + line chart + top pages          │
│  #/performance  → vitals cards + bar chart + per-page table │
│  #/errors       → total card + trend chart + error table    │
│  #/admin        → user list + add user form (owner/admin)   │
│  #/rawdata      → raw events table (all event types)        │
└─────────────────────────────────────────────────────────────┘
```

---

## Three Data Streams

```
Stream 1: JS Beacons (collector.js)
  test site → POST /collect → endpoint.js → MySQL events table

Stream 2: Tracking Pixel (pixel.php)
  test site → GET pixel.php → logs to pixel-hits.jsonl

Stream 3: Apache Server Logs
  test site → Apache → access.log (includes _csid session cookie)

All three streams tied together via _csid session cookie
```

---

## Auth Flow

```
Browser                    PHP                      Node
  │                          │                        │
  │── POST /login.php ───────▶│                        │
  │                          │ password_verify()       │
  │                          │ session_regenerate_id() │
  │◀─ Set-Cookie: PHPSESSID ─│                        │
  │                          │                        │
  │── GET /dashboard.php ────▶│                        │
  │                          │ auth.php checks session │
  │◀─ SPA shell ─────────────│                        │
  │                          │                        │
  │── GET /api/dashboard ────────────────────────────▶│
  │◀─ JSON data ─────────────────────────────────────│
  │                          │                        │
  │── POST /users-admin.php ─▶│                        │
  │                          │ admin-auth.php          │
  │                          │ checks role             │
  │                          │── forward to Node ─────▶│
  │◀─ JSON response ─────────────────────────────────│
```

---

## Database Schema

### events table
```sql
CREATE TABLE events (
  id INT AUTO_INCREMENT PRIMARY KEY,
  session_id VARCHAR(64),
  event_type VARCHAR(32),
  url VARCHAR(2048),
  page_title VARCHAR(512),
  referrer VARCHAR(2048),
  user_agent VARCHAR(512),
  ip VARCHAR(45),
  timestamp DATETIME,
  server_ts DATETIME DEFAULT CURRENT_TIMESTAMP,
  language VARCHAR(32),
  screen_width INT,
  screen_height INT,
  viewport_w INT,
  viewport_h INT,
  device_memory FLOAT,
  connection VARCHAR(16),
  timezone VARCHAR(64),
  touch TINYINT(1),
  ttfb FLOAT,
  dom_complete FLOAT,
  load_event FLOAT,
  dns_lookup FLOAT,
  tcp_connect FLOAT,
  lcp FLOAT,
  lcp_score VARCHAR(16),
  cls FLOAT,
  cls_score VARCHAR(16),
  inp FLOAT,
  inp_score VARCHAR(16),
  time_on_page INT,
  raw JSON
);
```

### users table
```sql
CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  display_name VARCHAR(255),
  role VARCHAR(20) NOT NULL DEFAULT 'viewer',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  last_login DATETIME
);
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/dashboard` | Summary cards (pageviews, sessions, load time, errors) |
| `GET` | `/api/pageviews` | Pageviews by day + top pages |
| `GET` | `/api/performance` | Per-page LCP, CLS, INP, load time averages |
| `GET` | `/api/errors` | Errors grouped by message + daily trend |
| `GET` | `/api/events` | Raw last 100 events |
| `GET` | `/api/sessions` | Sessions with event counts |
| `GET` | `/api/vitals` | Raw vitals events |
| `GET/POST` | `/api/users` | List / create dashboard users |
| `PUT` | `/api/users/:id` | Update user role or display name |
| `DELETE` | `/api/users/:id` | Delete a user |

All aggregation endpoints accept `?start=YYYY-MM-DD&end=YYYY-MM-DD` query parameters.

---

## Dashboard Views

| Route | View | Data Source |
|-------|------|-------------|
| `#/overview` | 4 metric cards + pageviews line chart + top pages table | `/api/dashboard` + `/api/pageviews` |
| `#/performance` | LCP/CLS/INP vitals cards + bar chart + per-page table | `/api/performance` |
| `#/errors` | Total errors card + trend line chart + expandable error table | `/api/errors` |
| `#/admin` | User list + add user form (owner/admin only) | `/users-admin.php` |
| `#/rawdata` | Raw events table with color-coded event types | `/api/events` |

---

## Infrastructure

- **Server:** DigitalOcean droplet — Ubuntu 24, 1 vCPU, 8GB RAM
- **Web server:** Apache2 with mod_proxy (reverse proxies `/api` and `/collect` to Node)
- **SSL:** Let's Encrypt via Certbot
- **Database:** MySQL — `analytics` database, `collector` user
- **Node apps:** Managed with PM2 (`pm2 startup` + `pm2 save` for persistence)
- **Deployment:** GitHub Actions with `easingthemes/ssh-deploy`

### PM2 Processes

| Name | File | Port |
|------|------|------|
| `collector` | `endpoint.js` | 3005 |
| `reporting` | `reporting-api.js` | 3006 |

### Node Dependencies

| Package | Used in | Purpose |
|---------|---------|---------|
| `express` | both apps | HTTP server |
| `mysql2` | both apps | MySQL connection pool |
| `bcrypt` | reporting-api | Password hashing |
| `express-rate-limit` | reporting-api | Rate limit user creation |

---

## Collector Embed Snippet

Add to every page on `test.jgamba.site` inside `<head>`:

```html
<script src="https://collector.jgamba.site/consent.js"></script>
<script>
  window._cq = window._cq || [];
  _cq.push(['init', {
    endpoint: 'https://collector.jgamba.site/collect',
    debug: false,
    sampleRate: 1.0,
    respectConsent: true
  }]);
</script>
<script async src="https://collector.jgamba.site/collector.js"></script>
```

Add to bottom of `<body>`:

```html
<script>
  if (!ConsentManager.check()) {
    ConsentManager.showBanner({
      onAccept: function() { location.reload(); },
      onDecline: function() { console.log('Analytics declined'); }
    });
  }
  window.addEventListener('load', function() {
    collector.use(ClickTracker);
    collector.use(ScrollTracker);
  });
</script>
```

---

## User Roles

| Role | View Data | Manage Users | Access Admin Panel |
|------|-----------|--------------|-------------------|
| `owner` | ✅ | ✅ | ✅ |
| `admin` | ✅ | ✅ | ✅ |
| `viewer` | ✅ | ❌ | ❌ |

---

## Web Vitals Thresholds

| Metric | Good | Needs Work | Poor |
|--------|------|------------|------|
| LCP | < 2500ms | 2500–4000ms | > 4000ms |
| CLS | < 0.1 | 0.1–0.25 | > 0.25 |
| INP | < 200ms | 200–500ms | > 500ms |
