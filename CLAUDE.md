# Instant Foodie

Multi-role food delivery platform built as a monorepo.

## Tech Stack

- **Backend**: Node.js + Express + MongoDB + Socket.io
- **User App**: React Native (Expo) — `apps/native`
- **Rider App**: React Native (Expo) — `apps/rider`
- **Restaurant Dashboard**: React.js (Vite) — `apps/restaurant-web`
- **Admin Panel**: React.js (Vite) — `apps/admin-web`
- **Shared Types**: TypeScript — `packages/shared`
- **Auth**: JWT + OTP (dev mode bypass: 123456)
- **Payments**: Stripe (dev mode simulation when no key)
- **Realtime**: Socket.io

## Project Structure

```
instant_foodiev1/
├── apps/
│   ├── backend/           # Node.js API server (port 5000)
│   ├── native/            # Customer mobile app (Expo)
│   ├── rider/             # Rider mobile app (Expo)
│   ├── restaurant-web/    # Restaurant dashboard (port 3001)
│   └── admin-web/         # Admin panel (port 3002)
├── packages/
│   ├── shared/            # Shared types + constants
│   ├── config/            # Shared TypeScript config
│   └── env/               # Environment variable validation
```

## Common Commands

```bash
# Install dependencies
npm install

# Start backend
npm run dev:backend

# Seed database with demo data
npm run seed

# Start web dashboards
npm run dev:admin
npm run dev:restaurant

# Start mobile apps
npm run dev:native
npm run dev:rider
```

## Dev Credentials (after seeding)

- **Admin**: admin@instantfoodie.com / admin123
- **Restaurant**: mike@burgerbliss.com / restaurant123
- **User OTP**: +1234567890 → 123456
- **Rider OTP**: +1111111111 → 123456

## Maintenance

Keep CLAUDE.md updated when:
- Adding/removing dependencies
- Changing project structure
- Adding new features or services
- Modifying build/dev workflows

AI assistants should suggest updates to this file when they notice relevant changes.