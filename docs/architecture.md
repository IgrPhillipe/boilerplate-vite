# Architecture

Overview of the architectural decisions for this boilerplate.

---

## Layers

```
┌─────────────────────────────────┐
│           routes/               │  Routing (TanStack Router, file-based)
├─────────────────────────────────┤
│      features/<feature>/        │  Domains: pages + components + schemas + types + hooks + store
├─────────────────────────────────┤
│         components/             │  Shared UI (shadcn/ui in ui/, app components in PascalCase folders)
├─────────────────────────────────┤
│          services/              │  API: per-entity requests + query-keys + query/mutation hooks
├─────────────────────────────────┤
│          providers/             │  Global React providers — composed in main.tsx
├─────────────────────────────────┤
│            lib/                 │  Singletons: http, queryClient, utils
├─────────────────────────────────┤
│           config/               │  Validated env vars (Zod)
├─────────────────────────────────┤
│           styles/               │  Global CSS (Tailwind 4 + CSS variables)
└─────────────────────────────────┘
```

**Dependency flow:** routes → features → components / services → lib → config  
Upper layers import lower layers. Never the reverse.

`features/shared` is the exception: it imports only `lib/`, so every layer may import it. `services/` takes `toSearchParams` from it.

Imports go through the `@/*` alias — see `docs/standards.md`, "Imports".

---

## Routing (TanStack Router)

- File-based routing in `src/routes/`
- Each file exports `Route = createFileRoute(...)`
- `routeTree.gen.ts` is auto-generated — never edit manually
- `__root.tsx` renders `<Outlet />` only; global providers live in `main.tsx`
- The router context holds the `queryClient`, so a loader calls `context.queryClient.query(...)`: it answers from the cache while the data is fresh and calls the API once it is stale. `staleTime: "static"` returns cached data of any age. `invalidateQueries` alone doesn't refresh a route read with `useLoaderData()`: that takes a navigation or `router.invalidate()`
- `src/routerOptions.ts` holds every option but the routes. A hovered or focused link preloads its route (`defaultPreload: "intent"`), and the router keeps no preload result of its own (`defaultPreloadStaleTime: 0`), so React Query decides what is fresh
- File names: kebab-case, with TanStack's tokens (`about-us.tsx`, `posts.$postId.tsx`); see `docs/conventions.md`, "Files and folders"

```
routes/
├── __root.tsx       # root layout — <Outlet /> only
└── index.tsx        # route "/" — imports pages from @/features/<feature>
```

A route that throws shows `components/RouteError`, and an unknown address shows `components/NotFound`; a route may set its own `errorComponent` or `notFoundComponent`. Both screens focus their heading and link home. The error screen never shows the error, which may carry personal data: React logs it to the console. Its "Try again" resets the failed queries and runs the loaders again.

---

## Colors

`styles/index.css` holds the shadcn/ui variables, light in `:root` and dark under `@media (prefers-color-scheme: dark)`: the operating system picks the scheme, and the `dark:` utilities follow the same query. There is no `.dark` class. An app that adds a theme switch moves the dark variables to `.dark`, with `color-scheme: dark` next to them and `color-scheme: light` in `:root`, and declares `@custom-variant dark (&:is(.dark *));`.

---

## Features

Domain-driven organization. Each feature is self-contained and exposes only via `index.ts`.

```
features/
├── shared/
│   ├── components/
│   ├── hooks/       # folder-per-unit (useLocalStorage/, useZodForm/)
│   ├── schemas/
│   ├── store/
│   ├── types/
│   ├── utils/       # formatters, parser, regex, storage
│   └── index.ts
└── <feature>/
    ├── pages/
    ├── components/
    ├── hooks/
    ├── schemas/
    ├── store/
    ├── types/
    └── index.ts
```

Rules:

- All 6 subfolders + `index.ts` are mandatory in every feature scaffold (`shared` has no `pages/` and adds `utils/`)
- Imports between features always via barrel: `@/features/home` ✅, `@/features/home/components/Hero` ❌
- `features/shared` contains no business logic — only reusable utilities

---

## Services

API access layer. Separates HTTP requests from React hooks. Each entity gets its own folder.

