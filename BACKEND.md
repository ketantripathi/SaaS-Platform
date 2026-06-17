# EnvisionStudio Backend Architecture

## Stack

| Layer | Technology |
|-------|------------|
| Runtime | Next.js 15 App Router API Routes |
| ORM | Prisma |
| Database | **MongoDB** (local or Atlas) |
| Auth | JWT in httpOnly cookie (web) + Bearer token (mobile) |
| Mobile | Expo React Native (`/mobile`) |

## MongoDB Setup

### Local (Docker)
```bash
docker compose up -d
npm run db:push
npm run db:seed
```

### Production (MongoDB Atlas)
1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Set `DATABASE_URL` in Vercel:
   ```
   mongodb+srv://user:pass@cluster.mongodb.net/envisionstudio?retryWrites=true&w=majority
   ```
3. Deploy and run seed once: `npm run db:seed`

## API Endpoints

| Module | Routes |
|--------|--------|
| Auth | `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Dashboard | `GET /api/dashboard` |
| CRM | `GET/POST /api/leads`, `GET/PATCH/DELETE /api/leads/[id]` |
| Calling | `GET/POST /api/calls` (SIM or Internet callType) |
| WhatsApp | `GET /api/chats`, `POST /api/chats/[id]/messages`, `PATCH /api/chats/[id]` |
| Chatbot | `GET/POST /api/chatbot`, `PATCH/DELETE /api/chatbot/[id]` |
| AI | `GET/POST /api/ai` |
| Automation | `GET /api/automation`, `PATCH /api/automation/[id]` |
| Billing | `GET /api/billing`, `POST /api/billing/subscribe` |
| Team | `GET/POST /api/team` |
| Admin | `GET /api/admin` |
| Settings | `GET/PATCH /api/settings` |

## Environment Variables

See `.env.example` for full list.

## Commands

```bash
npm run db:push    # Sync Prisma schema to MongoDB
npm run db:seed    # Seed demo data
npm run dev        # Start web + API
cd mobile && npm start  # Start mobile app
```
