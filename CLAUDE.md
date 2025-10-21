# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Tsinder** is a Tinder-style dating WeChat mini program for Tsinghua University students. The repository is a Turborepo monorepo containing:
- Hono-based REST API with OpenAPI documentation (`apps/api`)
- Taro.js WeChat mini program with React and NutUI (`apps/taro-app`)
- Shared configuration packages (`packages/*`)
- TypeScript API client generation (`packages/api-client`)

## Tech Stack

### Backend (`apps/api`)
- **Runtime**: Node.js with `@hono/node-server`
- **Framework**: Hono v4 with `@hono/zod-openapi` for type-safe, documented APIs
- **Database**: SQLite with Turso (libSQL) via Drizzle ORM
- **Validation**: Zod v4 for schemas and environment variables
- **Testing**: Vitest
- **Logging**: Pino with `hono-pino`
- **Documentation**: Scalar API Reference at `/reference`
- **Utilities**: `stoker` for OpenAPI helpers and middleware

### Frontend (`apps/taro-app`)
- **Framework**: Taro.js v4.1.7 for cross-platform development
- **Platform**: WeChat Mini Program (with support for H5, Alipay, etc.)
- **UI Library**: React 18 with @nutui/nutui-react-taro
- **Styling**: Sass/SCSS
- **Build Tool**: Vite with @tarojs/vite-runner
- **TypeScript**: Full TypeScript support with strict type checking
- **API Client**: @hey-api/openapi-ts generated client (planned)

### Monorepo
- **Build System**: Turborepo v2.5+ with pnpm workspaces
- **Package Manager**: pnpm v10+
- **Linting**: @antfu/eslint-config v5
- **TypeScript**: v5.8+ with strict mode

### Shared Packages
- `@tsinder/eslint-config`: Centralized ESLint configuration (used by API and mini-program)
- `@tsinder/typescript-config`: Base, app, package, and Taro TypeScript configs
- `@tsinder/vitest-config`: Shared test configuration
- `@tsinder/shared-types`: Common Zod schemas and types
- `@tsinder/api-client`: TypeScript client generator using @hey-api/openapi-ts
- `@tsinder/mini-program`: Taro.js WeChat mini program

## Commands

### Root-Level Commands
```bash
# Development
pnpm dev              # Run all apps in watch mode (API + mini-program)
pnpm dev:weapp        # Run only WeChat mini program dev server
pnpm build            # Build all packages with caching
pnpm build:weapp      # Build only WeChat mini program
pnpm typecheck        # Type check all packages
pnpm lint             # Lint all packages
pnpm lint:fix         # Auto-fix linting issues
pnpm test             # Run all tests

# Database (runs on apps/api)
pnpm db:generate      # Generate Drizzle schema migrations
pnpm db:migrate       # Run migrations
pnpm db:push          # Push schema directly to database (dev only)

# Per-package commands
pnpm --filter @tsinder/api dev              # Run only API in dev mode
pnpm --filter @tsinder/api test             # Run only API tests
pnpm --filter @tsinder/mini-program dev     # Run mini-program (WeChat)
pnpm --filter @tsinder/mini-program dev:h5  # Run mini-program as H5
pnpm --filter @tsinder/api-client codegen   # Generate TypeScript API client
```

### API Development (`apps/api`)
```bash
cd apps/api

# Development
pnpm dev              # Start dev server with watch mode (port 9999)
pnpm build            # Build TypeScript to dist/
pnpm start            # Run production build

# Database
pnpm db:generate      # Generate migration from schema changes
pnpm db:push          # Push schema to database
pnpm db:studio        # Open Drizzle Studio (database GUI)

# Testing
pnpm test             # Run tests in watch mode
pnpm test run         # Run tests once
```

### Mini Program Development (`apps/taro-app`)
```bash
cd apps/taro-app

# Development
pnpm dev              # Build for WeChat mini program in watch mode
pnpm dev:weapp        # Same as dev (WeChat mini program)
pnpm dev:h5           # Build for H5 browser in watch mode
pnpm dev:alipay       # Build for Alipay mini program

# Production builds
pnpm build            # Build for WeChat mini program
pnpm build:weapp      # Build for WeChat mini program
pnpm build:h5         # Build for H5 browser

# Code quality
pnpm lint             # Lint code using shared ESLint config
pnpm lint:fix         # Auto-fix linting issues
pnpm typecheck        # Type check with TypeScript
```

