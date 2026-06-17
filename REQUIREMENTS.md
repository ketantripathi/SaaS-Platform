# EnvisionStudio — Requirements Coverage

Platform deliverable: **Web App + Mobile App** with full source code and ownership rights.

| Requirement | Status | Implementation |
|-------------|--------|----------------|
| **CRM + Lead Management** | ✅ Covered | `/dashboard/crm` — CRUD, search, filter, detail view, activity timeline, follow-ups |
| **Calling System (SIM / Internet)** | ✅ Covered | `/dashboard/calling` — SIM & Internet (VoIP) call types, call log, analytics, make-call flow |
| **WhatsApp API + Chatbot** | ✅ Covered | `/dashboard/whatsapp` — inbox, templates, broadcast, chatbot flows, API config in settings |
| **AI Automation** | ✅ Covered | `/dashboard/ai` — AI assistant, `/dashboard/automation` — workflow rules with AI-powered badges |
| **Admin Panel + Multi User** | ✅ Covered | `/dashboard/admin` — org overview, `/dashboard/team` — roles (Admin/Manager/Agent), permissions |
| **Subscription / Billing** | ✅ Covered | `/dashboard/billing` — 3 plans, mock payment, invoice history |
| **White Label Branding** | ✅ Covered | `/dashboard/settings` — company name, logo upload, brand color, API keys |
| **Web Application** | ✅ Covered | Next.js 15 App Router — `npm run dev` |
| **Mobile Application** | ✅ Covered | Expo React Native app — `mobile/` folder — `cd mobile && npm install && npm start` |
| **Source Code Ownership** | ✅ Covered | Full codebase in this repository — no external lock-in |
| **Production Database** | ✅ Covered | MongoDB via Prisma ORM (Atlas recommended) |

## Integration Points (Production Ready)

| Service | Env Variable | Notes |
|---------|-------------|-------|
| MongoDB | `DATABASE_URL` | Atlas connection string |
| Auth | `JWT_SECRET` | Session + mobile Bearer tokens |
| WhatsApp | `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID` | Meta Cloud API |
| AI | `OPENAI_API_KEY`, `AI_MODEL` | Optional — falls back to smart mock responses |

## Demo Credentials

- **Email:** `amit@envisionstudio.in`
- **Password:** `password123`

## Quick Start

```bash
# Web + API
npm install
npm run db:push
npm run db:seed
npm run dev

# Mobile (separate terminal)
cd mobile
npm install
# Set API URL for device testing:
# EXPO_PUBLIC_API_URL=http://YOUR_IP:3000 npm start
npm start
```

## Architecture

- **Backend:** Next.js API Routes + Prisma + MongoDB
- **Web:** Next.js + Tailwind + Framer Motion
- **Mobile:** Expo Router + React Native
- **Auth:** JWT (httpOnly cookie for web, Bearer token for mobile)
