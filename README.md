<p align="center">
  <img src="https://img.shields.io/badge/GovGuard-AI%20Governance-6366f1?style=for-the-badge&logo=shield&logoColor=white" alt="GovGuard" />
</p>

<h1 align="center">
  🛡️ GovGuard
</h1>

<h3 align="center">
  Autonomous AI Agents with Cryptographic Guardrails
</h3>

<p align="center">
  <strong>Powered by ArmorIQ</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/TailwindCSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="TailwindCSS" />
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite" />
  <img src="https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white" alt="Docker" />
  <img src="https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

---

## 🎯 What is GovGuard?

**GovGuard** is an enterprise-grade AI Agent Governance Platform that enables autonomous AI agents to execute enterprise workflows while maintaining cryptographic authorization guardrails.

Every AI action is **verified**, every decision is **auditable**, and every authorization is **cryptographically signed**.

### The Problem

AI agents are becoming autonomous — but enterprises need **governance**, **compliance**, and **audit trails**. Without guardrails, autonomous AI agents are a security liability.

### The Solution

GovGuard wraps every AI agent action in a cryptographic authorization layer powered by **ArmorIQ**:

1. **AI Plans** — The LLM dynamically generates task workflows
2. **Cryptographic Signing** — Every plan is hashed (SHA-256) and signed (RSA)
3. **Policy Evaluation** — Each action is evaluated against security policies
4. **Autonomous Execution** — Authorized actions execute immediately
5. **Automatic Holds** — Unauthorized actions are held for human approval
6. **Approval Receipts** — Every approval generates a cryptographic receipt
7. **Full Audit Trail** — Every action is immutably logged

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        GOVGUARD PLATFORM                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐      │
│  │   React UI   │───▶│  FastAPI     │───▶│   SQLite     │      │
│  │   + Vite     │    │  Backend     │    │   Database   │      │
│  │   + Tailwind │◀───│  + Python    │◀───│              │      │
│  └──────────────┘    └──────┬───────┘    └──────────────┘      │
│                             │                                   │
│                    ┌────────┴────────┐                          │
│                    │                 │                          │
│              ┌─────▼─────┐   ┌──────▼──────┐                  │
│              │  AI Agent  │   │   ArmorIQ   │                  │
│              │  Engine    │   │   SDK       │                  │
│              │            │   │             │                  │
│              │ • LLM Plan │   │ • capture() │                  │
│              │ • Execute  │   │ • invoke()  │                  │
│              │ • Resume   │   │ • approve() │                  │
│              └─────┬──────┘   │ • sign()    │                  │
│                    │          └──────┬──────┘                  │
│              ┌─────▼──────┐  ┌──────▼──────┐                  │
│              │  Enterprise │  │   Policy    │                  │
│              │  Tools      │  │   Engine    │                  │
│              │             │  │             │                  │
│              │ • Email     │  │ • Risk Score│                  │
│              │ • Slack     │  │ • Rules     │                  │
│              │ • Calendar  │  │ • Threshold │                  │
│              │ • HR DB     │  │ • SOC2/GDPR │                  │
│              │ • Admin     │  │             │                  │
│              │ • Finance   │  │             │                  │
│              │ • Directory │  │             │                  │
│              └─────────────┘  └─────────────┘                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### 🤖 AI-Powered Planning
- Natural language input — *"Onboard Sarah Williams as Senior Backend Engineer"*
- LLM dynamically generates task workflows (no hardcoded logic)
- Supports OpenAI GPT-4 or intelligent demo mode

### 🔐 ArmorIQ Cryptographic Guardrails
- `capture_plan()` — SHA-256 hashing + RSA digital signatures
- `invoke()` — Real-time policy evaluation per action
- Cryptographic approval receipts with verifiable signatures
- Zero-trust architecture — every action verified

### 📊 Enterprise Dashboard
- Real-time metrics: running agents, pending approvals, held actions
- Interactive charts with execution timelines
- Activity feed with live updates

### 🎮 Agent Console
- Natural language onboarding interface
- Real-time execution timeline with animated steps
- Visual distinction between allowed and held actions
- One-click navigation to approval center

