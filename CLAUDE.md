# Tri-Cities Business Directory - Project Context

## Project Overview

**tricitiesbusinesses.com** is a full-featured, SEO-optimized local business directory for service-based businesses in the Tri-Cities area (Kennewick, Pasco, Richland, WA). Built as both a lead generation tool for digital-helper.com and a standalone revenue-generating product.

## Purpose

1. **Lead Generation**: Funnel warm leads to digital-helper.com via "Improve Your Listing" CTAs targeting businesses with low SEO scores
2. **Revenue Generation**: Monetize via premium listings (Stripe subscriptions: Premium $29/mo, Spotlight $79/mo)
3. **Community Value**: Provide a valuable local business discovery tool for Tri-Cities residents

## Tech Stack

### Core Framework
- **Next.js 15.4.10** with App Router - SSG/ISR for SEO performance, React Server Components
- **TypeScript** - Full type safety across codebase
- **Tailwind CSS 4** - Utility-first styling
- **shadcn/ui** - Pre-built accessible UI components

### Backend & CMS
- **Payload CMS 3.75** - Runs inside Next.js, TypeScript-native, admin panel at `/admin`
- **Neon PostgreSQL** - Serverless Postgres with branching
- **Drizzle ORM** - Type-safe database queries (via Payload's Postgres adapter)

### Integrations
- **Google Maps Platform** - Places API (GBP scraping), Maps JS API (interactive maps)
- **Stripe** - Payment processing, subscriptions, customer portal
- **Resend** - Transactional emails, lead notifications
- **@vis.gl/react-google-maps** - React components for Google Maps

### Hosting
- **Vercel** - Edge-optimized hosting, automatic ISR, preview deployments

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│              Vercel (Single Deployment)                  │
├─────────────────────────────────────────────────────────┤
│  Next.js 15 App    │  Payload CMS    │  API Routes      │
│  (Frontend)        │  (Admin Panel)  │  /api/*          │
│  /(frontend)       │  /admin         │                  │
│  /(dashboard)      │                 │                  │
└────────────┬───────────────┬──────────────┬─────────────┘
             │               │              │
             └───────────────▼──────────────┘
                      Neon PostgreSQL

External Services:
├── Google Places API (business data scraping)
├── Google Maps JS API (interactive maps)
├── Stripe (payments & subscriptions)
├── Resend (email notifications)
└── digital-helper.com (lead funnel target)
```

## Data Model

### Collections (Payload CMS)

**8 Main Collections:**

1. **Users** - Auth-enabled, roles (admin/business_owner/subscriber), Stripe customer data
2. **Media** - File uploads with responsive image sizes
3. **Businesses** - Main listings with GBP data, SEO scores, premium tiers, hours, gallery
4. **Categories** - 30 service categories (self-referencing for hierarchy)
5. **Cities** - 3 Tri-Cities locations (Kennewick, Pasco, Richland)
6. **Reviews** - User reviews with moderation workflow (pending/approved/rejected)
7. **Leads** - Lead tracking with priority scoring, intent classification, UTM tracking
8. **Pages** - CMS-managed static content pages

## Page Architecture

### URL Structure

```
/                              → Homepage (hero, search, categories, featured businesses)
/[city]                        → City landing page (3 pages: kennewick, pasco, richland)
/[city]/[category]             → Category pages (90 pages: 3 cities × 30 categories) ← SEO money pages
/business/[slug]               → Business detail pages (dynamic, 500+)
/search                        → Search results with filters
/claim                         → Claim your business flow
/login                         → Business owner login
/dashboard                     → Authenticated business owner area
/dashboard/business/[id]       → Business management (edit, hours, analytics, subscription)
/about, /contact               → Static informational pages
/privacy, /terms               → Legal pages
```

### Programmatic SEO Strategy

**90 SEO Landing Pages** targeting "best {category} in {city}" searches:
- Kennewick × 30 categories = 30 pages
- Pasco × 30 categories = 30 pages
- Richland × 30 categories = 30 pages

Each page includes:
- H1: "Best {Category} in {City}, WA"
- Business listings filtered by city + category
- Schema.org ItemList + LocalBusiness markup
- Internal linking to related categories/cities
- ISR with 24-hour revalidation

## Key Features

### 1. Business Listings
- **Data Source**: Google Business Profile data via Places API
- **SEO Scoring**: 0-100 algorithm rating website quality, reviews, photos, etc.
- **Smart CTAs**: "Improve Your Listing" shown when score < 70 or business unclaimed
- **Premium Tiers**: Free, Premium ($29/mo), Spotlight ($79/mo)

### 2. Search & Discovery
- **Full-Text Search**: PostgreSQL-powered with typeahead suggestions
- **Filters**: Category, city, rating, premium status
- **Interactive Maps**: Google Maps with clickable pins, "Search this area" functionality
- **Map/List Toggle**: Seamless switching between views

### 3. Review System
- **Submission**: 1-5 star ratings with text reviews
- **Moderation**: Admin approval workflow in Payload
- **Aggregation**: Automatic average rating + distribution charts
- **Voting**: Helpful/unhelpful votes with optimistic UI

### 4. Lead Generation Engine
- **Priority Scoring**: 0-100 lead quality score (intent + SEO opportunity + recency)
- **Deduplication**: 24-hour window prevents duplicate submissions
- **UTM Tracking**: Full attribution (source, medium, campaign, term, content)
- **Email Notifications**: Instant alerts to agency + confirmation to lead
- **Lead Types**: improve_listing, claim, contact, quote

### 5. Payment Processing
- **Stripe Checkout**: Hosted payment pages for subscriptions
- **Customer Portal**: Self-service billing management
- **Webhooks**: Automatic subscription status updates
- **Tiers**: Premium ($29/mo - featured placement), Spotlight ($79/mo - top of category)

### 6. Business Owner Dashboard
- **Authentication**: Payload Auth with email/password
- **Overview**: Stats cards (businesses, leads, avg SEO, premium count)
- **Business Management**: Edit details, hours, view analytics, manage subscription
- **Tabs**: Details, Hours, Analytics, Subscription
- **Stripe Integration**: Upgrade/downgrade, customer portal access

### 7. Google Business Profile Scraper
- **Hybrid Search**: Text search + nearby search for maximum coverage
- **Top 100 Strategy**: Prioritize high-quality businesses (by review count)
- **Staleness Refresh**: Re-scrape businesses older than 7 days
- **Rate Limiting**: 100ms between requests, 24h in-memory cache
- **API Route**: POST /api/scraper (admin-only, Bearer token auth)

## Environment Variables

Required variables in `.env`:

```bash
# Database
DATABASE_URI=postgresql://...@neon.tech/tricitiesbusinesses

# Payload CMS
PAYLOAD_SECRET=<random-secret-32+chars>
NEXT_PUBLIC_SERVER_URL=https://tricitiesbusinesses.com

# Google Maps & Places
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=<key>
GOOGLE_PLACES_API_KEY=<key>

# Stripe
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
STRIPE_PREMIUM_PRICE_ID=price_...
STRIPE_SPOTLIGHT_PRICE_ID=price_...

# Email (Resend)
RESEND_API_KEY=re_...

# Lead Funnel
AGENCY_NOTIFICATION_EMAIL=contact@digital-helper.com
AGENCY_WEBSITE_URL=https://digital-helper.com
```

## Development Workflow

### Getting Started

```bash
# Install dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your credentials

# Seed database
npm run seed

# Run development server
npm run dev
# Open http://localhost:3000
# Admin panel: http://localhost:3000/admin
```

### Key NPM Scripts

```bash
npm run dev              # Start dev server
npm run build            # Production build
npm run start            # Production server
npm run seed             # Seed database (cities, categories, admin user)
npm run scraper          # Run GBP scraper CLI
npm run db:push          # Push schema changes (development)
npm run db:migrate       # Run migrations (production)
npm run db:studio        # Open Drizzle Studio GUI
```

### Scraping Businesses

```bash
# Via CLI
npm run scraper -- --category plumbing --city kennewick --limit 100

# Via API
curl -X POST http://localhost:3000/api/scraper \
  -H "Authorization: Bearer YOUR_PAYLOAD_SECRET" \
  -H "Content-Type: application/json" \
  -d '{"category": "plumbing", "city": "kennewick", "limit": 100}'
```

### Stripe Webhook Testing

```bash
# Install Stripe CLI
stripe listen --forward-to localhost:3000/api/stripe/webhook

# Use webhook signing secret in .env as STRIPE_WEBHOOK_SECRET
```

## Project Structure

```
tricitiesbusinesses/
├── payload.config.ts           # Payload CMS configuration
├── next.config.ts              # Next.js config with withPayload wrapper
├── drizzle.config.ts           # Drizzle ORM configuration
├── .env                        # Environment variables (gitignored)
├── .env.example                # Template for environment variables
│
├── src/
│   ├── app/
│   │   ├── (frontend)/         # Public pages (/, /[city], /business, /search, /claim)
│   │   ├── (dashboard)/        # Authenticated dashboard (/dashboard/*)
│   │   ├── (payload)/          # Payload admin (/admin/*)
│   │   ├── api/                # API routes (/api/scraper, /api/leads, /api/stripe, etc.)
│   │   ├── sitemap.ts          # Dynamic sitemap generation
│   │   └── robots.ts           # Robots.txt configuration
│   │
│   ├── collections/            # Payload CMS collection definitions
│   │   ├── Businesses.ts
│   │   ├── Categories.ts
│   │   ├── Cities.ts
│   │   ├── Reviews.ts
│   │   ├── Leads.ts
│   │   ├── Pages.ts
│   │   ├── Users.ts
│   │   └── Media.ts
│   │
│   ├── components/             # React components
│   │   ├── ui/                 # shadcn/ui base components
│   │   ├── maps/               # Google Maps components
│   │   ├── BusinessCard.tsx
│   │   ├── CategoryGrid.tsx
│   │   ├── HeroBanner.tsx
│   │   ├── SearchBar.tsx
│   │   ├── SEOScoreBadge.tsx
│   │   ├── ImproveListingCTA.tsx
│   │   ├── ReviewCard.tsx
│   │   ├── ReviewList.tsx
│   │   ├── ReviewForm.tsx
│   │   └── ...
│   │
│   ├── lib/
│   │   ├── scraper/            # GBP scraping logic
│   │   │   ├── places-api.ts   # Google Places API wrapper
│   │   │   ├── normalizer.ts   # GBP → our schema mapping
│   │   │   ├── seo-scorer.ts   # SEO scoring algorithm
│   │   │   └── run-scraper.ts  # Core orchestrator
│   │   ├── email/              # Email system
│   │   │   ├── resend.ts       # Resend client
│   │   │   ├── templates.ts    # HTML email templates
│   │   │   └── send.ts         # Send functions
│   │   ├── maps/               # Google Maps utilities
│   │   ├── auth.ts             # Auth helpers (getCurrentUser, requireAuth)
│   │   ├── stripe.ts           # Stripe SDK helpers
│   │   ├── leads.ts            # Lead intelligence (scoring, CTA logic, dedup)
│   │   ├── geocoding.ts        # Geocoding utilities
│   │   ├── search.ts           # Search query builders
│   │   └── payload.ts          # Payload Local API helper
│   │
│   └── styles/
│       └── globals.css         # Global styles + Tailwind imports
│
├── scripts/
│   ├── seed.ts                 # Database seeding script
│   └── run-scraper.ts          # CLI scraper tool
│
└── public/
    ├── robots.txt
    └── favicon.ico
```

## SEO Strategy

### On-Page Optimization
- **Dynamic meta tags**: Unique title/description for every page
- **Schema.org markup**: Organization, ItemList, LocalBusiness, BreadcrumbList
- **Semantic HTML**: Proper heading hierarchy, semantic tags
- **Internal linking**: Strategic links between cities, categories, businesses
- **Image optimization**: Next.js Image component with automatic optimization

### Technical SEO
- **Sitemap**: Dynamic generation of all pages (static + dynamic)
- **Robots.txt**: Allow all crawlers, disallow /admin, /api, /dashboard
- **ISR**: 24-hour revalidation keeps content fresh without full rebuilds
- **Performance**: Edge-optimized, minimal JavaScript, fast TTFB

### Content SEO
- **Programmatic pages**: 90 unique landing pages targeting local search
- **FAQ sections**: Category-specific questions on each page
- **Business descriptions**: Rich content from GBP + user edits
- **Reviews**: User-generated content with keywords

## Security Considerations

### Authentication & Authorization
- **Payload Auth**: Email/password with secure session cookies
- **Role-based access**: admin, business_owner, subscriber roles
- **Ownership verification**: Business edit routes check claimedBy relationship
- **API authentication**: Bearer token (PAYLOAD_SECRET) for admin-only endpoints

### Data Protection
- **Environment variables**: Sensitive keys in .env (gitignored)
- **Stripe webhooks**: Signature verification prevents spoofing
- **SQL injection**: Drizzle ORM parameterized queries
- **XSS protection**: React auto-escaping, Content Security Policy headers

### Operational Security
- **Rate limiting**: 100ms between Google API requests
- **Duplicate prevention**: 24h lead deduplication window
- **Safe field allowlist**: PATCH API only allows specific business fields
- **Webhook 200 responses**: Prevent Stripe retry loops on errors

## Lead Generation Funnel

### Funnel Flow

```
User discovers business with low SEO score
    ↓
Sees "Improve Your Listing" CTA with score badge
    ↓
Clicks CTA → Opens LeadCaptureModal
    ↓
Fills form (name, email, phone, message)
    ↓
Lead created in database with:
  - Priority score (0-100)
  - Intent classification (high/medium/low)
  - UTM tracking data
  - Source type (improve_listing)
    ↓
Email notifications sent:
  - Instant alert to agency (contact@digital-helper.com)
  - Confirmation to lead submitter
    ↓
Lead appears in Payload admin for follow-up
```

### Lead Intelligence

**Priority Scoring** (0-100):
- Source intent (30pts): improve_listing = high, claim = medium, contact = low
- SEO opportunity (25pts): Lower score = higher opportunity
- Has phone number (15pts): Contact info indicates serious intent
- Has message (10pts): Custom message shows engagement
- Recency decay (20pts): Fresh leads prioritized

**Intent Classification**:
- **High**: Clicked "Improve Your Listing", has phone, detailed message
- **Medium**: Claimed business, minimal info
- **Low**: General contact form, no urgency signals

## Deployment

### Vercel Deployment

1. **Push to GitHub**:
```bash
git add .
git commit -m "Initial deployment"
git push origin main
```

2. **Connect to Vercel**:
- Import repository at vercel.com
- Framework preset: Next.js
- Root directory: `./`

3. **Configure Environment Variables**:
- Add all variables from `.env` to Vercel dashboard
- Use production values (live Stripe keys, prod database, etc.)

4. **Deploy**:
- Vercel auto-deploys on push to main
- Preview deployments for branches

### Post-Deployment

1. **Configure Stripe Webhook**:
   - Add production webhook endpoint: `https://tricitiesbusinesses.com/api/stripe/webhook`
   - Update `STRIPE_WEBHOOK_SECRET` with production webhook secret

2. **Configure Google Maps**:
   - Add production domain to API key restrictions
   - Set referrer restrictions in Google Cloud Console

3. **Test Critical Paths**:
   - [ ] Homepage loads
   - [ ] Search works
   - [ ] Business detail page renders
   - [ ] Lead form submits
   - [ ] Review system works
   - [ ] Payment checkout works
   - [ ] Dashboard login works

4. **SEO Setup**:
   - Submit sitemap to Google Search Console
   - Verify domain ownership
   - Monitor indexing status

## Maintenance

### Regular Tasks

**Weekly**:
- Run scraper to refresh stale business data (>7 days old)
- Review and moderate pending reviews
- Check lead quality and follow up

**Monthly**:
- Review SEO performance (rankings, traffic)
- Analyze revenue metrics (MRR, churn)
- Update category descriptions/FAQs

**As Needed**:
- Add new businesses manually
- Respond to business owner inquiries
- Update pricing or features

### Monitoring

**Key Metrics**:
- Lead generation rate (leads/day)
- Lead conversion rate (contacted → qualified → won)
- MRR (Monthly Recurring Revenue)
- Churn rate
- SEO traffic (organic visitors)
- Page rankings for target keywords

**Alerts**:
- Email delivery failures (Resend)
- Payment failures (Stripe)
- API errors (Sentry or similar)
- Uptime monitoring (Vercel analytics)

## Future Enhancements

### Phase 2 Features
- [ ] Advanced analytics dashboard (traffic, conversion funnel)
- [ ] Email newsletter for business owners
- [ ] Blog/content marketing section
- [ ] Business verification badges
- [ ] "Open Now" filter
- [ ] Distance-based search
- [ ] Mobile app

### Scalability
- [ ] Migrate to Algolia for search (if >10k businesses)
- [ ] Add Redis caching layer
- [ ] CDN for media uploads
- [ ] Expand to surrounding cities (Prosser, Benton City, etc.)

### Monetization
- [ ] Featured blog post sponsorships
- [ ] Display advertising (Google Ads)
- [ ] Affiliate partnerships with service providers
- [ ] API access for developers (paid tier)

## Support & Documentation

**Admin User**:
- Email: admin@tricitiesbusinesses.com
- Password: Set during seed script (check console output)

**Documentation**:
- Next.js: https://nextjs.org/docs
- Payload CMS: https://payloadcms.com/docs
- Stripe: https://docs.stripe.com
- Google Maps: https://developers.google.com/maps

**Issues & Questions**:
- Check this CLAUDE.md file first
- Review code comments in key files
- Consult Payload admin panel (extensive docs built-in)
- Contact: contact@digital-helper.com

---

**Project Status**: ✅ Production-ready MVP
**Last Updated**: 2026-02-15
**Version**: 1.0.0