**Development workflow:**
1. Run `pnpm dev` to start the WeChat DevTools compiler in watch mode
2. Open WeChat DevTools and import the `dist/` directory as a project
3. Changes to `src/` files will auto-rebuild and hot-reload in WeChat DevTools

## Architecture

### Monorepo Structure

```
tsinder/
├── apps/
│   ├── api/                 # Hono REST API
│   │   ├── src/
│   │   │   ├── app.ts              # Main app with routes
│   │   │   ├── index.ts            # Entry point (node server)
│   │   │   ├── env.ts              # Environment variable validation
│   │   │   ├── db/
│   │   │   │   └── schema.ts       # Drizzle schema definitions
│   │   │   ├── lib/                # Utilities and helpers
│   │   │   ├── middlewares/        # Hono middlewares
│   │   │   └── routes/             # Route groups
│   │   │       └── {domain}/       # Domain-specific routes
│   │   │           ├── {domain}.index.ts    # Router setup
│   │   │           ├── {domain}.routes.ts   # Route definitions (OpenAPI)
│   │   │           ├── {domain}.handlers.ts # Request handlers
│   │   │           └── {domain}.test.ts     # Route tests
│   │   ├── drizzle.config.ts       # Drizzle Kit configuration
│   │   └── .env                    # Environment variables
│   │
│   └── taro-app/            # Taro.js WeChat Mini Program
│       ├── src/
│       │   ├── app.ts              # Entry component
│       │   ├── app.config.ts       # Global mini program config
│       │   ├── app.scss            # Global styles
│       │   └── pages/              # Mini program pages
│       │       └── index/          # Example page
│       │           ├── index.tsx   # Page component
│       │           ├── index.scss  # Page styles
│       │           └── index.config.ts  # Page config
│       ├── config/                 # Build configuration
│       │   ├── index.ts            # Main config
│       │   ├── dev.ts              # Development config
│       │   └── prod.ts             # Production config
│       ├── project.config.json     # WeChat DevTools config
│       └── dist/                   # Build output (import to WeChat DevTools)
│
├── packages/
│   ├── api-client/          # TypeScript client generation (@hey-api/openapi-ts)
│   ├── eslint-config/       # Shared @tsinder/eslint-config
│   ├── typescript-config/   # Shared TypeScript configs (base, app, taro)
│   ├── shared-types/        # Common Zod schemas
│   └── vitest-config/       # Shared Vitest config
│
├── turbo.json              # Turborepo pipeline configuration
└── pnpm-workspace.yaml     # pnpm workspace definition
```

### API Route Pattern

**Follow this structure for new route groups** (e.g., `/users`, `/matches`, `/profiles`):

1. **`{domain}.index.ts`**: Create router and wire routes to handlers
   ```typescript
   import { createRouter } from "@/lib/create-app";
   import * as handlers from "./{domain}.handlers";
   import * as routes from "./{domain}.routes";

   const router = createRouter()
     .openapi(routes.list, handlers.list)
     .openapi(routes.create, handlers.create);

   export default router;
   ```

2. **`{domain}.routes.ts`**: Define OpenAPI route specifications using `createRoute`
   - Use `@hono/zod-openapi` for type-safe route definitions
   - Include request/response schemas, tags, and status codes
   - Export route types for type inference

3. **`{domain}.handlers.ts`**: Implement request handlers
   - Handlers receive typed context from route definitions
   - Use `@/db/schema` for database operations
   - Return typed responses matching route specs

4. **`{domain}.test.ts`**: Write Vitest tests
   - Use `createTestApp` from `@/lib/create-app` for isolated testing
   - Test both success and error cases

### Database Schema Pattern

**Location**: `apps/api/src/db/schema.ts`

```typescript
import { sqliteTable, integer, text } from "drizzle-orm/sqlite-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { toZodV4SchemaTyped } from "@/lib/zod-utils";

// Define table
export const users = sqliteTable("users", {
  id: integer({ mode: "number" }).primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  createdAt: integer({ mode: "timestamp" }).$defaultFn(() => new Date()),
});

// Generate Zod schemas (compatible with Zod v4)
export const selectUsersSchema = toZodV4SchemaTyped(createSelectSchema(users));
export const insertUsersSchema = toZodV4SchemaTyped(
  createInsertSchema(users, {
    name: field => field.min(1).max(100), // Add validation
  }).omit({ id: true, createdAt: true })
);
```

**After schema changes**: Run `pnpm db:generate` to create migrations.

