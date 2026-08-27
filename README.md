# Agentflow_AI — Agentic AI Operations Automation Platform

**Agentflow_AI** is an enterprise-grade, full-stack AI Operations Automation Platform that turns natural-language prompts into executable visual workflows, coordinates execution across a chain of **5 cooperating AI agents**, connects to real third-party tools (Gmail, Slack, Discord, Google Sheets), and streams live execution telemetry over WebSockets.

---

## 🌟 Key Features


1. **AI-Powered Prompt-to-Workflow Engine**:
   - Compiles natural-language prompts into complete React Flow visual graphs.
   - Multi-tier generation: **OpenRouter API** $\rightarrow$ **Google Gemini SDK** $\rightarrow$ **Deterministic Rule-Based Graph Compiler** (10+ blueprint templates).
2. **Visual React Flow Drag-and-Drop Canvas**:
   - Interactive canvas with animated gradient edges, mini-map, and zoom controls.
   - Node Palette with 4 categories: **Triggers**, **AI Agents**, **Third-Party Actions**, and **Logic / Routers**.
   - Slide-out Node Inspector to configure dynamic variable templates (e.g. `{{node_trigger.output.messages[0].from}}`, `{{timestamp}}`).
3. **5 Cooperating Multi-Agent Orchestration Chain**:
   - 🧭 **Planner Agent**: Computes topological DAG node execution order, detects cycles, and emits confidence scoring.
   - ⚡ **Execution Agent**: Resolves variable templates and executes integration actions or AI reasoning tasks.
   - ✅ **Validation Agent**: Verifies output schema contracts and guarantees payload completeness.
   - 🛡️ **Recovery Agent**: Classifies failure causes (`MISSING_FIELDS`, `API_FAILURE`, `AUTH_EXPIRED`, `RATE_LIMIT`, `TRANSIENT`) and applies exponential backoff or escalation.
   - 📡 **Monitoring Agent**: Emits audit log events to MongoDB and streams live telemetry via WebSockets.
4. **Third-Party Tool Integrations with AES-256-GCM Encryption**:
   - **Gmail**: Inbound support triage and sending HTML/text emails.
   - **Slack**: Channel messages, incident alerts, and incoming webhooks.
   - **Discord**: Bot announcements, rich embeds, and war-room alerts.
   - **Google Sheets**: Appending ledger rows and reading ranges.
   - Sensitive OAuth tokens are encrypted at rest with `CREDENTIAL_ENCRYPTION_KEY`.
5. **Real-Time Live Observability & Notifications**:
   - Live streaming execution timeline with color-coded agent badges.
   - Operator execution controls: **Pause**, **Resume**, **Cancel**, and **Re-run**.
   - Real-time slide-out Notifications Drawer for alerts and escalations.
6. **Zero-Configuration Local Operation**:
   - Automatic in-memory database and background queue fallbacks so the entire platform runs out-of-the-box in local development even without MongoDB or Redis installed!

---

## 🛠️ Tech Stack

- **Frontend**: Next.js (Pages Router), React 18/19, Tailwind CSS, Zustand, Axios, React Flow (`@xyflow/react`), Socket.IO client, Lucide Icons.
- **Backend**: Node.js, Express, MongoDB & Mongoose (with high-performance in-memory fallback), BullMQ & Redis (with in-memory worker queue fallback), Socket.IO, JWT, bcryptjs (cost 12), Helmet, Morgan, Compression, Express-Validator, Crypto (AES-256-GCM).
- **AI Providers**: OpenRouter API, Google Gemini SDK, Deterministic Graph Architect.

---

## 📋 Prerequisites

- **Node.js**: `v18.0.0` or higher
- **npm**: `v9.0.0` or higher
- *(Optional)*: MongoDB and Redis (Platform automatically uses in-memory fallbacks if not running).

---

## 🚀 Quick Start Guide (Run Locally)

