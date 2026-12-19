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
│     assets/ · styles/           │  Static files · global CSS (Tailwind 4 + CSS variables)
└─────────────────────────────────┘
```

**Dependency flow:** routes → features → components / services → lib → config  
Upper layers import lower layers. Never the reverse.

`features/shared` is the exception: it imports only `lib/`, so every layer may import it. `services/` takes `ApiResponse` and `toSearchParams` from it.

Imports go through the `@/*` alias — see `docs/standards.md`, "Imports".

---

## Routing (TanStack Router)

- File-based routing in `src/routes/`
- Each file exports `Route = createFileRoute(...)`
- `routeTree.gen.ts` is auto-generated — never edit manually
- `__root.tsx` renders `<Outlet />` only; global providers live in `main.tsx`
- File names: kebab-case, with TanStack's tokens (`about-us.tsx`, `posts.$postId.tsx`); see `docs/conventions.md`, "Files and folders"

```
routes/
├── __root.tsx       # root layout — <Outlet /> only
└── index.tsx        # route "/" — imports pages from @/features/<feature>
```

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
├── browser.ts        # setupWorker with the failure handlers first, then the normal ones
├── failures.ts       # shape and storage key of the failures journeys force (app.failWith)
└── handlers/
    └── index.ts      # every services/<entity>/mocks/handlers.ts in one list
```

`main.tsx` starts the worker only in development (`import.meta.env.DEV`), before it renders; a production build never starts it. A call to `/api/` with no handler is logged as an error, never passed through. `public/mockServiceWorker.js` is the worker script MSW generates (`msw.workerDirectory` in `package.json`).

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

| Type                  | Tool                    | Location                    |
| --------------------- | ----------------------- | --------------------------- |
| Server / cache        | TanStack Query          | `services/<entity>/hooks/`  |
| Global client-side    | Zustand (`useAppStore`) | `features/shared/store/`    |
| Feature-scoped global | Zustand slice           | `features/<feature>/store/` |
| Local component       | `useState`              | inline                      |
| Local persisted       | `useLocalStorage`       | `features/shared/hooks/`    |

---

## Lib (Singletons)

| File                 | Exports           | Usage                                          |
| -------------------- | ----------------- | ---------------------------------------------- |
| `lib/http.ts`        | `http` (ky)       | HTTP client                                    |
| `lib/queryClient.ts` | `queryClient`     | TanStack Query instance                        |
| `lib/utils.ts`       | `cn`              | Tailwind class merge                           |
| `lib/dayjs.ts`       | `dayjs` (default) | Day.js with its plugins and the `pt-br` locale |

Never instantiate ky or QueryClient outside of `lib/`.

---

## Config

Environment variables validated in `src/config/config.ts` with Zod.  
Exported as `AppConfig` via `@/config` — never read `import.meta.env` elsewhere (`main.tsx` reads only Vite's built-in `DEV` flag, to start MSW).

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
    └── fixtures/       # shared fixtures and builders (clock, data)
```

Journeys cover what a user does; rule specs cover only the sensitive list. See [docs/testing.md](testing.md).
