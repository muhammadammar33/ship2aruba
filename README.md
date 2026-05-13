# Ship2Aruba

Package forwarding platform with separate admin and client portals.

## Built Features

- Separate admin and client login pages
- JWT authentication with an HTTP-only cookie
- Role-protected admin and client pages
- Role-protected admin and client API routes
- Admin package intake form
- Client package dashboard
- Client invoice upload to Cloudinary
- Admin invoice review with invoice viewing link
- Admin approve invoice / request new invoice actions
- Client shipment request after invoice approval
- Admin mark shipment as shipped
- Client shipment status tracking
- Prisma database with seeded admin, client, and starter package

## Stack

- Next.js App Router
- React
- TypeScript
- Tailwind CSS
- Prisma ORM
- PostgreSQL database
- Cloudinary for invoice files
- jose for JWT signing and verification
- lucide-react icons

## Environment

Create `.env` from `.env.example`.

```bash
POSTGRES_PRISMA_URL="postgresql://postgres.PROJECT_REF:PASSWORD@POOLER_HOST:6543/postgres?pgbouncer=true&schema=public"
POSTGRES_URL_NON_POOLING="postgresql://postgres:PASSWORD@db.PROJECT_REF.supabase.co:5432/postgres?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
CLOUDINARY_FOLDER="ship2aruba/invoices"
```

For Vercel, Prisma uses `POSTGRES_PRISMA_URL`, which should be the Supabase pooler connection string. The direct Supabase host `db.PROJECT_REF.supabase.co:5432` may fail from Vercel serverless functions and should only be used as `POSTGRES_URL_NON_POOLING` for direct schema operations.

Cloudinary values are required for invoice upload.

## Setup

```bash
npm install
npx prisma generate
npm run db:seed
npm run dev
```

Open:

```bash
http://localhost:3000
```

## Test Accounts

Admin:

- URL: `/admin/login`
- Email: `admin@ship2aruba.com`
- Password: `Admin@123`

Client:

- URL: `/client/login`
- Email: `client@ship2aruba.com`
- Password: `Client@123`

## Auth Rules

- Login creates a signed JWT in the `ship2aruba_token` HTTP-only cookie.
- Logout clears the JWT cookie.
- Logged-in users cannot access login pages.
- Admin users can only access admin pages and admin APIs.
- Client users can only access client pages and client APIs.
- Wrong-role page access redirects the user back to their own dashboard.
- Wrong-role API access returns `401`.

## Package Process

1. Admin logs a package and assigns it to the client.
2. Client uploads an invoice for the package.
3. Admin views the invoice and approves it or requests a new one.
4. Client requests shipment after invoice approval.
5. Admin marks the shipment as shipped.
6. Client sees the shipped status.

## Useful Commands

```bash
npm run dev
npm run build
npm run db:seed
npm run db:studio
```
