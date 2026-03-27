# n8n AI Workflows

AI-powered workflow automation platform with n8n, Google Gemini, Gmail, and Notion integration.

## Features

- **AI Email Manager** - Automatically classify incoming emails using Google Gemini AI
- **Monitoring Alert Handler** - Process infrastructure alerts (Site24x7) and create tasks in Notion
- **AI Email Reply Agent** - Generate professional email replies for priority messages
- **RESTful Backend API** - Node.js Express service with logging, caching, and rate limiting

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│   Gmail     │────▶│    n8n       │────▶│  Backend    │
│  (Trigger)  │     │ (Workflows)  │     │  (Express)  │
└─────────────┘     └──────┬───────┘     └──────┬──────┘
                           │                     │
                    ┌──────▼───────┐     ┌──────▼──────┐
                    │   Notion     │     │   Gemini    │
                    │   (Tasks)    │     │   (AI)      │
                    └──────────────┘     └─────────────┘
                           │
                    ┌──────▼───────┐
                    │  PostgreSQL   │
                    │  (n8n DB)    │
                    └──────────────┘
```

## Prerequisites

### For Docker (Recommended)
- Docker Engine 20.10+
- Docker Compose 2.0+
- 4GB RAM available

### For Local Development
- Node.js 18+
- PostgreSQL 14+ (optional, for n8n)
- npm or yarn

### API Keys Required
- **Google Gemini API** - Get from [Google AI Studio](https://aistudio.google.com/app/apikey)
- **Gmail OAuth2** - Set up in [Google Cloud Console](https://console.cloud.google.com/)
- **Notion API** - Get from [Notion Developers](https://www.notion.so/my-integrations)

## Quick Start

### Option 1: Run with Docker

```bash
# 1. Clone and navigate to project
git clone https://github.com/nguyendodary/n8n-ai-workflows.git
cd n8n-ai-workflows

# 2. Copy environment file
cp .env.example .env

# 3. Edit .env with your API keys
# Required: GEMINI_API_KEY

# 4. Start services
docker compose up -d

# 5. Access services
# n8n:      http://localhost:5678
# Backend:  http://localhost:3000
```

### Option 2: Run Locally

```bash
# 1. Clone and navigate to project
git clone https://github.com/nguyendodary/n8n-ai-workflows.git
cd n8n-ai-workflows

# 2. Copy environment file
cp .env.example .env

# 3. Install backend dependencies
cd backend
npm install

# 4. Start backend (separate terminal)
npm start

# 5. Start n8n separately
# Option A: Use n8n cloud
# Option B: Run n8n locally: npx n8n start
```

## Docker Configuration

### Services

| Service | Port | Description |
|---------|------|-------------|
| n8n | 5678 | Workflow automation engine |
| backend | 3000 | REST API for AI processing |
| postgres | 5432 | n8n database (internal) |
| redis | 6379 | Cache service (internal) |

### Docker Commands

```bash
# Start all services
docker compose up -d

# View logs
docker compose logs -f

# Stop all services
docker compose down

# Restart specific service
docker compose restart backend

# Rebuild after code changes
docker compose up -d --build
```

## Environment Variables

Create `.env` file from `.env.example`:

```env
# n8n Configuration
N8N_PORT=5678
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=changeme
WEBHOOK_URL=http://localhost:5678/

# PostgreSQL
POSTGRES_USER=n8n
POSTGRES_PASSWORD=n8n_password_change_me
POSTGRES_DB=n8n

# Google Gemini AI (REQUIRED)
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash
GEMINI_MAX_TOKENS=2048
GEMINI_TEMPERATURE=0.7

# Gmail OAuth2
GMAIL_CLIENT_ID=your_client_id
GMAIL_CLIENT_SECRET=your_client_secret
GMAIL_REDIRECT_URI=http://localhost:5678/rest/oauth2-credential/callback

# Notion
NOTION_API_KEY=your_notion_api_key
NOTION_TASKS_DB_ID=your_notion_database_id

# Backend
BACKEND_PORT=3000
BACKEND_API_KEY=backend_api_key_change_me
NODE_ENV=production

# Rate Limiting
RATE_LIMIT_WINDOW_MS=60000
RATE_LIMIT_MAX_REQUESTS=30

# Cache
CACHE_TTL_SECONDS=300
CACHE_MAX_ITEMS=500

# Logging
LOG_LEVEL=info
```

## n8n Workflows

### 1. Email Manager (`email-manager.json`)
Automatically classifies incoming Gmail emails using AI.

**Flow:**
1. Gmail Trigger (new unread emails)
2. Send to AI Classifier (Gemini)
3. Route by classification (priority/newsletter/monitoring)
4. Apply Gmail labels

**Labels to create in Gmail:**
- `Priority` - For important emails
- `Newsletter` - For marketing/updates
- `Monitoring` - For system alerts

### 2. Monitoring Alerts (`monitoring-alerts.json`)
Processes webhook alerts and creates Notion tasks.

**Flow:**
1. Webhook Trigger (`/webhook/monitoring-alert`)
2. AI Alert Processor (analyze severity)
3. Create Notion Task
4. Return response

**Test webhook:**
```bash
curl -X POST http://localhost:5678/webhook/monitoring-alert \
  -H "Content-Type: application/json" \
  -d '{
    "alert_type": "DOWN",
    "monitor_name": "Production API",
    "status": "Down"
  }'
