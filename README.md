# Tsinder

A Tinder-style dating WeChat mini program for Tsinghua University students.

> **Status**: Backend API ✅ | WeChat Mini Program ✅ | Ready for development

## Project Overview

Tsinder is a dating platform designed specifically for Tsinghua University students, delivered as a WeChat mini program. The project is built as a **Turborepo monorepo** containing:

- **Backend API** (`apps/api`) - Fully type-safe REST API with OpenAPI documentation
- **WeChat Mini Program** (`apps/taro-app`) - Taro.js + React + NutUI cross-platform app
- **Shared packages** (`packages/*`) - Reusable configuration and utilities
- **API Client** (`packages/api-client`) - Auto-generated TypeScript client using @hey-api/openapi-ts

## Tech Stack

### Backend
- **Runtime**: Node.js with Hono v4
- **Database**: SQLite (Turso/libSQL) with Drizzle ORM
- **API Documentation**: OpenAPI 3.0 with Scalar UI
- **Type Safety**: Zod v4 schemas with full TypeScript strict mode
- **Testing**: Vitest
- **Logging**: Pino

### Frontend
- **Framework**: Taro.js v4.1.7 (cross-platform: WeChat, H5, Alipay, etc.)
- **UI Library**: React 18 + @nutui/nutui-react-taro
- **Styling**: Sass/SCSS
- **Build Tool**: Vite
- **API Client**: @hey-api/openapi-ts generated TypeScript SDK (planned)
- **Type Safety**: Full TypeScript support with auto-generated API types

### Monorepo
- **Build System**: Turborepo with pnpm workspaces
- **Linting**: @antfu/eslint-config
- **Formatting**: ESLint with auto-fix

## Getting Started

### Prerequisites

- **Node.js** v18+
- **pnpm** v10+ (install with `npm install -g pnpm`)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd tsinder
   ```

2. **Install dependencies**
   ```bash
   pnpm install
   ```

3. **Set up environment variables**
   ```bash
   cd apps/api
   cp .env.example .env
   ```

   Edit `apps/api/.env` and configure:
   ```env
   NODE_ENV=development
   PORT=9999
   LOG_LEVEL=debug
   DATABASE_URL=file:dev.db
   ```

4. **Initialize the database**
   ```bash
   pnpm db:push
   ```

5. **Start development servers**
   ```bash
   # From root directory - starts both API and mini-program
   pnpm dev
   ```

   **Services:**
   - **API**: http://localhost:9999
   - **API Docs**: http://localhost:9999/reference
   - **OpenAPI Spec**: http://localhost:9999/doc
   - **Mini Program**: Built to `apps/taro-app/dist/` (import to WeChat DevTools)

## Development

### Common Commands

```bash
# Development
pnpm dev              # Start all apps (API + mini-program)
pnpm dev:weapp        # Start only WeChat mini program
pnpm build            # Build all packages
pnpm build:weapp      # Build only WeChat mini program
pnpm typecheck        # Type check all packages
pnpm lint             # Lint all packages
pnpm lint:fix         # Auto-fix linting issues
pnpm test             # Run all tests

# Database
pnpm db:generate      # Generate Drizzle migrations
pnpm db:push          # Push schema to database (dev)
pnpm db:migrate       # Run migrations (production)

