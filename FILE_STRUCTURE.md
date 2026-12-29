# ResumeFixer - Project Directory Structure & File Guide

```
resume-fixer/
│
├── 📂 app/                              # Next.js App Router
│   ├── 📂 api/                          # API Routes
│   │   ├── 📂 audit/
│   │   │   └── route.ts                 # POST /api/audit - Gap analysis
│   │   ├── 📂 rewrite/
│   │   │   └── route.ts                 # POST /api/rewrite - Rewrite + interview prep
│   │   ├── 📂 auth/
│   │   │   └── route.ts                 # POST /api/auth - Signup/login
│   │   ├── 📂 payments/
│   │   │   └── 📂 create-order/
│   │   │       └── route.ts             # POST /api/payments/create-order
│   │   ├── 📂 export/
│   │   │   └── 📂 docx/
│   │   │       └── route.ts             # POST /api/export/docx
│   │   └── 📂 webhooks/
│   │       └── 📂 razorpay/
│   │           └── route.ts             # POST /api/webhooks/razorpay
│   ├── page.tsx                         # Home/landing page
│   ├── layout.tsx                       # Root layout
│   └── globals.css                      # Tailwind CSS + globals
│
├── 📂 components/                       # React Components
│   ├── ResumeUploader.tsx               # Upload form (resume + JD)
│   ├── GapScoreCard.tsx                 # Gap analysis display card
│   ├── ResumePreview.tsx                # Full rewrite preview + export
│   └── PaywallModal.tsx                 # Payment modal (Razorpay)
│
├── 📂 lib/                              # Utilities & Helpers
│   ├── claude.ts                        # Claude API calls (audit + rewrite)
│   ├── db.ts                            # PostgreSQL connection pool
│   ├── schemas.ts                       # Zod validation schemas
│   ├── parser.ts                        # PDF/DOCX parsing + PII scrubbing
│   └── security.ts                      # Rate limiting + auth helpers
│
├── 📂 db/                               # Database
│   └── schema.sql                       # PostgreSQL DDL (tables, indexes)
│
├── 📂 public/                           # Static assets (optional)
│
├── 📂 scripts/                          # Build & setup scripts
│   └── migrate.js                       # Database migration runner
│
├── middleware.ts                        # JWT auth middleware
│
├── 📄 package.json                      # Dependencies & scripts
├── 📄 tsconfig.json                     # TypeScript config
├── 📄 tailwind.config.js                # Tailwind CSS config
├── 📄 next.config.js                    # Next.js config
├── 📄 postcss.config.js                 # PostCSS config
├── 📄 .eslintrc.json                    # ESLint config
│
├── 📄 .env.example                      # Example env vars (copy to .env.local)
├── 📄 .gitignore                        # Git ignore rules
│
├── 📄 README.md                         # Main documentation
├── 📄 GETTING_STARTED.md                # Setup & local dev guide
├── 📄 DEPLOYMENT.md                     # Production deployment guide
│
└── 📄 vercel.json                       # Vercel deployment config
```

---

## 📋 File Descriptions

### Core Files

| File | Purpose |
|------|---------|
| `app/page.tsx` | Landing page with hero, stats, pricing, upload form |
| `app/layout.tsx` | Root layout (metadata, fonts, providers) |
| `middleware.ts` | JWT verification for protected routes |

### API Routes

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/audit` | POST | Gap analysis (free) |
| `/api/rewrite` | POST | Resume rewrite + interview prep (paid) |
| `/api/auth` | POST | Sign up / Login |
| `/api/payments/create-order` | POST | Create Razorpay order |
| `/api/export/docx` | POST | Export pack as DOCX |
| `/api/webhooks/razorpay` | POST | Payment webhook |

### Components

| Component | Use Case |
|-----------|----------|
| `ResumeUploader` | Textarea for resume + JD paste + submit |
| `GapScoreCard` | Display gap analysis results (match score, missing skills) |
| `ResumePreview` | Full preview of rewritten resume + cover + interview Q&A |
| `PaywallModal` | Razorpay payment integration modal |

### Libraries

| File | Contains |
|------|----------|
| `lib/claude.ts` | `runClaudeJson()`, `runClaudeAudit()`, `runClaudeRewrite()` |
| `lib/db.ts` | Database connection pool + transaction helpers |
| `lib/schemas.ts` | Zod schemas for validation (AuditReport, Pack, User, etc.) |
| `lib/parser.ts` | PII scrubbing, PDF/DOCX parsing, validation functions |
| `lib/security.ts` | Rate limiting, auth helpers |

---

## 🔄 Data Flow

```
┌──────────────────────────┐
│  User Uploads Resume+JD  │
└────────┬─────────────────┘
         │
         ▼
