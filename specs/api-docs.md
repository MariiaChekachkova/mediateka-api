# API documentation

## Goal

A developer opens one local page, reads how every endpoint behaves, and calls the endpoints from that page. The description lives in `docs/openapi.yaml` and changes together with the code whenever an endpoint changes.

The documentation describes the API as it is now. API behavior, business rules and cookie settings stay unchanged.

## Behavior

Done when each statement below is true on a running server.

### Pages

- `GET /docs` shows a Swagger UI page that renders `docs/openapi.yaml`.
- `GET /docs/` shows the same page; a redirect to `/docs` is allowed.
- `GET /docs/openapi.yaml` returns the description file.
- Under `/docs/`, only the page, `openapi.yaml` and the Swagger UI files the page loads are served; other paths, such as the Swagger UI package's sample `index.html`, give 404.
- These pages respond without a session, for every `NODE_ENV` value.
- The `/docs` page works with no internet connection once the dependencies are installed.
- Endpoints that need a session still respond with 401 without one.

### Try it out

- "Try it out" sends a real request for each of the 9 endpoints.
- With `NODE_ENV=development`, a protected endpoint works from the page after the user calls `POST /auth/login` or `POST /auth/register` on the same page: the browser keeps the `session` cookie and sends it with the next requests.
- The page asks for no token: the existing `session` cookie is the only way to log in.
- The example body of `POST /auth/login` is the demo user: `demo@example.com` / `password123`.
- The example body of `POST /auth/register` uses the email `new@example.com`.

### Endpoints

`docs/openapi.yaml` describes every endpoint the server has, as the current code behaves. Each endpoint lists exactly the response codes the current code returns for it:

| Endpoint              | Session | Codes              |
| --------------------- | ------- | ------------------ |
| `POST /auth/register` | no      | 201, 400, 409      |
| `POST /auth/login`    | no      | 200, 400, 401      |
| `POST /auth/logout`   | no      | 204                |
| `GET /auth/me`        | yes     | 200, 401           |
| `GET /media`          | yes     | 200, 400, 401      |
| `POST /media`         | yes     | 201, 400, 401      |
| `GET /media/{id}`     | yes     | 200, 400, 401, 404 |
| `PATCH /media/{id}`   | yes     | 200, 400, 401, 404 |
| `DELETE /media/{id}`  | yes     | 204, 400, 401, 404 |

- 500 is absent from the endpoints.
- Protected endpoints are marked as requiring the `session` cookie.

### Error responses

- Every error response contains a `message` field.
- Every 400 has the body `{ message, errors }`, with `errors` required: `{ [field]: string[] }`.
- The 400 response of each endpoint that takes a body carries two examples, each matching what that endpoint actually returns:
  - a field error, keyed by a field of that endpoint: `password` for `POST /auth/register`, `email` for `POST /auth/login`, `title` for `POST /media`, `rating` for `PATCH /media/{id}`;
  - a whole-body error, keyed `body`: a body that is not a JSON object for `POST /auth/register`, `POST /auth/login` and `POST /media`, an empty body for `PATCH /media/{id}`.
- 404 for a missing item, or another user's item, is described on `GET`, `PATCH` and `DELETE /media/{id}`.
- The general description at the top of the file describes, once, the errors any route can return:
  - 400: the request body is malformed JSON; the body is `{ message, errors: { body: [message] } }`.
  - 413: the request body is larger than 100 KB; the body is `{ message }`.
  - 415: the request body has an unsupported charset or content encoding; the body is `{ message }`.
  - 404 `Route not found`: an unknown route; the body is `{ message }`.

### Business rules in the description

The fields describe the rules from `PRD.md`:

- Email is case-insensitive and belongs to one account; a password has at least 8 characters.
- A session lasts 7 days; registration logs the user in.
- A failed login gives the same message whether the email exists or not.
- A title has 1–100 characters after trimming spaces.
- `type` is one of `book`, `movie`, `series`, `game`; `status` is one of `planned` (default), `in_progress`, `completed`.
- `rating` is optional, an integer from 1 to 5, and accepted only when the item is `completed`; a rating for any other status gives 400.
- `completedAt` is set by the server when the item becomes `completed`; the client never sends it.
- While an item stays `completed`, `completedAt` keeps its value and a new rating replaces the old one.
- When an item leaves `completed`, `rating` and `completedAt` are cleared.
- Request bodies with unknown keys give 400.
- Another user's item gives 404, as if it does not exist.
- The list is newest first, filtered by `status` when given, 20 items per page by default and at most 100.

### Keeping the description current

- The Docs section of `CLAUDE.md` has a line: update `docs/openapi.yaml` together with the code when an endpoint changes.
- `README.md` has a short section with the `/docs` address and how to log in as the demo user in Swagger UI.

## Edge cases

- `POST /auth/logout` without a session responds with 204.
- After `POST /auth/logout` on the page, protected endpoints respond with 401 until the next login.
- An expired session gives 401 on protected endpoints.
- `PATCH /media/{id}` with an empty body gives 400 with `errors.body`.
- A non-numeric or out-of-range `{id}` gives 400 with `errors.id`.
- `POST /auth/register` with the demo email gives 409, because the demo account exists.
- With `NODE_ENV=production` the `session` cookie is `Secure`, so "Try it out" for protected endpoints may fail over `http://localhost`, depending on the browser. The documentation pages still open.

## Out of scope

- Generating the description from the Zod schemas: the description is written by hand.
- Automated checks that the description matches the code: contract tests, an OpenAPI linter in `npm run lint`.
- New or changed tests. Access to `/docs`, `/docs/` and `/docs/openapi.yaml` without a session is checked by hand against the running server and in a browser.
- Changes to `PRD.md`.
- Changes to API behavior or cookie settings.

## Open questions

None.