```

### 3. AI Email Reply (`ai-email-reply.json`)
Generates professional replies for priority emails.

**Flow:**
1. Gmail Trigger (unread emails)
2. AI Classifier (check if priority)
3. Filter (only priority with confidence > 0.6)
4. Generate AI Reply
5. Save as Gmail Draft

## API Endpoints

### Backend API (Port 3000)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check |
| GET | `/api/dashboard` | System stats |
| POST | `/api/ai/classify-email` | Classify email |
| POST | `/api/ai/generate-reply` | Generate reply |
| POST | `/api/ai/process-alert` | Process alert |
| POST | `/api/ai/generate` | Generic AI generation |

### Example API Calls

```bash
# Classify email
curl -X POST http://localhost:3000/api/ai/classify-email \
  -H "Content-Type: application/json" \
  -H "x-api-key: backend_api_key_change_me" \
  -d '{
    "subject": "Urgent: Server down",
    "body": "Production server is not responding",
    "from": "admin@company.com"
  }'

# Generate reply
curl -X POST http://localhost:3000/api/ai/generate-reply \
  -H "Content-Type: application/json" \
  -H "x-api-key: backend_api_key_change_me" \
  -d '{
    "subject": "Question about API",
    "body": "How do I integrate your API?",
    "from": "developer@example.com",
    "tone": "professional"
  }'

# Process alert
curl -X POST http://localhost:3000/api/ai/process-alert \
  -H "Content-Type: application/json" \
  -H "x-api-key: backend_api_key_change_me" \
  -d '{
    "alert_type": "THRESHOLD",
    "monitor_name": "web-server-01",
    "metric": "CPU Usage",
    "current_value": 95
  }'
```

## Project Structure

```
n8n-ai-workflows/
├── backend/                 # Node.js API service
│   ├── src/
│   │   ├── server.js       # Express app
│   │   ├── routes/         # API endpoints
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Express middleware
│   │   └── utils/         # Utilities
│   ├── Dockerfile
│   └── package.json
├── n8n/                    # n8n workflows
│   └── workflows/
│       ├── email-manager.json
│       ├── monitoring-alerts.json
│       └── ai-email-reply.json
├── docker/                 # Docker configs
│   └── Dockerfile.n8n
├── scripts/                # Setup & test scripts
│   ├── setup.bat / .sh
│   └── test.bat / .sh
├── test-data/              # Sample payloads
│   ├── sample-emails.json
│   └── sample-alerts.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## n8n Setup

### 1. Import Workflows

1. Open n8n at http://localhost:5678
2. Go to **Workflows** → **Import from File**
3. Select files from `n8n/workflows/`

### 2. Configure Credentials

Create credentials in n8n Settings:

**Gmail OAuth2:**
- Settings → Credentials → New → Gmail OAuth2
- Enter Client ID and Client Secret from Google Cloud Console

**Notion API:**
- Settings → Credentials → New → Notion API
- Enter Integration Token from Notion

### 3. Activate Workflows

Toggle workflows to active status in n8n UI.

## Testing

```bash
# Run test script
# Windows
scripts\test.bat

# Linux/Mac
chmod +x scripts/test.sh
./scripts/test.sh
```

## Troubleshooting

### Services not starting
```bash
# Check Docker status
docker ps -a

# View logs
docker compose logs
```

### n8n not accessible
```bash
# Check if port is in use
netstat -an | findstr "5678"

# Restart n8n
docker compose restart n8n
```

### Backend API errors
```bash
# Check backend logs
docker compose logs backend

# Verify .env configuration
cat .env
```

### AI features not working
- Verify `GEMINI_API_KEY` is set in `.env`
- Check API quota in Google AI Studio

## Rate Limiting

The backend includes rate limiting:
- **Default:** 30 requests per 60 seconds per IP
- Configurable via `RATE_LIMIT_MAX_REQUESTS` and `RATE_LIMIT_WINDOW_MS`

## Caching

Response caching is enabled:
- **Default TTL:** 300 seconds (5 minutes)
- **Max items:** 500
- Configurable via `CACHE_TTL_SECONDS` and `CACHE_MAX_ITEMS`

## Logging

Logs are stored in:
- `backend/logs/app-YYYY-MM-DD.log` - All logs
- `backend/logs/error-YYYY-MM-DD.log` - Error only

## License

MIT License - See LICENSE file for details.