# Per-package commands
pnpm --filter @tsinder/api dev              # Run only API
pnpm --filter @tsinder/api test             # Test only API
pnpm --filter @tsinder/mini-program dev     # Run mini-program (WeChat)
pnpm --filter @tsinder/mini-program dev:h5  # Run mini-program as H5
pnpm --filter @tsinder/api-client codegen   # Generate API client
```

### API Development

Navigate to the API directory:
```bash
cd apps/api
```

**Available scripts:**
```bash
pnpm dev              # Start dev server with hot reload
pnpm build            # Build for production
pnpm start            # Run production build
pnpm test             # Run tests in watch mode
pnpm test run         # Run tests once
pnpm db:studio        # Open Drizzle Studio (database GUI)
```

### Mini Program Development

Navigate to the mini program directory:
```bash
cd apps/taro-app
```

**Available scripts:**
```bash
pnpm dev              # Build for WeChat in watch mode
pnpm dev:h5           # Build for H5 browser in watch mode
pnpm build            # Build for WeChat (production)
pnpm build:h5         # Build for H5 (production)
pnpm lint             # Lint with shared ESLint config
pnpm lint:fix         # Auto-fix linting issues
pnpm typecheck        # Type check with TypeScript
```

**Development workflow:**
1. Start the dev server: `pnpm dev`
2. Open WeChat Developer Tools
3. Import project from `apps/taro-app/dist/`
4. Changes auto-rebuild and hot-reload

**Alternative - H5 development:**
```bash
pnpm dev:h5
```
Access at http://localhost:10086

### Project Structure

```
tsinder/
├── apps/
│   ├── api/                 # Hono REST API
│   │   ├── src/
│   │   │   ├── routes/      # API routes (domain-organized)
│   │   │   ├── db/          # Database schema & client
│   │   │   ├── lib/         # Utilities
│   │   │   └── middlewares/ # Hono middlewares
│   │   └── .env             # Environment variables
│   │
│   └── taro-app/            # Taro.js WeChat Mini Program
│       ├── src/
│       │   ├── app.ts       # Entry component
│       │   ├── app.config.ts # Global config
│       │   └── pages/       # Mini program pages
│       ├── config/          # Build configuration
│       ├── project.config.json  # WeChat DevTools config
│       └── dist/            # Build output (import to WeChat DevTools)
│
├── packages/
│   ├── api-client/          # TypeScript client generator (@hey-api/openapi-ts)
│   ├── eslint-config/       # Shared @tsinder/eslint-config
│   ├── typescript-config/   # Shared TypeScript configs (base, app, taro)
│   ├── shared-types/        # Common Zod schemas
│   └── vitest-config/       # Shared Vitest config
│
├── turbo.json              # Turborepo pipeline
├── pnpm-workspace.yaml     # pnpm workspace config
└── CLAUDE.md               # AI assistant context
```

## API Endpoints

The API follows OpenAPI 3.0 specification. View interactive documentation at http://localhost:9999/reference

### Current Endpoints

| Method | Path           | Description           |
|--------|----------------|-----------------------|
| GET    | /              | Health check          |
| GET    | /doc           | OpenAPI spec (JSON)   |
| GET    | /reference     | Scalar API docs (UI)  |
| GET    | /tasks         | List all tasks        |
| POST   | /tasks         | Create a task         |
| GET    | /tasks/{id}    | Get one task          |
| PATCH  | /tasks/{id}    | Update task           |
| DELETE | /tasks/{id}    | Delete task           |

> **Note**: The `/tasks` endpoints are example routes. Replace with actual Tsinder features (users, profiles, matches, etc.)

## Adding New Features

### 1. Create Database Schema

Edit `apps/api/src/db/schema.ts`:

```typescript
export const users = sqliteTable("users", {
  id: integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  // ... other fields
});

export const selectUsersSchema = toZodV4SchemaTyped(createSelectSchema(users));
export const insertUsersSchema = toZodV4SchemaTyped(createInsertSchema(users));
```

### 2. Generate Migration

```bash
pnpm db:generate
```

### 3. Create Route Group

Create `apps/api/src/routes/users/`:

```
users/
├── users.index.ts      # Router setup
├── users.routes.ts     # OpenAPI route definitions
├── users.handlers.ts   # Request handlers
└── users.test.ts       # Tests
```

See `apps/api/src/routes/tasks/` for a complete example.

### 4. Register Route

In `apps/api/src/app.ts`:

```typescript
import users from "@/routes/users/users.index";

const routes = [
  index,
  tasks,
  users, // Add new route
] as const;
```

### 5. Test

```bash
pnpm --filter @tsinder/api test
```

## Generating API Client

Once you've built your API routes, generate a type-safe TypeScript client for the WeChat mini program:

### 1. Start the API Server

```bash
cd apps/api
pnpm dev
```

The API must be running to fetch the OpenAPI specification.

### 2. Generate Client

```bash
pnpm --filter @tsinder/api-client codegen
```

This automatically fetches the latest OpenAPI spec from the running API and generates the TypeScript client in `packages/api-client/src/generated/`

### 3. Use in Taro.js WeChat Mini Program

```typescript
import { client } from "@tsinder/api-client";