### 👥 Recruiter Dashboard (New!)
- PDF Resume Upload & Parsing
- LLM automatically extracts Candidate Profiles & Risk Factors
- Real-time Candidate Status tracking
- 1-Click "Approve" (Triggers ArmorIQ workflow)
- 1-Click "Reject" (Sends instant rejection email)

### 📧 Automated Email Workflows (New!)
- Seamless integration with Google SMTP
- Cryptographically-triggered onboarding emails
- Instant rejection emails for denied candidates
- Bypasses email triggering until HR Manager signs off on high-risk access

### ✅ Approval Center
- Professional approval interface with risk scoring
- Color-coded risk badges (green/amber/red)
- Confirmation modals with approver verification
- Cryptographic receipt generation on approval

### 📜 Audit Trail
- Immutable, searchable audit logs
- Cryptographic receipt verification
- CSV export for compliance reporting
- Filterable by event type, session, date range

### 🛡️ Policy Engine
- Configurable allowed/restricted action lists
- Risk scoring (0-100) per action category
- Adjustable risk thresholds
- SOC2/GDPR/ISO 27001 compliance readiness

---

## 📁 Project Structure

```
GovGuard/
├── backend/
│   ├── main.py                 # FastAPI application
│   ├── requirements.txt        # Python dependencies
│   ├── config/
│   │   └── settings.py         # Application configuration
│   ├── database/
│   │   ├── engine.py           # SQLAlchemy async engine
│   │   └── init_db.py          # Database initialization
│   ├── models/                 # SQLAlchemy models
│   │   ├── user.py
│   │   ├── session.py
│   │   ├── plan.py
│   │   ├── action.py
│   │   ├── approval.py
│   │   ├── receipt.py
│   │   └── audit_log.py
│   ├── schemas/                # Pydantic request/response models
│   ├── core/
│   │   ├── armoriq.py          # ArmorIQ SDK implementation
│   │   ├── crypto.py           # Cryptographic utilities
│   │   └── policy_engine.py    # Policy evaluation engine
│   ├── tools/                  # Mock enterprise tool executors
│   │   ├── email_tool.py
│   │   ├── slack_tool.py
│   │   ├── calendar_tool.py
│   │   ├── hr_database_tool.py
│   │   ├── admin_tool.py
│   │   ├── finance_tool.py
│   │   └── directory_tool.py
│   ├── agents/
│   │   ├── onboarding_agent.py # AI onboarding agent
│   │   └── llm_service.py      # LLM abstraction layer
│   └── api/                    # API route handlers
│       ├── agents.py
│       ├── approvals.py
│       ├── audit.py
│       ├── dashboard.py
│       ├── policies.py
│       └── settings.py
│
├── frontend/
│   ├── src/
│   │   ├── App.tsx             # Root component + routing
│   │   ├── index.css           # Global styles + design system
│   │   ├── types/              # TypeScript type definitions
│   │   ├── services/           # API client
│   │   ├── hooks/              # Custom React hooks
│   │   ├── contexts/           # React context providers
│   │   ├── layouts/            # Dashboard layout + sidebar
│   │   ├── components/         # Reusable UI components
│   │   │   ├── ui/             # Base UI primitives
│   │   │   ├── CommandPalette.tsx
│   │   │   ├── ThinkingAnimation.tsx
│   │   │   └── ExecutionTimeline.tsx
│   │   └── pages/              # Application pages
│   │       ├── LandingPage.tsx
│   │       ├── Dashboard.tsx
│   │       ├── AgentConsole.tsx
│   │       ├── ApprovalCenter.tsx
│   │       ├── AuditTimeline.tsx
│   │       ├── Policies.tsx
│   │       └── Settings.tsx
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── package.json
│
├── docker-compose.yml
├── .gitignore
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites

- **Python 3.11+**
- **Node.js 18+**
- **npm 9+**

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/govguard.git
cd govguard

# Backend setup
cd backend
python -m venv venv
venv\Scripts\activate        # Windows
# source venv/bin/activate   # macOS/Linux
pip install -r requirements.txt

# Frontend setup
cd ../frontend
npm install
```

