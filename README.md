# EnvisionStudio — SaaS Platform

White-label **CRM + Calling + WhatsApp + AI** platform with **Web + Mobile** apps and full source code.

## Requirements Coverage

See [REQUIREMENTS.md](./REQUIREMENTS.md) for full checklist. All 8 client requirements are implemented.

## Quick Start

### 1. Start MongoDB

```bash
# Option A: Docker
docker compose up -d

# Option B: MongoDB Atlas — set DATABASE_URL in .env
```

### 2. Web + API

```bash
npm install
cp .env.example .env   # edit DATABASE_URL if needed
npm run db:push
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Login:** `amit@envisionstudio.in` / `password123`

### 3. Mobile App

```bash
cd mobile
npm install
EXPO_PUBLIC_API_URL=http://YOUR_LOCAL_IP:3000 npm start
```

## Production (MongoDB Atlas + Vercel)

1. Create MongoDB Atlas cluster → copy connection string
2. Set env vars on Vercel: `DATABASE_URL`, `JWT_SECRET`
3. Deploy from GitHub
4. Run seed once: `npm run db:seed`

## Project Structure

```
src/app/           Web pages + API routes
src/components/    UI components
src/lib/           Auth, API client, AI, services
prisma/            MongoDB schema + seed
mobile/            Expo React Native app
REQUIREMENTS.md    Client requirements checklist
BACKEND.md         API architecture docs
```

## Tech Stack

- **Web:** Next.js 15, Tailwind, Framer Motion
- **Mobile:** Expo Router, React Native
- **Backend:** Prisma ORM, MongoDB, JWT auth
- **Integrations:** WhatsApp Cloud API (configurable), OpenAI (optional)