### Environment Variables

**Location**: `apps/api/src/env.ts`

All environment variables are validated using Zod on startup. Add new variables:

```typescript
const EnvSchema = z.object({
  NODE_ENV: z.string().default("development"),
  PORT: z.coerce.number().default(9999),
  DATABASE_URL: z.string().url(),
  // Add new variables here
});
```

**Rule**: The app will exit with validation errors if required env vars are missing.

### Turborepo Pipeline

**Location**: `turbo.json`

Task dependencies ensure correct build order:

```
db:generate (no cache)
  ↓
build (depends: ^build, db:generate)
  ↓
dev/test/lint (depends: db:generate)
```

**Important**: `db:generate` runs before `build` and `dev` to ensure schema is current.

### Path Aliases

- **Apps** (`apps/api`): Use `@/*` for imports (e.g., `@/db/schema`)
- **Packages**: Use explicit relative imports (no aliases)

### Type Safety

- All routes use `@hono/zod-openapi` for compile-time type safety
- Route handlers get inferred types from route definitions
- Database schemas auto-generate Zod validators via `drizzle-zod`
- Environment variables are typed via Zod schema

## API Client Generation

**Purpose**: Generate type-safe TypeScript client from OpenAPI spec for WeChat mini program.

### Technology

We use **@hey-api/openapi-ts** to generate a TypeScript client SDK from the OpenAPI specification. This tool:
- Generates TypeScript types and interfaces from OpenAPI schemas
- Creates SDK functions for API endpoints with full type safety
- Supports multiple HTTP clients (Fetch API, Axios, etc.)
- Compatible with Taro.js and WeChat mini program environments

### Setup Process

1. **Export OpenAPI spec from API**:
   The API exposes OpenAPI spec at `/doc` endpoint. To export:
   ```bash
   cd apps/api
   pnpm dev
   # In another terminal:
   curl http://localhost:9999/doc > openapi.json
   ```

2. **Generate TypeScript client**:
   ```bash
   cd packages/api-client
   pnpm codegen
   ```
   This runs @hey-api/openapi-ts to generate the client in `src/generated/`

3. **Use in Taro.js WeChat mini program** (when created):
   ```typescript
   import { client } from "@tsinder/api-client";

   // Example: Fetch tasks
   const tasks = await client.getTasks();

   // Example: Create a task
   const newTask = await client.createTask({
     body: { name: "My Task", done: false }
   });
   ```

### Configuration

**Location**: `packages/api-client/openapi-ts.config.ts`

```typescript
import { defineConfig } from "@hey-api/openapi-ts";

export default defineConfig({
  input: "../api/openapi.json",    // OpenAPI spec location
  output: "src/generated",          // Generated code output
  client: "@hey-api/client-fetch",  // Use Fetch API (Taro.js compatible)
});
```

**Key settings**:
- **Input**: Points to the exported OpenAPI spec from the API
- **Output**: Generated TypeScript code location
- **Client**: Uses Fetch API client (compatible with Taro.js and WeChat mini programs)

### Integration with Taro.js

The generated client uses the Fetch API, which is supported by Taro.js out of the box. For WeChat mini program optimizations, you can configure the client to use Taro's request adapter if needed.

## Development Standards

### Code Organization (Domain-Driven)

- **Group by domain/feature**, not by technical layer
- Example: `/routes/users/`, `/routes/matches/`, `/routes/profiles/`
- Keep domain logic together: routes, handlers, tests in same folder
- Avoid generic folders like `/services/` or `/utils/` for domain logic

### Code Quality Requirements

- ✅ **Build must pass**: `pnpm build`
- ✅ **Type check must pass**: `pnpm typecheck`
- ✅ **Linter must pass**: `pnpm lint`
- ✅ **No console.log in production code** (use pino logger)

### Lean Programming Principles

- Write the simplest code that works
- Avoid over-engineering until actually needed
- Minimal dependencies (justify all new deps)
- Delete unused code, imports, and comments
- Prefer absolute imports using `@/*` alias

## Formatting & Linting Rules

### ESLint Configuration

**Source**: `@tsinder/eslint-config` (based on `@antfu/eslint-config`)

All packages use the shared ESLint config for consistency. The configuration includes:

#### Stylistic Rules (Auto-formatted)

- **Indentation**: 2 spaces
- **Semicolons**: Required (`;`)
- **Quotes**: Double quotes (`"`)
- **Trailing commas**: Enabled
- **Line length**: Not enforced (use judgment)

