# Architecture

Overview of the architectural decisions defined for this boilerplate.

---

## Layers

```
┌─────────────────────────────────┐
│           routes/               │  Routing (TanStack Router, file-based)
├─────────────────────────────────┤
│      features/<feature>/        │  Domains: pages + components + schemas + types + hooks + store
├─────────────────────────────────┤
│          services/              │  API: HTTP requests + query-keys + query/mutation hooks
├─────────────────────────────────┤
│          providers/             │  Global React providers (QueryClient, theme, etc.)
├─────────────────────────────────┤
│            lib/                 │  Singletons: http, queryClient, ai, utils
├─────────────────────────────────┤
│           config/               │  Validated env vars (Zod) — single source of truth
└─────────────────────────────────┘
```

**Dependency flow:** routes → features → services → lib → config  
Upper layers import lower layers. Never the reverse.

---

## Routing

- **TanStack Router** with file-based routing in `src/routes/`
- Each file exports `Route = createFileRoute(...)`
- `routeTree.gen.ts` is auto-generated — never edit manually
- `__root.tsx` is the root layout (global providers, outlets)
- File names: kebab-case (`/my-page.tsx`)

```
routes/
├── __root.tsx       # root layout with <Outlet />
└── index.tsx        # route "/"
```

---

## Features

Domain-driven organization. Each feature is self-contained and exposes only via `index.ts`.

```
features/
├── shared/          # cross-feature utilities (hooks, schemas, store, types)
│   ├── hooks/
│   │   └── useZodForm/
│   │       ├── useZodForm.ts
│   │       └── index.ts
│   ├── schemas/
│   │   └── index.ts
│   ├── store/
│   │   └── index.ts
│   ├── types/
│   │   └── index.ts
│   └── index.ts
└── <feature>/       # mandatory scaffold for every feature
    ├── pages/
    │   ├── <PageName>/
    │   │   ├── <PageName>.tsx
    │   │   └── index.ts
    │   └── index.ts         # re-exports all pages in this feature
    ├── components/          # components exclusive to this feature
    │   └── <ComponentName>/
    │       ├── <ComponentName>.tsx
    │       └── index.ts
    ├── hooks/               # local hooks (UI/logic only — no API calls)
    │   └── <HookName>/
    │       ├── <HookName>.ts
    │       └── index.ts
    ├── schemas/             # Zod schemas + inferred types
    │   └── index.ts
    ├── types/               # domain types not derived from Zod
    │   └── index.ts
    ├── store/               # Zustand slice (if feature needs local global state)
    │   └── index.ts
    └── index.ts             # barrel — only public interface of the feature
```

Rules:
- **`schemas/`, `types/`, `store/`, `pages/index.ts`** are mandatory in every feature scaffold — add them even if initially empty
- Imports between features always via barrel: `@features/fleet` ✅, `@features/fleet/components/Card` ❌
- `features/shared` contains no business logic — only reusable utilities
- Every named unit (page, component, hook) lives in its own folder with an `index.ts` barrel

---

## Services

API access layer. Separates HTTP requests from React hooks. Each entity gets its own folder.

```
services/
├── index.ts                     # re-exports everything
├── query-keys.ts                # all query key factories
└── <entity>/
    ├── index.ts                 # re-exports requests + hooks for this entity
    ├── <entity>.requests.ts     # pure HTTP functions (no React)
    └── hooks/
        ├── mutations/
        │   └── useCreate<Entity>/
        │       ├── useCreate<Entity>.ts
        │       └── index.ts
        └── queries/
            └── useGet<Entities>/
                ├── useGet<Entities>.ts
                └── index.ts
```

Example — `services/vehicles/`:

```typescript
// services/vehicles/vehicles.requests.ts
export const getVehicles = async (params: GetVehiclesParams) =>
  http.get("vehicles", { searchParams: params }).json<ApiResponse<PaginatedData<Vehicle>>>()

export const createVehicle = async (data: VehicleFormData) =>
  http.post("vehicles", { json: data }).json<ApiResponse<Vehicle>>()
```

```typescript
// services/vehicles/hooks/queries/useGetVehicles/useGetVehicles.ts
export const useGetVehicles = (params: GetVehiclesParams) =>
  useQuery({ queryKey: vehicleKeys.list(params), queryFn: () => getVehicles(params) })
```

