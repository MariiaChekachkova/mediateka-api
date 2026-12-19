# mediateka-api

REST API for a personal media list. Express 5, Prisma 7 (SQLite), Zod 4, TypeScript run directly by Node 24 (no build step).

## Docs

- `PRD.md`: product scope, business rules and open product questions. Read it before you change how media items, statuses, ratings, completion dates or accounts behave, and before you add a feature.
- `ROADMAP.md`: planned tasks in priority order. Read it when you choose the next task or when you start a task from it.
- `docs/openapi.yaml`: OpenAPI description of every endpoint, served at `/docs`. Update it in the same change as the code whenever an endpoint's path, input, output or status codes change.
- `specs/<feature>.md`: feature specs. Read a feature's spec before you implement or change that feature.

## Reuse before you add

Each feature module in `src/<feature>/` has `*.router.ts` → `*.controller.ts` → `*.service.ts` (calls `prisma` directly) and `*.schema.ts`. Extend these files and helpers:

- `validate({ body, query, params })` in `src/middleware/validate.ts`: validates the request with Zod schemas. The parsed body replaces `req.body`; the parsed query and params go to `res.locals.query` and `res.locals.params`. Read them from `res.locals`.
- `authenticate` and `getAuthUser(res)` in `src/middleware/authenticate.ts`: require a session and get the current user. `/media` applies `authenticate` to the whole router.
- `readSessionToken`, `setSessionCookie`, `clearSessionCookie` in `src/middleware/authenticate.ts`: the session cookie.
- `hashToken` in `src/helpers/hash-token.ts`: SHA-256 for tokens stored in the database.
- `errorHandler` in `src/middleware/error-handler.ts`: the single place that writes error responses.
- `applyCompletionRule` in `src/media/completion-rule.ts`: status, rating and `completedAt` for create and update. Every write of these fields goes through it.
- `mediaSelect` in `src/media/media.service.ts`: the public shape of a media item (no `userId`).
- `env` in `src/config/env.ts`: typed environment. Add new variables to its schema and to `.env.example`.
- `logger` in `src/logger.ts` and `prisma` in `src/db/prisma.ts`: shared instances.

Schemas:

- `src/auth/auth.schema.ts`: `registerSchema`, `loginSchema`.
- `src/media/media.schema.ts`: `mediaTypeSchema`, `mediaStatusSchema`, `ratingSchema`, `createMediaSchema`, `updateMediaSchema`, `listMediaQuerySchema`, `mediaIdParamsSchema`, and inferred types (`CreateMediaInput`, ...). Enums come from `generated/prisma/enums.ts`.

## Conventions

- Errors: throw `createError(status, message)` from `http-errors`, or a `ZodError` for a 400 with field errors. Express 5 forwards errors from async handlers, so handlers need no `try/catch` for this.
- Error body: `{ message }`; validation adds `errors: { [field]: string[] }`.
- Request bodies use `z.strictObject`, so unknown keys give 400.
- Ownership: every media query filters by `userId` (`where: { id, userId }`). Another user's item gives 404.
- Imports use the `.ts` extension. `tsconfig.json` sets `erasableSyntaxOnly`: use union types and `as const` objects instead of TypeScript `enum`, `namespace` and parameter properties.

## Checks

Run all three before you report a change; each exits 0 on a clean tree:

- `npm run lint`
- `npm run typecheck`
- `npm run format:check` (also covers Markdown files)

## Traps

- `npm run db:reset` deletes all data in `dev.db`. Run it only when the user asks.
- `generated/prisma/` is gitignored and created by `prisma generate`; regenerate it after you edit `prisma/schema.prisma`.
- Business rules with no product decision are listed as open questions in `PRD.md`. Keep the current behavior there and ask the user before changing it.