#### Import Sorting

**Rule**: `perfectionist/sort-imports` (enforced)

Imports are automatically sorted alphabetically. ESLint will error if imports are not sorted.

```typescript
// ✅ Correct - sorted alphabetically
import { createRoute } from "@hono/zod-openapi";
import { eq } from "drizzle-orm";
import * as HttpStatusCodes from "stoker/http-status-codes";

import { db } from "@/db/db";
import { users } from "@/db/schema";

// ❌ Wrong - not sorted
import { db } from "@/db/db";
import { createRoute } from "@hono/zod-openapi";
```

**Fix**: Run `pnpm lint:fix` to auto-sort imports.

#### File Naming Convention

**Rule**: `unicorn/filename-case` (enforced)

All files must use **kebab-case** naming.

```
✅ user-profile.ts
✅ auth-handler.ts
✅ tasks.routes.ts

❌ userProfile.ts
❌ AuthHandler.ts
❌ tasks_routes.ts
```

**Exception**: `README.md` is allowed (uppercase).

#### Specific Rules

| Rule | Level | Description |
|------|-------|-------------|
| `no-console` | warn | Console.log allowed in dev, but warned |
| `node/no-process-env` | error | Direct `process.env` access forbidden (use `@/env`) |
| `antfu/no-top-level-await` | off | Top-level await is allowed |
| `node/prefer-global/process` | off | `process` usage is allowed |
| `unused-imports/no-unused-imports` | error | Unused imports are removed automatically |

#### Environment Variable Access

**❌ NEVER access `process.env` directly:**
```typescript
// ❌ Wrong - will fail lint
const port = process.env.PORT;
```

**✅ ALWAYS use the validated `env` object:**
```typescript
// ✅ Correct
import env from "@/env";
const port = env.PORT; // Type-safe, validated
```

**Exception**: `apps/api/src/env.ts` file itself (where validation happens) - disable rule with:
```typescript
/* eslint-disable node/no-process-env */
```

### Fixing Lint Errors

#### Auto-fix
Most errors can be fixed automatically:
```bash
pnpm lint:fix              # Fix all packages
pnpm --filter @tsinder/api lint:fix  # Fix specific package
```

Auto-fixable issues:
- Import sorting
- Unused imports
- Formatting (indentation, quotes, semicolons)
- Trailing commas

#### Manual Fixes Required

Some errors need manual intervention:
- Unused variables/functions (delete them)
- `no-console` warnings (replace with pino logger)
- Complex type errors

#### Ignoring Specific Rules

**Only when absolutely necessary** (rare cases like magic numbers):

```typescript
// Ignore single line
// eslint-disable-next-line @typescript-eslint/no-magic-numbers
const pageSize = 20;

// Ignore block
/* eslint-disable @typescript-eslint/no-magic-numbers */
const config = {
  maxRetries: 3,
  timeout: 5000,
};
/* eslint-enable @typescript-eslint/no-magic-numbers */

// Ignore entire file (use sparingly)
/* eslint-disable node/no-process-env */
```

**Rule**: Add a comment explaining WHY you're disabling the rule.

### Pre-commit Workflow

Before committing code, ensure:

1. **Format & fix lint issues**:
   ```bash
   pnpm lint:fix
   ```

2. **Type check**:
   ```bash
   pnpm typecheck
   ```

3. **Build**:
   ```bash
   pnpm build
   ```

4. **Run tests** (if you modified logic):
   ```bash
   pnpm test run
   ```

All commands must pass with zero errors. The monorepo uses Turborepo caching, so subsequent runs are fast.

### Common Lint Errors

#### "Expected imports to be sorted"
**Fix**: Run `pnpm lint:fix` - imports will be auto-sorted.

#### "Unused import 'X'"
**Fix**: Remove the import. Auto-fixed by `pnpm lint:fix`.

#### "Direct process.env access"
**Fix**: Import `env` from `@/env` and use type-safe variables.

```typescript
// ❌ Before
const dbUrl = process.env.DATABASE_URL;

// ✅ After
import env from "@/env";
const dbUrl = env.DATABASE_URL; // Type-safe!
```

#### "File name should be in kebab-case"
**Fix**: Rename the file to use kebab-case.

```bash
mv userProfile.ts user-profile.ts
```

### Editor Integration

For best experience, configure your editor to:

1. **Format on save** - Apply ESLint fixes automatically
2. **Show inline errors** - See lint errors while typing
3. **Import sorting** - Auto-sort on save

