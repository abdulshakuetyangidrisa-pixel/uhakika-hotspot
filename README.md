# Uhakika Hotspot Management

Production-ready, online-first ISP hotspot management MVP with Next.js frontend, Express backend, PostgreSQL, Prisma, JWT auth, and MikroTik RouterOS REST API integration.

## Stack

- Monorepo with npm workspaces
- Frontend: Next.js 14+/React/TypeScript/Tailwind
- Backend: Node.js/Express/TypeScript
- Database: PostgreSQL + Prisma
- Auth: JWT + bcrypt
- Deployment: Render via `render.yaml`

## Project Structure

- `backend/` Express API, Prisma schema, MikroTik services
- `frontend/` Next.js dashboard
- `render.yaml` Render services + database

## Backend Setup

1. Copy env:
   - `cp backend/.env.example backend/.env`
2. Update required values:
   - `DATABASE_URL`
   - `JWT_SECRET`
   - `FRONTEND_URL`
   - `ROUTER_ENCRYPTION_KEY`
3. Install:
   - `npm install`
4. Prisma:
   - `npm run prisma:generate -w backend`
   - `npm run prisma:migrate -w backend`
5. Seed first admin (optional but recommended):
   - Ensure `FIRST_ADMIN_EMAIL`, `FIRST_ADMIN_PASSWORD`, `FIRST_ADMIN_NAME` are set
   - `npm run seed -w backend`
6. Run backend:
   - `npm run dev -w backend`

## Frontend Setup

1. Copy env:
   - `cp frontend/.env.example frontend/.env`
2. Set:
   - `NEXT_PUBLIC_API_URL=http://localhost:4000/api`
3. Run frontend:
   - `npm run dev -w frontend`

## Production and Security Notes

- Router integration must use public IP, DDNS, or VPN hostname in production.
- Private/local router hosts are blocked in production unless:
  - `MIKROTIK_ALLOW_PRIVATE_HOST_IN_PRODUCTION=true`
- Router passwords are encrypted at rest in DB.
- API never exposes stored router password.
- Login endpoint has rate-limiting enabled.
- `.env` files are ignored by git.

## MikroTik Requirements

- RouterOS REST API enabled on target router.
- Reachable via internet-safe endpoint:
  - public IP, DDNS, or VPN hostname
- Correct username/password with hotspot permissions.
- Configure protocol per router (`useTLS=true` for HTTPS recommended).

## Build

- Root build:
  - `npm run build`
- Or per app:
  - `npm run build -w backend`
  - `npm run build -w frontend`

## API Base

- Prefix: `/api`
- Health: `GET /api/health`

## Render Deployment

1. Push repository to GitHub.
2. In Render, create Blueprint and select this repository.
3. Render reads `render.yaml` and creates:
   - PostgreSQL database
   - Backend web service
   - Frontend web service
4. Set final production domain values for:
   - `FRONTEND_URL`
   - `NEXT_PUBLIC_API_URL`
5. Run backend migration once deployed:
   - `npm run prisma:migrate -w backend`

## GitHub Push Commands

```bash
git init
git add .
git commit -m "Initial Uhakika Hotspot Management MVP"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```