### Running Locally

```bash
# Terminal 1 — Start Backend
cd backend
uvicorn main:app --reload --port 8000

# Terminal 2 — Start Frontend
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

### Docker

```bash
docker-compose up --build
```

Open **http://localhost:3000** in your browser.

### ☁️ Vercel Deployment

GovGuard is configured for seamless monorepo deployment on Vercel via the `vercel.json` configuration.

1. Connect your GitHub repository to Vercel.
2. Vercel will automatically detect the frontend and backend services.
3. The FastAPI backend runs on Vercel Serverless Functions using the `/tmp` directory for ephemeral SQLite storage.
4. Set your environment variables (`SMTP_USER`, `SMTP_PASSWORD`) in the Vercel dashboard.

---

## 🎬 Demo Script (3 Minutes)

### 1. Landing Page (15s)
- Show the product landing page
- Click **"Launch Demo →"**

### 2. Dashboard (15s)
- Show enterprise metrics and charts
- Point out real-time activity feed

### 3. Agent Console — The Hero Demo (60s)
- Type: **"Onboard Sarah Williams as Senior Backend Engineer"**
- Add additional request: **"Also grant admin access"**
- Click **"Run Agent"**
- Watch:
  - AI thinking animation
  - Plan generation + cryptographic signing
  - Actions executing one by one ✓
  - **"Grant Admin Access" → HELD** ⚠️
  - Timeline shows warning state

### 4. Approval Center (30s)
- Navigate to Approval Center
- See the held action with **risk score 85**
- Click **Approve** → enter approver name
- See cryptographic receipt hash generated

### 5. Execution Resumes (15s)
- Return to Agent Console
- Click **Resume** — watch held action complete ✓
- Session status: **Completed**

### 6. Audit Trail (15s)
- Navigate to Audit Trail
- Show complete history with receipt hashes
- Filter by session

### 7. Policies (10s)
- Show allowed vs restricted actions
- Show risk thresholds that triggered the hold

---

## 🔧 Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React + TypeScript | UI framework |
| Styling | TailwindCSS | Utility-first CSS |
| Animations | Framer Motion | Smooth transitions |
| Charts | Recharts | Data visualization |
| Icons | Lucide React | Beautiful icons |
| Backend | FastAPI | High-performance API |
| ORM | SQLAlchemy | Database operations |
| Database | SQLite | Lightweight persistence |
| Crypto | cryptography (Python) | RSA + SHA-256 |
| Validation | Pydantic | Schema validation |
| Containers | Docker | Deployment |

---

## 🛡️ Security Architecture

```
User Request
    │
    ▼
┌─────────────────┐
│  AI Agent Plans  │ ← LLM generates workflow
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ capture_plan()  │ ← SHA-256 hash + RSA signature
└────────┬────────┘
         │
    For each action:
         │
         ▼
┌─────────────────┐
│   invoke()      │ ← Policy engine evaluation
└────────┬────────┘
         │
    ┌────┴────┐
    │         │
    ▼         ▼
 ALLOWED    HELD
    │         │
    ▼         ▼
 Execute   Approval
 Tool      Required
    │         │
    │         ▼
    │    ┌─────────┐
    │    │ approve()│ ← Cryptographic receipt
    │    └────┬────┘
    │         │
    ▼         ▼
┌─────────────────┐
│   Audit Log     │ ← Immutable record
└─────────────────┘
```

---

## 🔮 Future Scope

- [ ] Multi-agent orchestration
- [ ] Real LLM integration (GPT-4, Claude, Gemini)
- [ ] Webhook notifications
- [ ] SAML/SSO authentication
- [ ] Role-based access control
- [ ] Real-time WebSocket updates
- [ ] Kubernetes deployment
- [ ] Compliance report generation
- [ ] Agent marketplace
- [ ] Custom policy DSL

---

## 📄 License

MIT License — Built with ❤️ for the Bengaluru AI Hackathon 2026

---

<p align="center">
  <strong>GovGuard</strong> — Because autonomous AI needs accountable governance.
</p>
