# Getting Started - ResumeFixer

## Quick Start (5 minutes)

### 1. Install & Run

```bash
npm install
npm run dev
```

Navigate to http://localhost:3000

### 2. Try It Out

Paste a sample resume and job description to see the **free gap analysis**.

**Sample Resume:**
```
John Doe | john@example.com
Senior Frontend Engineer, 5+ years

Experience:
- Led React migration project, reduced bundle size 40%
- Built TypeScript component library used by 50+ engineers
- Mentored 3 junior developers

Skills: React, TypeScript, Node.js, AWS, PostgreSQL
```

**Sample JD:**
```
Senior Frontend Engineer - TechCorp
5+ years React and TypeScript required
Experience with Kubernetes and Docker
Built applications at scale (1M+ users)
```

Expected Gap Score: **~65-75%**

---

## Environment Setup

### Create `.env.local`

```bash
cp .env.example .env.local
```

### Fill in Required Variables

```env
# REQUIRED: Anthropic API Key (get from console.anthropic.com)
ANTHROPIC_API_KEY=sk-ant-...

# REQUIRED: PostgreSQL Database URL
DATABASE_URL=postgresql://localhost:5432/resume_fixer

# OPTIONAL: Razorpay (for payments, can test with mock)
RAZORPAY_KEY_ID=rzp_test_...
RAZORPAY_SECRET=test_secret_...

# OPTIONAL: Auth (use strong secret in production)
JWT_SECRET=dev-secret-key-change-in-prod

# Optional
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development
```

---

## Database Setup (Local PostgreSQL)

### macOS (using Homebrew)

```bash
# Install PostgreSQL
brew install postgresql@15

# Start service
brew services start postgresql@15

# Create database
createdb resume_fixer

# Load schema
psql resume_fixer < db/schema.sql

# Verify tables
psql resume_fixer -c "\dt"
```

### Linux (Ubuntu/Debian)

```bash
# Install
sudo apt update
sudo apt install postgresql postgresql-contrib

# Create database
sudo -u postgres createdb resume_fixer

# Load schema
sudo -u postgres psql resume_fixer < db/schema.sql
```

### Windows

Download PostgreSQL installer: https://www.postgresql.org/download/windows/

Then:
```bash
createdb resume_fixer
psql -U postgres resume_fixer < db/schema.sql
```

---

## Available Scripts

```bash
# Development server (auto-reload)
npm run dev

# Production build
npm run build

# Start production server
npm start

# Linting
npm run lint

# Database migration (if needed)
npm run db:migrate
```

---

## Testing the API Locally

### 1. Test Audit Endpoint

```bash
curl -X POST http://localhost:3000/api/audit \
  -H "Content-Type: application/json" \
  -d '{
    "resume_text": "John Doe\nExperience: 5+ years React, TypeScript\nBuilt component library",
    "jd_text": "Senior Frontend Engineer\nRequirements: React, TypeScript, Kubernetes, 1M+ user scale",
    "job_title": "Senior Frontend Engineer"
  }'
```

Expected Response:
```json
{
  "success": true,
  "job_run_id": "...",
  "audit": {
    "match_score": 72,
    "verified_matches": ["React", "TypeScript"],
    "missing_requirements": ["Kubernetes"],
    "missing_skills": ["Docker"],
    "formatting_risks": [],
    "summary": "..."
  }
}
```

### 2. Test Authentication

```bash
# Signup
curl -X POST "http://localhost:3000/api/auth?action=signup" \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'

# Login
curl -X POST "http://localhost:3000/api/auth?action=login" \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "password123"}'
```

---

## Troubleshooting

### "Cannot find module '@anthropic-ai/sdk'"

```bash
npm install
npm run dev
```

### "ECONNREFUSED 127.0.0.1:5432" (Database connection error)

Check PostgreSQL is running:
```bash
# macOS
brew services list

# Linux
sudo systemctl status postgresql

# Windows
Services app → PostgreSQL
```

### "Missing ANTHROPIC_API_KEY"

```bash
# Verify .env.local exists
cat .env.local

# Get key from https://console.anthropic.com
# Add to .env.local: ANTHROPIC_API_KEY=sk-ant-...
```

### Claude API rate limited

Add delays in testing or upgrade API plan at console.anthropic.com

### "Invalid JWT" on requests

Restart dev server:
```bash
npm run dev
```

---

## Project Structure Quick Reference

| File/Folder | Purpose |
|-------------|---------|
| `app/page.tsx` | Landing page |
| `app/api/audit/route.ts` | Gap analysis endpoint |
| `app/api/rewrite/route.ts` | Resume rewrite endpoint |
| `lib/claude.ts` | Claude API calls |
| `lib/schemas.ts` | TypeScript/Zod types |
| `components/` | React components |
| `db/schema.sql` | Database structure |

---

## Next Steps

1. **Test locally** - Run the app, upload a resume
2. **Collect real data** - Gather 10 resume + JD pairs
3. **Deploy** - Push to Vercel with production env vars
4. **Monitor** - Track API usage and user feedback
5. **Iterate** - Refine prompts based on results

---

## Common Questions

**Q: Can I use Supabase instead of local PostgreSQL?**
A: Yes! Set `DATABASE_URL` to your Supabase connection string.

**Q: How do I test payments?**
A: Use Razorpay test mode keys (get from https://dashboard.razorpay.com)

**Q: Can I modify the resume rewrite prompt?**
A: Yes, edit `lib/claude.ts` → `runClaudeRewrite()` function

**Q: How much does Claude API cost?**
A: ~₹2-3 per audit, ~₹8-10 per rewrite. See pricing at https://www.anthropic.com/pricing

---

## Need Help?

- Check logs: `npm run dev` shows errors
- Database issues: `psql resume_fixer -c "SELECT * FROM users;"`
- API issues: Use curl to test endpoints directly
