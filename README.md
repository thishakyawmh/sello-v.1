# Sello - E-Commerce Platform

A complete e-commerce platform for sellers to create online stores, manage products, process orders, and integrate with delivery partners.

## Features

- **Multi-Store Management** - Create and manage multiple online stores
- **Product Management** - Add products with variants, images, and categories
- **Order Processing** - Built-in order management with status tracking
- **Delivery Integration** - 3rd party delivery partners (PickMe Flash, Koombiyo, etc.)
- **Customer Management** - Track customers and their order history
- **Analytics Dashboard** - Revenue, orders, and performance insights
- **Billing Plans** - Free, Starter, Business, and Enterprise tiers
- **Admin Panel** - Platform administration and user management
- **Authentication** - Clerk-powered user authentication
- **Responsive Design** - Mobile-first approach

## Tech Stack

- **Framework**: Next.js 15
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Radix UI / shadcn/ui
- **Database**: MongoDB with Mongoose
- **Authentication**: Clerk
- **File Uploads**: UploadThing
- **Email**: Resend

## Quick Start

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Create a `.env` file with the following:

```env
# Database
MONGO_URI=your_mongodb_connection_string

# Authentication (Clerk)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
CLERK_WEBHOOK_SIGNING_SECRET=your_webhook_secret

# File Uploads (UploadThing)
UPLOADTHING_SECRET=your_uploadthing_secret
UPLOADTHING_APP_ID=your_app_id

# Email (Resend)
RESEND_API_KEY=your_resend_api_key
EMAIL_FROM=Your App <noreply@yourdomain.com>
```

### 3. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/                    # Next.js app directory
│   ├── [locale]/          # Internationalized routes
│   │   ├── (platform)/   # Seller dashboard
│   │   ├── admin/        # Admin panel
│   │   └── store/        # Public store pages
│   └── api/               # API routes
├── components/            # React components
│   ├── ui/               # Base UI components  
│   ├── admin/            # Admin components
│   └── platform/         # Dashboard components
├── lib/                   # Utilities and config
│   └── config/           # App configuration
├── models/               # Database models
├── hooks/                # Custom React hooks
└── types/                # TypeScript definitions
```

## Pricing Plans

| Plan | Price | Stores | Products/Store | Features |
|------|-------|--------|----------------|----------|
| Free | $0 | 1 | 10 | WhatsApp ordering, Basic customization |
| Starter | $9/mo | 5 | 50 | AI descriptions, Priority support |
| Business | $29/mo | 100 | 1,000 | Order management, Analytics, Messaging |
| Enterprise | $79/mo | Unlimited | Unlimited | 3rd party delivery, Advanced analytics |

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Deployment

Optimized for Vercel deployment:

1. Connect repository to Vercel
2. Add environment variables
3. Deploy

## License

MIT License


## Initial administrator provisioning

The `/api/setup/admin` endpoint no longer promotes the currently signed-in user automatically. It accepts only a POST request with the server-only `x-admin-bootstrap-secret` header, requires an authenticated Clerk account, and refuses to run once an administrator already exists.

1. Set a random `ADMIN_BOOTSTRAP_SECRET` of at least 32 characters in the deployment environment.
2. Sign in to Clerk with the intended first administrator account.
3. Send a POST request to `/api/setup/admin` with the `x-admin-bootstrap-secret` header.
4. Confirm the initial administrator was created.
5. **Remove `ADMIN_BOOTSTRAP_SECRET` from the deployment environment immediately.**

The environment diagnostics endpoint is admin-only and reports whether variables are present without returning their values. Never send environment values or secret contents to the browser.


## Security notes added during the audit

- The initial-admin bootstrap endpoint is one-time and requires `ADMIN_BOOTSTRAP_SECRET`; remove that secret immediately after provisioning the first admin.
- Environment diagnostics require an admin account and return only whether each variable is set, never the variable value.
- Database and rate-limit health endpoints require `HEALTH_CHECK_TOKEN` in production.
- The mock payment endpoint is disabled in production. `ALLOW_MOCK_PAYMENTS=true` is for local development only and must never be enabled in production.
- The legacy arbitrary-amount Stripe PaymentIntent endpoint and unfinished Resend endpoint return `410 Gone`.
- Order summaries and invoice records require a signed-in Clerk user who owns the order or a platform admin. Guest-order invoice access is not supported by this endpoint yet.

Before production, verify every payment path end-to-end using provider webhooks. Never mark an order paid based solely on a browser request; payment state must be confirmed by the payment provider's signed webhook.
