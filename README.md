# Tsinder

A Tinder-style dating WeChat mini program for Tsinghua University students.

## Tech Stack

**Backend**: Hono + SQLite + Drizzle ORM + OpenAPI
**Frontend**: Taro.js + React + NutUI (WeChat Mini Program)
**Monorepo**: Turborepo + pnpm

## Quick Start

### Prerequisites
- Node.js 18+
- pnpm 10+ (`npm install -g pnpm`)
- WeChat Developer Tools (for mini program)

### Setup

```bash
# Install dependencies
pnpm install

# Set up API environment
cd apps/api
cp .env.example .env
# Edit .env if needed

# Initialize database
pnpm db:push

# Start everything (API + Mini Program)
cd ../..
pnpm dev
```

### Access Points

- **API**: http://localhost:9999
- **API Docs**: http://localhost:9999/reference
- **Mini Program**: Import `apps/taro-app/dist/` into WeChat Developer Tools

## API Endpoints

Full documentation at http://localhost:9999/reference

### Authentication
- `POST /auth/wechat/login` - Login with WeChat
- `POST /auth/logout` - Logout
- `GET /auth/me` - Get current user

### Profiles
- `GET /profiles/me` - Get my profile
- `PATCH /profiles/me` - Update profile
- `POST /profiles/me/photos` - Add photo
- `DELETE /profiles/me/photos` - Remove photo

### Discovery
- `GET /discovery/profiles` - Get profiles to swipe on
- `POST /discovery/swipe` - Swipe like/pass

### Matches
- `GET /matches` - List matches
- `GET /matches/:id` - Get match details
- `DELETE /matches/:id` - Unmatch

### Messages
- `GET /matches/:matchId/messages` - Get conversation
- `POST /matches/:matchId/messages` - Send message
- `PATCH /matches/:matchId/messages/read` - Mark as read

## Development

### Common Commands

```bash
# Development
pnpm dev              # Start all (API + Mini Program)
pnpm dev:weapp        # Start only Mini Program
pnpm build            # Build everything
pnpm typecheck        # Type check
pnpm lint:fix         # Fix linting issues

# Database
pnpm db:generate      # Generate migrations
pnpm db:push          # Push schema to database
pnpm db:studio        # Open database GUI

# API only
pnpm --filter @tsinder/api dev
pnpm --filter @tsinder/api test

# Mini Program only
pnpm --filter @tsinder/mini-program dev
pnpm --filter @tsinder/mini-program dev:h5  # H5 preview
```

### Project Structure

```
tsinder/
├── apps/
│   ├── api/              # Hono REST API
│   │   ├── src/routes/   # API routes (by domain)
│   │   └── src/db/       # Database schema
│   └── taro-app/         # WeChat Mini Program
│       ├── src/pages/    # Mini Program pages
│       └── dist/         # Build output
├── packages/
│   ├── api-client/       # Auto-generated TypeScript client
│   ├── eslint-config/    # Shared ESLint config
│   └── typescript-config/# Shared TypeScript configs
└── CLAUDE.md             # Development guidelines
```

## Mini Program Development

### Workflow

1. Start dev server: `pnpm dev:weapp`
2. Open WeChat Developer Tools
3. Import project from `apps/taro-app/dist/`
4. Changes auto-rebuild and hot-reload

### Alternative: H5 Preview

```bash
pnpm --filter @tsinder/mini-program dev:h5
# Access at http://localhost:10086
```

## Environment Variables

Edit `apps/api/.env`:

```env
NODE_ENV=development
PORT=9999
DATABASE_URL=file:dev.db
WECHAT_APPID=your_appid
WECHAT_SECRET=your_secret
JWT_SECRET=your_jwt_secret_min_32_chars
```

For development, the API includes mock authentication (codes starting with `mock_` or `test_`).

## Code Quality

Before committing:

```bash
pnpm lint:fix && pnpm typecheck && pnpm build
```

## Documentation

- **CLAUDE.md** - Complete development guidelines
- **API Reference** - http://localhost:9999/reference (when running)
- **Frontend Plan** - See `FRONTEND_PLAN.md`

## Troubleshooting

**Port already in use:**
```bash
lsof -ti:9999 | xargs kill -9
```

**Database issues:**
```bash
pnpm db:push  # Reinitialize
```

**Type errors after pulling:**
```bash
pnpm install
rm -rf .turbo
pnpm build --force
```

---

**Built with ❤️ for Tsinghua students**
