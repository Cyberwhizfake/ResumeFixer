# Deployment Guide - ResumeFixer

## 🚀 Deploy to Vercel (5 minutes)

### Prerequisites
- GitHub account with repo pushed
- Vercel account (free tier OK)
- Environment variables ready (see below)

### Step 1: Connect to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repo
4. Click "Import"

### Step 2: Set Environment Variables

In Vercel dashboard → Project Settings → Environment Variables:

```
ANTHROPIC_API_KEY = sk-ant-...
DATABASE_URL = postgresql://user:password@host:5432/db
RAZORPAY_KEY_ID = rzp_live_...
RAZORPAY_SECRET = your_secret
JWT_SECRET = strong-random-string-here
NEXT_PUBLIC_APP_URL = https://your-domain.vercel.app
NODE_ENV = production
```

**How to get each:**

| Variable | Where to Get |
|----------|--------------|
| `ANTHROPIC_API_KEY` | [console.anthropic.com](https://console.anthropic.com) → API Keys |
| `DATABASE_URL` | Supabase/Neon → Connection String |
| `RAZORPAY_KEY_ID` | [dashboard.razorpay.com](https://dashboard.razorpay.com) → Settings → Keys |
| `RAZORPAY_SECRET` | Same as above |
| `JWT_SECRET` | Generate: `openssl rand -base64 32` |

### Step 3: Deploy

```bash
# Method 1: Auto-deploy (via GitHub)
# Just push to main branch - Vercel deploys automatically

git add .
git commit -m "Deploy to production"
git push origin main

# Method 2: Manual deploy
vercel deploy --prod
```

### Step 4: Verify Deployment

- Visit your Vercel URL
- Try the free gap analysis
- Check logs: Vercel Dashboard → Deployment → Logs

---

## 🗄️ Database Setup (Supabase)

### Create Supabase Project

1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Fill in: Project name, Database password, Region (closest to users)
4. Click "Create new project" (wait 2-3 minutes)

### Load Schema

1. In Supabase dashboard → SQL Editor
2. Click "New Query"
3. Paste contents of `db/schema.sql`
4. Click "Run"

### Get Connection String

1. In Supabase dashboard → Settings → Database
2. Copy "Connection pooling" string (Vercel works best with pooling)
3. Add to Vercel env as `DATABASE_URL`

---

## 💳 Payments Setup (Razorpay)

### For Testing (India)

1. Create account at [razorpay.com](https://razorpay.com)
2. Go to Dashboard → Settings → API Keys
3. Use **Test** keys (not Live)
4. Add to Vercel env variables

**Test Card:**
- Number: `4111111111111111`
- Expiry: `12/25`
- CVV: `123`

### For Production (Go Live)

1. Complete KYC on Razorpay dashboard
2. Switch to **Live** keys in Settings
3. Update Vercel env variables with Live keys
4. Update payment modal to use Live keys

---

## 🔐 Production Checklist

Before going live:

- [ ] Database configured (Supabase/Neon)
- [ ] All environment variables set in Vercel
- [ ] HTTPS enabled (automatic on Vercel)
- [ ] Error tracking set up (optional: Sentry)
- [ ] Rate limiting configured (switch to Redis)
- [ ] Razorpay test → Live keys
- [ ] Anti-fraud disclaimer visible
- [ ] Terms of Service drafted
- [ ] Privacy policy drafted
- [ ] Email support alias set up
- [ ] Monitoring/alerts configured
- [ ] Database backups enabled (Supabase auto-backup)

---

## 📊 Monitoring & Analytics

### View Logs

```bash
# Real-time logs
vercel logs

# Production logs only
vercel logs --prod
```

### Database Metrics (Supabase)

- Supabase Dashboard → Home → Metrics
- Monitor: Connections, Query time, Database size

### Error Tracking (Optional - Sentry)

1. Create account at [sentry.io](https://sentry.io)
2. Create new Next.js project
3. Add Sentry DSN to `.env.local` and Vercel

```
NEXT_PUBLIC_SENTRY_DSN=https://key@sentry.io/project
```

---

## 🔄 Continuous Deployment

### Auto-Deploy on Push

Vercel automatically deploys on `git push origin main` (default branch).

### Rollback if Issues

1. Vercel Dashboard → Deployments
2. Click deployment to rollback
3. Click "Redeploy"

---

## 📈 Scaling Recommendations

| When | Action |
|------|--------|
| **1-100 users/month** | Current setup (Vercel free + Supabase free) |
| **100-1,000 users/month** | Upgrade Supabase (plan: $25/month) |
| **1,000-10,000 users/month** | Vercel Pro ($20/month) + Supabase Pro |
| **10,000+ users/month** | Multi-region, Redis for rate limiting, CDN |

---

## 🆘 Troubleshooting

### "Database connection failed"

```bash
# Test connection string
psql $DATABASE_URL -c "SELECT version();"

# Verify env var in Vercel
vercel env ls
```

### "ANTHROPIC_API_KEY not found"

```bash
# Verify in Vercel dashboard
# Settings → Environment Variables

# Or redeploy after adding:
vercel deploy --prod
```

### "Rate limit exceeded"

- Claude API: Wait 60s or upgrade plan
- Vercel: Automatic, no action needed
- Custom: Switch to Redis in `lib/security.ts`

### "Payment webhook not firing"

1. Vercel Dashboard → Logs → check for 200 responses
2. Razorpay Dashboard → Settings → Webhooks → verify URL matches `/api/webhooks/razorpay`
3. Check webhook signature verification in `app/api/webhooks/razorpay/route.ts`

---

## 🎯 Launch Marketing

After deployment:

1. **Post on social media**
   - Twitter: "ResumeFixer just launched! 50 resume rejections? See your gaps in 30 seconds."
   - LinkedIn: Share your anti-fraud stance + before/after examples

2. **Beta testers**
   - Ask first 20 users for testimonials (screenshot + name optional)

3. **Campus partnerships**
   - Offer discounted packs to placement cells

4. **Content marketing**
   - Blog: "Why 50+ resumes fail ATS (and how to fix it)"
   - Reddit: r/jobs, r/cscareerquestions

---

## 📞 Support

- **Email:** support@resumefixer.com
- **GitHub Issues:** Report bugs
- **Twitter DM:** Quick questions

---

## 🚨 Emergency Procedures

### Database is down

1. Supabase Dashboard → Check Status
2. If down > 1 hour: Switch to backup database
3. Notify users of maintenance

### Payment processing broken

1. Check Razorpay status: https://status.razorpay.com
2. Verify webhook URL in Razorpay settings
3. Manual credit addition (admin script)

### High error rate

1. Vercel Dashboard → Logs → check errors
2. Rollback to last stable deployment
3. Fix and redeploy

---

## 💡 Tips for Success

✅ Monitor Claude API usage (can get expensive if prompts are too verbose)
✅ Cache JD parsing results (same job description = same analysis)
✅ Set up analytics to track: gap scores, conversion rate, avg credits used
✅ Collect user feedback after each pack download
✅ A/B test pricing ($99 vs $149 vs $199)
✅ Track NPS (Net Promoter Score) with quick survey

---

## 🎊 Congrats!

Your ResumeFixer is now live. Ship it, get feedback, iterate!