┌────────────────────────────────────────┐
│  POST /api/audit                       │
│  - Scrub PII                           │
│  - Call Claude Pass 1 (runClaudeAudit) │
│  - Validate JSON (Zod)                 │
│  - Store in job_runs (audit_json)      │
└────────┬───────────────────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Display Gap Score Card  │
│  (match_score, gaps)     │
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  User Clicks "Unlock" (₹149)         │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  POST /api/payments/create-order      │
│  - Create Razorpay order              │
│  - Open payment modal                 │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  User Completes Payment (Razorpay)    │
└────────┬─────────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  POST /api/webhooks/razorpay          │
│  - Verify signature                   │
│  - Deduct 1 credit (idempotent)       │
│  - Return to client                   │
└────────┬─────────────────────────────┘
         │
         ▼
┌───────────────────────────────────────────────┐
│  POST /api/rewrite                            │
│  - Check credits (transaction)                │
│  - Call Claude Pass 2 (runClaudeRewrite)      │
│  - Validate JSON (Zod)                        │
│  - Store pack_json + deduct credits           │
│  - Return pack                                │
└────────┬──────────────────────────────────────┘
         │
         ▼
┌──────────────────────────────────┐
│  Display Resume Preview Component │
│  - Rewritten bullets             │
│  - Cover letter                  │
│  - Interview Q&A                 │
└────────┬─────────────────────────┘
         │
         ▼
┌──────────────────────────────────────┐
│  User Clicks "Export DOCX"            │
│  - POST /api/export/docx              │
│  - Generate Document                  │
│  - Download file                      │
└──────────────────────────────────────┘
```

---

## 📦 Key Dependencies

| Package | Use |
|---------|-----|
| `next` | React framework |
| `react` | UI library |
| `tailwindcss` | Styling |
| `@anthropic-ai/sdk` | Claude API |
| `zod` | Schema validation |
| `pg` | PostgreSQL client |
| `bcryptjs` | Password hashing |
| `jose` | JWT signing |
| `docx` | DOCX generation |
| `pdf-parse` | PDF reading |
| `mammoth` | DOCX reading |
| `lucide-react` | Icons |
| `express-rate-limit` | Rate limiting |

---

## 🗄️ Database Schema Summary

```sql
users (id, email, password_hash, credits, created_at, updated_at)
job_runs (id, user_id, job_title, company, jd_raw, resume_scrubbed, audit_json, pack_json, status, created_at, updated_at)
credit_ledger (id, user_id, delta, reason, job_run_id, created_at)
payments (id, user_id, razorpay_payment_id, razorpay_order_id, amount_paise, credits_added, status, created_at, updated_at)
sessions (id, user_id, token, expires_at, created_at)
```

---

## 🔐 Environment Variables

```bash
# Claude API
ANTHROPIC_API_KEY=sk-ant-...

# Database
DATABASE_URL=postgresql://user:password@host:5432/db

# Payment (Razorpay)
RAZORPAY_KEY_ID=rzp_live_...
RAZORPAY_SECRET=your_secret

# Auth
JWT_SECRET=random-secret-string

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

---

## 🚀 Common Commands

```bash
# Development
npm run dev                    # Start dev server

# Build
npm run build                  # Production build
npm start                      # Run production server

# Linting
npm run lint                   # ESLint check

# Database
npm run db:migrate             # Run migrations

# Deployment
vercel deploy --prod           # Deploy to Vercel
```

---

## 📊 Key Metrics to Track

- **Gap Score accuracy:** Does match_score correlate with interview callbacks?
- **Conversion rate:** % of free audits → paid unlock
- **API costs:** Cost per audit vs. per rewrite vs. revenue
- **User feedback:** NPS, feature requests, bug reports
- **Performance:** Page load time, API response time, error rate

---

## 🧪 Testing Checklist

- [ ] Free gap analysis works
- [ ] Audit JSON schema is valid (Zod)
- [ ] Payment flow completes
- [ ] Credit deduction is idempotent
- [ ] Rewrite generates valid JSON
- [ ] DOCX export works
- [ ] No PII in logs
- [ ] Rate limiting triggers after N requests
- [ ] JWT auth protects routes
- [ ] Webhook signature verification works

---

## 🎯 Next Steps After Launch

1. Collect 10 real resume + JD pairs from beta users
2. Validate gap scores correlate to interview callbacks
3. Iterate on Claude prompts based on feedback
4. Add caching for repeated JD parsing
5. Set up analytics to track funnel
6. Plan next features (application tracker, mock interviews)

Good luck! 🚀
