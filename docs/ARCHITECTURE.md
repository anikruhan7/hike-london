# Easy Manager — Full-Stack Architecture

## How `web/` and `api/` Connect

```mermaid
flowchart LR
    Browser["User Browser\n(http://localhost:3000)"] --> Web["web/ — Next.js App Router\nReact + TypeScript + Tailwind + shadcn/ui"]
    Web -->|"SSR Fetch & Client REST\n(/api/v1/* rewrite -> :4000)"| Api["api/ — Express + TypeScript\nREST API (http://localhost:4000)"]
    Api -->|"Prisma Client"| DB[("PostgreSQL 18\neasy_manager_db")]
    Shared["shared/types/index.ts\nShared TypeScript Contracts"] -.-> Web
    Shared -.-> Api
```

## Workspace Folder Layout (VS Code Sidebar)

- **`api/`** — Standalone backend REST API service:
  - `prisma/` — `schema.prisma` (12 relational models) & `seed.ts`
  - `src/config/` — Environment variables & Prisma Client singleton
  - `src/middleware/` — Zod request validation & centralized error handler
  - `src/modules/` — Clean domain modules (`demo-requests`, `pricing`, `solutions`, `industries`, `blog`, `testimonials`, `partners`, `products`, `roi`)
- **`web/`** — Standalone Next.js App Router frontend:
  - `public/brand/` — Custom **Easy Manager** SVG logos
  - `src/app/` — Homepage + Pricing, Solutions, Industries, Partners, Blog, ROI Calculator, Contact, Live POS Demo
  - `src/components/ui/` — shadcn/ui design primitives
  - `src/components/brand/` — Custom Easy Manager logo component
  - `src/components/layout/` — Navbar (hover/click dropdowns + mobile drawer) & Dark Navy Footer
  - `src/components/home/` — Modular homepage sections mirroring the retail SaaS template
  - `src/components/modals/` — Interactive Book-a-Demo modal persisting directly to Prisma via `POST /api/v1/demo-requests`
  - `src/lib/api-client.ts` — Typed REST client connecting Next.js to the Express API
- **`shared/`** — Shared TypeScript DTO contracts
- **`docs/`** — ER Diagram (`ER_DIAGRAM.md`) and Architecture Guide (`ARCHITECTURE.md`)

## API Endpoints (`http://localhost:4000/api/v1`)

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API & Prisma database health check |
| `GET` | `/solutions` | List all 9 retail solution modules |
| `GET` | `/solutions/:slug` | Single solution detail |
| `GET` | `/industries` | List all 10 retail industries |
| `GET` | `/industries/:slug` | Single industry detail |
| `GET` | `/pricing` | Pricing plans (monthly & annual) |
| `GET` | `/blog` | Recent blog posts with tags |
| `GET` | `/blog/:slug` | Single blog article |
| `GET` | `/testimonials` | Customer success stories |
| `GET` | `/partners` | Technology & payment integrations |
| `GET` | `/products` | Live inventory catalog for interactive POS demo |
| `POST` | `/products/checkout` | Record a real POS sale & decrement stock in Prisma |
| `POST` | `/demo-requests` | Submit Book-a-Demo / Contact form into Prisma DB |
| `GET` | `/demo-requests` | List submitted demo inquiries |
| `POST` | `/roi/calculate` | Compute personalized retail ROI savings |