```
services/<entity>/
├── index.ts
├── endpoints.ts      # paths under the API base URL
├── requests.ts       # pure HTTP functions (no React)
├── query-keys.ts     # query key factory
├── types.ts
├── schemas/
│   ├── <entity>.schema.ts
│   └── index.ts
├── mocks/            # MSW, dev and tests only; not in the barrel
│   ├── factories.ts
│   └── handlers.ts
└── hooks/
    ├── queries/
    │   └── useGetUsers/
    └── mutations/
        └── useCreateUser/
```

---

## Mocks (MSW)

```
mocks/
├── apiUrl.ts           # a handler's URL under API_URL, and what counts as an API request
├── browser.ts          # setupWorker with the failure handlers first, then the normal ones
├── failureHandlers.ts  # a handler per failure a journey forces
├── refuseUnhandledApiCall.ts  # a call to the API with no handler is answered 501
├── failures.ts         # shape and storage key of those failures (app.failWith)
└── handlers/
    └── index.ts        # every services/<entity>/mocks/handlers.ts in one list
```

Mocks are off unless `VITE_ENABLE_MOCKS=on`. With it, `pnpm dev` starts the worker and renders only after it is ready (`lib/startApp.ts`), so no call leaves before its mock; a worker that fails to start leaves a message on the page instead of the app. A call under `API_URL` with no handler is logged as an error and answered 501, so it never reaches a real API (`mocks/refuseUnhandledApiCall.ts`). With the API at the root of the app's own origin nothing tells its calls apart from the app's files, so they do go through. Handlers write their URL with `apiUrl(path)`, so they still match when `VITE_API_URL` is another path or an absolute URL.

A production build never mocks: the import of the worker sits behind `import.meta.env.DEV`, which drops it from the bundle, and `vite.config.ts` removes `public/mockServiceWorker.js` (the worker script MSW generates, `msw.workerDirectory` in `package.json`) from `dist/`.

With mocks off, the dev server proxies `/api/...` to `API_PROXY_TARGET` without the `/api` (`server.proxy` in `vite.config.ts`).

---

## Providers

```
providers/
├── index.ts
├── Providers/
│   ├── Providers.tsx   # composes all providers
│   └── index.ts
└── QueryProvider/
    ├── QueryProvider.tsx
    └── index.ts
```

`main.tsx` imports only `<Providers>` — never individual providers directly.

---

## State

| Type                  | Tool              | Location                    |
| --------------------- | ----------------- | --------------------------- |
| Server / cache        | TanStack Query    | `services/<entity>/hooks/`  |
| Global client-side    | Zustand           | `features/shared/store/`    |
| Feature-scoped global | Zustand slice     | `features/<feature>/store/` |
| Local component       | `useState`        | inline                      |
| Local persisted       | `useLocalStorage` | `features/shared/hooks/`    |

Zustand is installed for the two global rows; the boilerplate ships no store.

---

## Lib (Singletons)

| File                 | Exports                             | Usage                                          |
| -------------------- | ----------------------------------- | ---------------------------------------------- |
| `lib/http.ts`        | `http` (ky)                         | HTTP client and the only retry layer           |
| `lib/apiResponse.ts` | `parseResponse`, `ApiResponseError` | Checks an answer against its schema            |
| `lib/startApp.ts`    | `startApp`                          | Renders the app, after the mock worker if on   |
| `lib/queryClient.ts` | `queryClient`                       | TanStack Query instance                        |
| `lib/utils.ts`       | `cn`                                | Tailwind class merge                           |
| `lib/dayjs.ts`       | `dayjs` (default)                   | Day.js with its plugins and the `pt-br` locale |

Never instantiate ky or QueryClient outside of `lib/`.

---

## Config

Environment variables validated in `src/config/config.ts` with Zod.  
Exported as `AppConfig` via `@/config` — never read `import.meta.env` elsewhere (`main.tsx` reads only Vite's built-in `DEV` flag, so a build drops the mocks).

```typescript
import { AppConfig, type Env } from "@/config";
```

---

## Tests

```
src/
├── **/<file>.spec.ts   # rule tests (Vitest), next to the source they test
└── tests/
    ├── e2e/            # journeys (Playwright): app.ts fixture + <area>.e2e.ts, flat
    ├── harness/        # a page for journeys the app has no screen for; never built
    └── fixtures/       # shared fixtures and builders (clock, data)
```

Journeys cover what a user does; a test is added only when the table in [docs/testing.md](testing.md) asks for it.