### 1. Clone & Open Workspace
```bash
cd "c:/Users/Administrator/OneDrive/Desktop/nxt wavw"
```

---

### 2. Backend Setup & Launch

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install backend dependencies:
   ```bash
   npm install
   ```

3. Ensure `.env` is present (pre-configured with secure defaults):
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:3000

   MONGODB_URI=mongodb://127.0.0.1:27017/agentflow
   REDIS_HOST=127.0.0.1
   REDIS_PORT=6379

   JWT_SECRET=agentflow_jwt_secure_secret_development_key_2026!
   CREDENTIAL_ENCRYPTION_KEY=agentflow-32-byte-secret-encryption-key-dev!
   ```

4. Start the backend server:
   ```bash
   npm run dev
   # or
   node server.js
   ```

   The backend will start on **`http://localhost:5000`** and output:
   ```text
   🚀 Agentflow_AI Backend API running on port 5000
   📡 WebSocket server active on port 5000
   ```

---

### 3. Frontend Setup & Launch

1. In a new terminal window, navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install frontend dependencies:
   ```bash
   npm install
   ```

3. Start the Next.js development server:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to:
   ```text
   http://localhost:3000
   ```

---

## 🧪 Testing the Platform & User Flows

### Step 1: Create an Account
1. Open `http://localhost:3000/register`.
2. Enter your name, email (e.g. `operator@agentflow.io`), password, and select **Operator** or **Admin**.
3. Click **Create Operator Account**. You will be logged in with a persistent JWT session.

### Step 2: Generate a Workflow with AI
1. Go to **AI Builder** (`/workflows/builder`).
2. Type any automation prompt, for example:
   > *"Monitor support emails in Gmail, classify urgency and sentiment with AI, alert the team on Slack, and log the ticket into Google Sheets."*
3. Click **Generate Workflow Graph**.
4. Switch to the **Visual Graph Canvas** tab to see your generated nodes and animated edges!
5. Click **Save & Execute Pipeline**.

### Step 3: Observe Real-Time Multi-Agent Telemetry
1. You will be redirected to the **Execution Telemetry** page (`/executions/[id]`).
2. Watch the live timeline stream events step-by-step:
   - 🧭 **Planner Agent**: DAG topological sort and confidence score.
   - ⚡ **Execution Agent**: Resolving variables and running node handlers.
   - ✅ **Validation Agent**: Output contract validation.
   - 🛡️ **Recovery Agent**: Error classification and retry logic.
   - 📡 **Monitoring Agent**: Emitting timestamps and audit records.
3. Test the **Pause**, **Resume**, and **Cancel** controls in real time.

### Step 4: Configure Third-Party Integrations
1. Navigate to **Integrations** (`/integrations`).
2. Click **Connect OAuth** or **Manual Key** on Gmail, Slack, Discord, or Google Sheets.
3. Click **Test Connection** to execute live health diagnostic pings.

---

## 📂 Project Architecture