// Example: Fetch users
const users = await client.getUsers();

// Example: Create a user
const newUser = await client.createUser({
  body: {
    name: "John Doe",
    email: "john@example.com"
  }
});
```

**Note**: The generated client uses the Fetch API, which is fully supported by Taro.js and WeChat mini programs.

## Roadmap

### ✅ Phase 1: Backend API (Complete)
- [x] Turborepo monorepo setup
- [x] Hono API with OpenAPI documentation
- [x] Drizzle ORM with SQLite
- [x] Shared ESLint/TypeScript configs
- [x] Testing infrastructure

### 🚧 Phase 2: Core Features (In Progress)
- [ ] User authentication & profiles
- [ ] Match algorithm
- [ ] Chat functionality
- [ ] Photo upload & management
- [ ] Tsinghua student verification

### 📋 Phase 3: WeChat Mini Program (Planned)
- [ ] Taro.js setup
- [ ] UI components (Tinder-style cards)
- [ ] React Query integration
- [ ] WeChat authentication
- [ ] Mini program deployment

### 🎯 Phase 4: Production (Future)
- [ ] Database migration to Turso (production)
- [ ] API deployment
- [ ] WeChat Mini Program publishing
- [ ] Analytics & monitoring

## Environment Variables

### API (`apps/api/.env`)

```env
NODE_ENV=development          # Environment (development/production)
PORT=9999                     # API port
LOG_LEVEL=debug              # Logging level (debug/info/warn/error)
DATABASE_URL=file:dev.db     # SQLite database URL
DATABASE_AUTH_TOKEN=         # Turso auth token (production only)
```

See `apps/api/.env.example` for the complete list.

## Database

### Development

Uses local SQLite database (`dev.db`).

```bash
pnpm db:push          # Push schema changes
pnpm db:studio        # Open Drizzle Studio GUI
```

### Production

Planned: Turso (distributed SQLite) for production deployment.

## Testing

### Run All Tests
```bash
pnpm test
```

### Run API Tests Only
```bash
pnpm --filter @tsinder/api test
```

### Run Tests Once (CI)
```bash
pnpm test run
```

### Coverage
```bash
pnpm --filter @tsinder/api test -- --coverage
```

## Code Quality

### Before Committing

```bash
pnpm lint:fix         # Fix auto-fixable issues
pnpm typecheck        # Check types
pnpm build            # Ensure it builds
pnpm test run         # Run tests
```

All commands must pass with zero errors.

### Code Style

- **Indentation**: 2 spaces
- **Quotes**: Double quotes
- **Semicolons**: Required
- **Import sorting**: Alphabetical (auto-sorted)
- **File naming**: kebab-case
- **No `console.log`**: Use pino logger

See `CLAUDE.md` for detailed formatting and linting rules.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run quality checks (`pnpm lint:fix && pnpm typecheck && pnpm build`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## Documentation

- **CLAUDE.md** - Complete development guide for AI assistants
- **MIGRATION_SUMMARY.md** - Turborepo migration details
- **API Docs** - http://localhost:9999/reference (when running)

## Troubleshooting

### "Cannot find module '@/...'"

Path aliases (`@/*`) only work in `apps/api`. Ensure you're importing from the correct location.

### "Direct process.env access forbidden"

Use the validated `env` object from `@/env` instead of `process.env`:

```typescript
import env from "@/env";
const port = env.PORT; // ✅ Type-safe
```

### Database not found

Initialize the database:
```bash
pnpm db:push
```

### Build errors after pulling changes

Reinstall dependencies:
```bash
pnpm install
```

Clear Turborepo cache:
```bash
rm -rf .turbo
pnpm build --force
```

## License

MIT

## Support

For issues and questions:
- Create an issue in the repository
- Check `CLAUDE.md` for detailed development guidance

---

**Built with ❤️ for Tsinghua students**
