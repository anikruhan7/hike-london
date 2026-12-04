# Hike London | Smart E-commerce, Cloud POS & Inventory Platform

*Smart Technology, Stronger Business*

A full-stack B2B SaaS platform, interactive E-commerce & Cloud POS demo suite, and dynamic Personal Admin CMS built with **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS**, **Express.js**, **Prisma ORM**, and **PostgreSQL 18**.

## Architecture

```text
hike-london/
├── api/          # Express + TypeScript + Prisma ORM REST API (Port 4000)
├── web/          # Next.js 15 App Router Frontend + Tailwind + shadcn/ui (Port 3000)
├── shared/       # Shared TypeScript DTOs & deterministic integer-pence math engine
├── backups/      # PostgreSQL backup script (SQL dumps ignored via .gitignore)
└── share.sh      # Instant Cloudflare Quick Tunnel live sharing script
```

## Key Capabilities

- **B2B SaaS Storefront:** E-commerce-first hero, verified client LogoStrip, 6 focused Solution modules, 10 custom-ordered Industry pages with photography & YouTube Demo Ad slots, 60% OFF Monthly & One-Time Lifetime pricing, and ROI Calculator.
- **Interactive Live Sandboxes:** Separate `/demo-ecommerce` and `/demo-pos` live apps synced to shared PostgreSQL inventory with deterministic integer-pence currency, promo/VIP discounts, and 20% UK VAT.
- **Role-Based Auth & Member Portal:** Public user registration, sign-in, and profile management at `/account`, with signed `HttpOnly` session cookies and strict role isolation.
- **Private Dynamic Admin Studio (`/admin`):** 10 modular sections covering Live Visitor Analytics & SVG Charts, 100% Dynamic Site Content Studio, Videos & YouTube Manager, Solutions & Industries Editor, Pricing Manager, Blog Publisher, Clients & Partners, Demo Leads & Users, Media Library & CSV/JSON Exports, and Account Security.
- **Mobile-First UX:** Responsive layouts across Phone, Tablet, Laptop, and Desktop with Clean Frosted Mobile Bottom Control Docks.

## Quick Start

```bash
# 1. Copy environment templates and configure PostgreSQL DATABASE_URL
cp api/.env.example api/.env
cp web/.env.example web/.env.local

# 2. Install all workspace dependencies
npm run install:all

# 3. Sync Prisma schema & seed initial data
npm run db:push
npm run db:seed

# 4. Run Backend API (:4000) and Frontend Web (:3000) together
npm run dev
```

Open **http://localhost:3000** for the web app and **http://localhost:4000/api/v1/health** for the API health check.

---

Design and Developed by [Tactsoft Limited](https://www.tactsoftltd.com)
