# Relay

**Send links to any browser, on any device. Instantly.**

Relay is a cross-device, cross-browser link-sharing system. Unlike built-in browser sync features that lock you into a single browser vendor or account, Relay lets you dispatch URLs from a web app directly to any paired browser or browser profile—opening tabs automatically in real time, or queuing them until the target browser comes back online.

---

## Architecture

Relay is organized as a three-part monorepo:

```text
Relay/
├── relay-api/         # FastAPI backend, auth, pairing, SSE streaming & Supabase integration
├── relay-web/         # Next.js web app (landing page, dashboard, link sender, history)
└── relay-extension/   # Chrome/Chromium Manifest V3 receiver extension
```

### How It Works

1. **Authenticate** — Sign in on `relay-web` using passwordless Email OTP (backed by Supabase Auth, short-lived Bearer tokens, and HTTP-only `refresh_token` cookies).
2. **Pair a Browser** — Generate a one-time 6-digit pairing code (valid for 5 minutes, stored as a SHA-256 hash) from the web dashboard and enter it in the `relay-extension` popup alongside a device nickname.
3. **Maintain a Persistent Stream** — Once paired, the extension's background service worker (`background.js`) spawns a Manifest V3 Offscreen Document (`offscreen.js`) that maintains a persistent Server-Sent Events (SSE) connection to `/api/links/stream` using its `device_secret`.
4. **Dispatch & Open** — Sending a link from `/send` inserts a `pending` row into `links_queue` in Supabase. A Supabase Database Webhook triggers `/api/webhooks/supabase-link-trigger`, which pushes the link through `SSEManager` to the target device's active stream. The extension immediately opens the URL in a new tab (`chrome.tabs.create`) and marks it as `opened`.
5. **Offline Queueing** — If the target browser is closed or offline when a link is sent, the link stays `pending` in `links_queue` and is flushed automatically as soon as the extension reconnects to `/api/links/stream`.

---

## Tech Stack

| Component | Technologies |
| :--- | :--- |
| **Backend (`relay-api`)** | Python 3.14+, FastAPI, `sse-starlette`, Supabase (`supabase-py`), Pydantic Settings, `uv` |
| **Frontend (`relay-web`)** | Next.js 16 (App Router), React 19, GSAP + ScrollTrigger, Lenis, React Icons |
| **Extension (`relay-extension`)** | Chrome Extensions Manifest V3 (`offscreen`, `tabs`, `storage`), `EventSource` (SSE), `platform.js` |
| **Database & Auth** | Supabase (Auth Email OTP, PostgreSQL, Database Webhooks) |

---

## Features

- **Cross-Browser & Multi-Profile Support**: Works across Chromium-based browsers (Chrome, Edge, Brave, etc.) and treats each paired browser profile as an independent target device.
- **Real-Time Tab Opening**: Uses Server-Sent Events (`SSEManager`) via an MV3 Offscreen Document so incoming links open immediately without polling.
- **Offline Resilience**: Missed links remain queued as `pending` and open automatically on reconnection.
- **Device Presence & Management**: Tracks device `last_seen_at` via SSE keep-alives (15s) and heartbeats; displays online/offline indicators (online if seen within 3 minutes) and allows removing paired devices.
- **Relay Log**: View a chronological timeline of sent links, target devices, domains, and delivery status (`pending` / `opened`).
- **Query-Param Prefill on `/send`**: Supports `?url=` (or `?text=`) and `?title=` parameters to pre-populate the share form.

---

## API Overview (`relay-api`)

All routes are mounted under `/api`:

| Group | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Checks API status and Supabase DB latency |
| **Auth** | `POST /api/auth/send-otp` | Public | Sends an email OTP via Supabase Auth |
| | `POST /api/auth/verify-otp` | Public | Verifies OTP, returns access token & sets `refresh_token` cookie |
| | `POST /api/auth/refresh` | Cookie | Refreshes session using HTTP-only `refresh_token` |
| | `POST /api/auth/logout` | Bearer JWT | Signs out and clears `refresh_token` cookie |
| **Pairing** | `POST /api/pairing/generate` | Bearer JWT | Generates a 6-digit pairing code (5-min TTL) |
| | `POST /api/pairing/claim` | Public | Claims code, creates device record, returns `device_id` & `device_secret` |
| **Devices** | `GET /api/devices/` | Bearer JWT | Lists user's paired devices ordered by `last_seen_at` |
| | `PATCH /api/devices/{device_id}` | Bearer JWT | Renames a paired device |
| | `DELETE /api/devices/{device_id}` | Bearer JWT | Unpairs/deletes a device |
| | `PATCH /api/devices/me/heartbeat` | Device Secret | Updates `last_seen_at` for the calling extension |
| **Links** | `POST /api/links/send` | Bearer JWT | Queues a link for one or more `target_ids` |
| | `GET /api/links/history` | Bearer JWT | Returns link history across the user's devices |
| | `GET /api/links/pending` | Device Secret | Fetches un-opened (`pending`) links for the device |
| | `PATCH /api/links/{link_id}/opened` | Device Secret | Marks a link as `opened` with timestamp |
| | `GET /api/links/stream` | Device Secret | SSE stream pushing pending and live `new_link` events |
| **Webhooks** | `POST /api/webhooks/supabase-link-trigger` | Webhook | Receives Supabase `INSERT` events on `links_queue` and broadcasts via SSE |

---

## Local Setup

### Prerequisites

- **Python 3.14+** and [`uv`](https://docs.astral.sh/uv/) (for `relay-api`)
- **Node.js** & **npm** (for `relay-web`)
- A **Supabase** project with:
  - Email OTP authentication enabled
  - Tables: `profiles` (`id`, `username`), `devices` (`id`, `user_id`, `nickname`, `browser`, `os`, `secret_hash`, `last_seen_at`), `pairing_codes` (`code`, `user_id`, `expires_at`, `claimed`), and `links_queue` (`id`, `url`, `title`, `favicon_url`, `sender_id`, `target_id`, `status`, `created_at`, `opened_at`)
  - A **Database Webhook** on `links_queue` (`INSERT`) pointing to `<your-api-url>/api/webhooks/supabase-link-trigger`

### 1. Run `relay-api`

```bash
cd relay-api
uv sync
```

Create a `.env` file in `relay-api/`:

```env
APP_NAME=Relay
ENV=development
SUPABASE_URL=your_supabase_project_url
SUPABASE_KEY=your_supabase_service_or_anon_key
```

> **Note:** Check `FRONTEND_ORIGINS` in `relay-api/app/core/config.py` to make sure your local frontend origin (`http://localhost:3000`) and extension ID (`chrome-extension://<id>`) are allowed for CORS.

Start the FastAPI server:

```bash
uv run uvicorn main:app --reload --port 8000
```

### 2. Run `relay-web`

```bash
cd relay-web
npm install
```

Create a `.env` (or `.env.local`) file in `relay-web/`:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

Start the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 3. Load `relay-extension`

1. Open `chrome://extensions` (or `edge://extensions`) in your browser and enable **Developer mode**.
2. *(Optional for local API testing)* Update `BASE_URL` in `relay-extension/background.js` and `API_URL` in `relay-extension/popup/popup.js` from the deployed Render URL to `http://localhost:8000` / `http://localhost:8000/api` (`http://localhost:8000/*` is already permitted in `manifest.json`).
3. Click **Load unpacked** and select the `relay-extension/` directory.
4. Click the extension icon, enter the 6-digit code from the `relay-web` dashboard, give the browser a nickname, and click **Link Device**.