```text
nxt wavw/
├── spec.md                          # Platform Specification & Requirements
├── README.md                        # Complete Run Instructions & Documentation
│
├── backend/                         # Express & Node.js Backend
│   ├── package.json
│   ├── server.js                    # HTTP + Socket.IO Server Setup
│   ├── .env                         # Environment Configuration
│   └── src/
│       ├── config/                  # DB, Socket, and Env Config
│       ├── models/                  # User, Workflow, Execution, Logs, Integrations
│       ├── agents/                  # Planner, Execution, Validation, Recovery, Monitor, Orchestrator
│       ├── integrations/            # Gmail, Slack, Discord, Sheets, AES-256-GCM Crypto
│       ├── services/                # Business Logic (Auth, Workflows, AI, Executions, Integrations)
│       ├── controllers/             # REST Controllers
│       ├── routes/                  # Express API Routes
│       ├── middleware/              # JWT Auth, Rate Limiter, Validation, Error Handler
│       └── queues/                  # BullMQ and In-Memory Queue Worker
│
└── frontend/                        # Next.js Pages Router Frontend
    ├── package.json
    ├── next.config.js
    ├── tailwind.config.js
    ├── src/
    │   ├── styles/globals.css       # Dark Operator Aesthetics & React Flow Styles
    │   ├── store/                   # Zustand Stores (Auth, Workflows, Executions, Notifications)
    │   ├── services/                # Axios API and Socket.IO Clients
    │   ├── components/
    │   │   ├── layout/              # AppShell, Sidebar, Header, NotificationDrawer
    │   │   ├── dashboard/           # MetricGrid, RecentWorkflows, AIActivityFeed
    │   │   ├── canvas/              # WorkflowCanvas, CustomNodes, NodePalette, NodeConfigPanel, Toolbar
    │   │   ├── builder/             # PromptInputPanel, TemplateSelector
    │   │   ├── execution/           # ExecutionTimeline, AgentBadge, ExecutionControls
    │   │   └── integrations/        # IntegrationCard, ConnectModal, IntegrationTestModal
    │   └── pages/                   # Next.js Pages (/, /login, /register, /dashboard, /workflows, /executions, /integrations, /settings)
```

---

## 🌐 Complete API Endpoints Reference

| Method | Endpoint | Description | Protected |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/health` | System health check, uptime, and database/queue status | Public |
| `POST` | `/api/auth/register` | Register new user account | Public |
| `POST` | `/api/auth/login` | Sign in & receive JWT token | Public |
| `GET` | `/api/auth/me` | Get authenticated user profile | Yes |
| `GET` | `/api/workflows/dashboard` | Dashboard metrics & AI reasoning feed | Yes |
| `GET` | `/api/workflows` | List workflows with search/filter | Yes |
| `POST` | `/api/workflows` | Create workflow manually | Yes |
| `POST` | `/api/workflows/generate` | AI prompt-to-workflow generation | Yes |
| `GET` | `/api/workflows/:id` | Get workflow by ID | Yes |
| `PUT` | `/api/workflows/:id` | Update workflow graph & nodes | Yes |
| `POST` | `/api/workflows/:id/duplicate`| Clone workflow | Yes |
| `POST` | `/api/workflows/:id/execute` | Queue & orchestrate workflow execution | Yes |
| `DELETE`| `/api/workflows/:id` | Delete workflow | Yes |
| `GET` | `/api/executions` | List execution history | Yes |
| `GET` | `/api/executions/:id` | Get execution snapshot & outputs | Yes |
| `GET` | `/api/executions/:id/timeline` | Get multi-agent timeline events | Yes |
| `POST` | `/api/executions/:id/pause` | Pause running execution | Yes |
| `POST` | `/api/executions/:id/resume` | Resume paused execution | Yes |
| `POST` | `/api/executions/:id/cancel` | Cancel active execution | Yes |
| `GET` | `/api/integrations` | List integration providers & status | Yes |
| `GET` | `/api/integrations/status` | Get health summary of providers | Yes |
| `GET` | `/api/integrations/oauth/:provider/start` | Start OAuth handshake | Yes |
| `POST` | `/api/integrations` | Save encrypted credentials / webhooks | Yes |
| `POST` | `/api/integrations/:provider/test` | Test integration connection health | Yes |
| `GET` | `/api/notifications` | List user notifications | Yes |
| `PUT` | `/api/notifications/:id/read`| Mark notification(s) as read | Yes |

---

## 🔒 Security Specifications

- **Password Security**: Bcrypt with salt cost factor 12.
- **Session Tokens**: Signed JSON Web Tokens with configurable expiration.
- **Credential Storage**: AES-256-GCM symmetric encryption with initialization vectors and auth tags.
- **API Hardening**: Helmet HTTP headers, CORS origin isolation, and Rate Limiting on authentication routes.
