# Tri-Cities Business Directory

A Next.js 15 + Payload CMS 3.x business directory for the Tri-Cities area (Richland, Kennewick, Pasco, WA).

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **CMS**: Payload CMS 3.x
- **Database**: Neon PostgreSQL + Drizzle ORM
- **Styling**: Tailwind CSS 4 + shadcn/ui
- **Payments**: Stripe
- **Email**: Resend
- **Maps**: Google Maps / Places API
- **Language**: TypeScript

## Getting Started

### Prerequisites

- Node.js 20+
- A Neon PostgreSQL database (free tier: https://neon.tech)

### Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Copy the environment file and fill in your values:
   ```bash
   cp .env.example .env
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open http://localhost:3000 for the frontend
6. Open http://localhost:3000/admin for the Payload CMS admin panel

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run payload:generate` | Generate Payload TypeScript types |
| `npm run db:generate` | Generate Drizzle migrations |
| `npm run db:migrate` | Run Drizzle migrations |
| `npm run db:push` | Push Drizzle schema to database |
| `npm run db:studio` | Open Drizzle Studio |
| `npm run seed` | Seed cities, categories, and admin user |

## Seeding the Database

The seed script populates the database with foundational data required by the directory. It is idempotent -- running it multiple times will skip records that already exist.

```bash
# Make sure .env is configured with DATABASE_URI and PAYLOAD_SECRET, then:
npm run seed
```

**What gets seeded:**

| Collection | Count | Details |
|---|---|---|
| Cities | 3 | Kennewick, Pasco, Richland (with coordinates, population, SEO meta) |
| Categories | 30 | Service-based business categories (with Lucide icon names and descriptions) |
| Users | 1 | Admin account for CMS access |

**Default admin credentials:**

| Field | Value |
|---|---|
| Email | `admin@tricitiesbusinesses.com` |
| Password | `Tr1C!ties$eed2026` |

> **Important:** Change the admin password after first login at `/admin`.

## Stripe Integration

Business owners can upgrade their listings to paid tiers through Stripe-hosted checkout.

### Pricing Tiers

| Tier | Price | Key Features |
|---|---|---|
| **Premium** | $29/mo | Priority search placement, photo gallery, website link, monthly analytics |
| **Spotlight** | $79/mo | Everything in Premium + homepage carousel, top category placement, lead capture, video embed |

### Setup

1. Create a [Stripe account](https://dashboard.stripe.com/register) and get your API keys
2. In the Stripe Dashboard, create two recurring **Products** with monthly prices:
   - Premium: $29.00/mo
   - Spotlight: $79.00/mo
3. Copy the Price IDs (e.g., `price_1Abc...`) into `.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_PREMIUM_PRICE_ID=price_...
   STRIPE_SPOTLIGHT_PRICE_ID=price_...
   ```
4. Set up a webhook endpoint in Stripe Dashboard pointing to:
   ```
   https://your-domain.com/api/stripe/webhook
   ```
   Subscribe to these events:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_failed`
5. Copy the webhook signing secret into `.env`:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

### Local Development with Stripe CLI

```bash
# Install Stripe CLI, then:
stripe listen --forward-to localhost:3000/api/stripe/webhook
# Copy the webhook signing secret it prints into .env
```

### API Endpoints

| Endpoint | Method | Description |
|---|---|---|
| `/api/stripe/checkout` | POST | Create a Checkout Session (`{ businessId, tier }`) |
| `/api/stripe/portal` | POST | Create a Customer Portal session (`{ businessId }`) |
| `/api/stripe/webhook` | POST | Stripe webhook handler (signature-verified) |

## Project Structure

```
tricitiesbusinesses/
├── payload.config.ts          # Payload CMS configuration
├── next.config.ts             # Next.js configuration (with Payload)
├── drizzle.config.ts          # Drizzle ORM configuration
├── .env.example               # Environment variable template
├── src/
│   ├── app/
│   │   ├── (frontend)/        # Public-facing pages
│   │   ├── (payload)/         # Payload admin + API routes
│   │   └── layout.tsx         # Root layout
│   ├── collections/           # Payload CMS collection definitions
│   ├── components/
│   │   └── ui/                # shadcn/ui components
│   ├── lib/
│   │   ├── db.ts              # Drizzle database client
│   │   ├── payload.ts         # Payload access helper
│   │   ├── stripe.ts          # Stripe SDK, pricing tiers, helpers
│   │   ├── schema.ts          # Drizzle schema (custom tables)
│   │   ├── scraper/           # Google Places API scraper
│   │   └── utils.ts           # Utility functions (cn, etc.)
│   ├── styles/                # Additional stylesheets
│   └── payload-types.ts       # Auto-generated Payload types
└── public/                    # Static assets
```

## License

Private - All rights reserved.