```typescript
// services/vehicles/hooks/mutations/useCreateVehicle/useCreateVehicle.ts
export const useCreateVehicle = () =>
  useMutation({
    mutationFn: createVehicle,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: vehicleKeys.all() }),
  })
```

---

## Providers

Global React providers live in `src/providers/`. Each provider is a wrapper component. The `index.ts` barrel composes them all for `main.tsx`.

```
providers/
├── index.ts           # composes all providers, exports <AppProviders>
├── QueryProvider/
│   ├── QueryProvider.tsx
│   └── index.ts
└── ThemeProvider/     # example — add as needed
    ├── ThemeProvider.tsx
    └── index.ts
```

`main.tsx` imports only `<AppProviders>` — never individual providers directly.

```tsx
// main.tsx
import { AppProviders } from "@/providers"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProviders>
      <RouterProvider router={router} />
    </AppProviders>
  </StrictMode>
)
```

---

## State

| Type | Tool | Location |
|------|------|----------|
| Server / cache | TanStack Query | `services/<entity>/hooks/` |
| Global client-side | Zustand (`useAppStore`) | `features/shared/store/` |
| Feature-scoped global | Zustand slice | `features/<feature>/store/` |
| Local component | `useState` | inline |
| Local persisted | `useLocalStorage` | `features/shared/hooks/` |

Zustand: single global store (`useAppStore`). Add slices to the same store — do not create multiple stores.

---

## Lib (Singletons)

| File | Exports | Usage |
|------|---------|-------|
| `lib/http.ts` | `http` (ky) | HTTP client — single configuration point |
| `lib/query-client.ts` | `queryClient` | TanStack Query instance (`staleTime: 60s`, `retry: 1`) |
| `lib/ai.ts` | `openai` | OpenAI client via Vercel AI SDK |
| `lib/utils.ts` | `cn` | Tailwind class merge (clsx + twMerge) |

Never instantiate ky, QueryClient, or OpenAI outside of `lib/`.

---

## Shared Types

Defined in `features/shared/types/index.ts`:

```typescript
interface ApiResponse<T> {
  data: T
  message: string
  success: boolean
}

interface PaginatedData<T> {
  items: T[]
  total: number
  page: number
  pageSize: number
}
```

Use `ApiResponse<PaginatedData<T>>` for paginated endpoints.  
Domain types live in `features/<feature>/types/` or inferred from `features/<feature>/schemas/`.

---

## Config

Environment variables are validated once at startup in `src/config/config.ts` with Zod.  
Parsed values are exported as named constants via the `@config` barrel — never read `import.meta.env` elsewhere.

```typescript
import { API_URL, OPENAI_API_KEY, type Env } from "@config"
```

| Constant | Env var | Required | Default |
|----------|---------|----------|---------|
| `API_URL` | `VITE_API_URL` | No | `/api` |
| `OPENAI_API_KEY` | `VITE_OPENAI_API_KEY` | If using AI | — |

`Env` is the parsed output type (`z.output<typeof envSchema>`).  
`src/vite-env.d.ts` augments `ImportMetaEnv` for IDE autocomplete when editing the schema.  
Invalid values throw at module load with a descriptive error.  
Add new variables to the Zod schema, `vite-env.d.ts`, and export a constant in `config.ts`.

---

## Environment Variables

Copy `.env.example` to `.env` and set values as needed.

| Variable | Required | Usage |
|----------|----------|-------|
| `VITE_API_URL` | No (default: `/api`) | `http` client base URL |
| `VITE_OPENAI_API_KEY` | If using AI | OpenAI client |

Always consume via `@config` — never `import.meta.env` or `process.env` on the frontend.

---

## Tests

All tests live inside `src/`, mirroring the source tree:

```
src/tests/
├── unit/
│   ├── lib/
│   │   └── utils.test.ts
│   └── features/
│       └── shared/
│           └── hooks/
│               └── useLocalStorage/
│                   └── useLocalStorage.test.ts
└── e2e/
    └── features/
        └── home/
            └── home.e2e.ts
```

No test files alongside source files — `src/tests/` is the single test root.