VS Code settings (`.vscode/settings.json`):
```json
{
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "eslint.validate": [
    "javascript",
    "typescript"
  ]
}
```

## API Endpoints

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

### Adding New Endpoints

1. Create route group in `apps/api/src/routes/{domain}/`
2. Follow the route pattern (see "API Route Pattern" above)
3. Add database schema to `apps/api/src/db/schema.ts`
4. Run `pnpm db:generate` to create migration
5. Import router in `apps/api/src/app.ts` and add to routes array
6. Write tests in `{domain}.test.ts`
7. Re-generate API client: `pnpm --filter @tsinder/api-client codegen` (automatically fetches latest OpenAPI spec)

## WeChat Mini Program Setup

The Taro.js WeChat mini program is located in `apps/taro-app` and uses the monorepo's shared packages.

### Configuration

**ESLint**: Uses `@tsinder/eslint-config` with Taro-specific overrides in `eslint.config.mjs`:
- Disabled `react/react-in-jsx-scope` (React 17+ doesn't require it)
- Disabled `node/no-process-env` (Taro uses process.env for build-time constants)
- Custom file naming rules for `.config.ts` files

**TypeScript**: Uses `@tsinder/typescript-config/taro.json` with:
- `target: ES2017` and `module: CommonJS` (required by Taro)
- `jsx: react-jsx` for React 18 JSX transform
- `skipLibCheck: true` to avoid Taro library type conflicts

**Package name**: `@tsinder/mini-program` for consistency with monorepo naming

### Development Workflow

1. **Start dev server**:
   ```bash
   pnpm dev:weapp  # or `pnpm --filter @tsinder/mini-program dev`
   ```

2. **Open in WeChat DevTools**:
   - Open WeChat Developer Tools
   - Import project from `apps/taro-app/dist/` directory
   - Changes auto-rebuild and hot-reload

3. **Alternative: H5 development**:
   ```bash
   pnpm --filter @tsinder/mini-program dev:h5
   ```
   Access at `http://localhost:10086`

### Adding Pages

Create new pages in `src/pages/`:

```bash
cd apps/taro-app
taro create page-name  # Creates page structure
```

Then register in `src/app.config.ts`:

```typescript
export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/page-name/index',  // Add new page
  ],
  // ...
});
```

### Using NutUI Components

The project includes @nutui/nutui-react-taro for UI components:

```typescript
import { Button, Cell } from '@nutui/nutui-react-taro';

function MyPage() {
  return (
    <div>
      <Button type="primary">Click me</Button>
      <Cell title="Cell Title" desc="Description" />
    </div>
  );
}
```

### API Integration (Planned)

Once the API client is generated:

```typescript
import { client } from "@tsinder/api-client";

// Example: Fetch data
const users = await client.getUsers();

// Use with React state
const [users, setUsers] = useState([]);

useEffect(() => {
  client.getUsers().then(setUsers);
}, []);
```

## Testing

- **Framework**: Vitest with Hono testing helpers
- **Location**: Co-located with routes (`*.test.ts`)
- **Pattern**: Use `createTestApp(router)` for isolated route testing
- **Run tests**: `pnpm test` (watch mode) or `pnpm test run` (once)

Example test structure:
```typescript
import { testClient } from "hono/testing";
import { createTestApp } from "@/lib/create-app";
import router from "./users.index";

describe("users routes", () => {
  const client = testClient(createTestApp(router));

  it("should list users", async () => {
    const response = await client.users.$get();
    expect(response.status).toBe(200);
  });
});
```

## Common Patterns

### Error Handling
- Use `stoker` error schemas: `createErrorSchema(schema)`
- Return appropriate HTTP status codes from `stoker/http-status-codes`
- Middleware handles errors via `onError` from `stoker/middlewares`

### Logging
- Use `pino` logger via middleware (auto-injected as `c.var.logger`)
- Never use `console.log` in production code
- Log levels: fatal, error, warn, info, debug, trace

### Database Queries
- Use Drizzle ORM with typed schemas from `@/db/schema`
- Database client available at `@/db/db` (configured in `apps/api/src/db/db.ts`)

## Notes

- **Zod Version**: Using Zod v4 (drizzle-zod peer dependency warning is expected)
- **Turbo Caching**: Use `--force` flag to bypass cache if needed
- **Port**: API runs on port 9999 by default (configurable via `PORT` env var)
