# Conventions

Patterns extracted from existing code to ensure consistency across contributors.

Stack: React 19 + TanStack Router + TanStack Query + Zustand + Zod + react-hook-form + ky + Tailwind CSS 4 + shadcn/ui

---

## Folder Structure

```
src/
├── assets/
├── components/
│   └── ui/                 # shadcn/Radix primitives — kebab-case, no own folder
│   └── <ComponentName>/    # shared components — PascalCase folder + barrel
│       ├── <ComponentName>.tsx
│       └── index.ts
├── config/                 # validated env vars (config.ts)
├── docs/                   # internal project documentation
├── features/
│   ├── shared/             # cross-feature utilities (hooks, schemas, store, types)
│   └── <feature>/          # mandatory scaffold (see Feature Scaffold below)
├── lib/                    # http.ts, query-client.ts, ai.ts, utils.ts
├── providers/              # global React providers composed into <AppProviders>
│   ├── index.ts
│   └── <ProviderName>/
│       ├── <ProviderName>.tsx
│       └── index.ts
├── routes/                 # TanStack Router file-based routing (kebab-case)
├── services/               # API requests + hooks, organized per entity
│   ├── index.ts
│   ├── query-keys.ts
│   └── <entity>/
│       ├── index.ts
│       ├── <entity>.requests.ts
│       └── hooks/
│           ├── mutations/
│           │   └── use<Action><Entity>/
│           │       ├── use<Action><Entity>.ts
│           │       └── index.ts
│           └── queries/
│               └── useGet<Entities>/
│                   ├── useGet<Entities>.ts
│                   └── index.ts
├── styles/                 # index.css + CSS variables
└── tests/                  # mirrors src structure (unit/ + e2e/)
    ├── unit/
    └── e2e/
```

---

## Feature Scaffold

**Every feature must have this structure** — create all folders on scaffold, even if initially empty (index.ts only):

```
features/<feature>/
├── pages/
│   ├── <PageName>/
│   │   ├── <PageName>.tsx
│   │   └── index.ts
│   └── index.ts            ← mandatory: re-exports all pages
├── components/
│   └── <ComponentName>/
│       ├── <ComponentName>.tsx
│       └── index.ts
├── hooks/                  ← local UI/logic hooks only (no API calls)
│   └── <HookName>/
│       ├── <HookName>.ts
│       └── index.ts
├── schemas/                ← mandatory: Zod schemas + inferred types
│   └── index.ts
├── types/                  ← mandatory: domain types not from Zod
│   └── index.ts
├── store/                  ← mandatory: Zustand slice if needed (index.ts scaffold always present)
│   └── index.ts
└── index.ts                ← barrel — only public interface of the feature
```

---

## Path Aliases

Always use aliases — never relative paths between distinct modules.

| Alias | Resolves to |
|-------|-------------|
| `@/*` | `src/*` |
| `@components/*` | `src/components/*` |
| `@features/*` | `src/features/*` |
| `@config` | `src/config/` |
| `@config/*` | `src/config/*` |
| `@lib/*` | `src/lib/*` |
| `@routes/*` | `src/routes/*` |
| `@services/*` | `src/services/*` |
| `@hooks/*` | `src/hooks/*` |
| `@styles/*` | `src/styles/*` |
| `@assets/*` | `src/assets/*` |

---

## Functions and Arrow Functions

- Arrow functions only — no `function` declarations
  (exceptions: shadcn/ui primitives in `src/components/ui/`; `cn` in `src/lib/utils.ts`)

```typescript
// ❌
function formatDate(date: Date) { ... }
export default function MyComponent() { ... }

// ✅
const formatDate = (date: Date) => { ... }
const MyComponent = () => { ... }
export default MyComponent
```

Applies to: components, hooks, utilities, callbacks, handlers.

---

## Function Parameters

**Prefer object params when 2+ arguments.** Single param may be positional.

```typescript
// ❌ multiple positional params
const createVehicle = (name: string, type: string, fleetId: number) => { ... }
const useGetVehicles = (page: number, pageSize: number, search: string) => { ... }

// ✅ object destructuring when 2+ params
const createVehicle = ({ name, type, fleetId }: CreateVehicleParams) => { ... }
const useGetVehicles = ({ page, pageSize, search }: GetVehiclesParams) => { ... }

// ✅ positional OK with 1 param
const getVehicle = (id: number) => { ... }
const formatDate = (date: Date) => { ... }
```

Applies to: utility functions, API requests, custom hooks.

---

## Pages

**Name:** `PascalCase` + `Page` suffix  
**Location:** `features/<feature>/pages/<PageName>/`  
**Structure:** folder with same name + barrel export  

```
FleetListPage/
  ├── FleetListPage.tsx
  └── index.ts     →  export { FleetListPage } from './FleetListPage'
```

Each feature must also have `features/<feature>/pages/index.ts` re-exporting all pages.

| Type | Pattern | Example |
|------|---------|---------|
| List | `<Entity>ListPage` | `FleetListPage` |
| Create form | `<Entity>FormPage` | `FleetFormPage` |
| Edit form | `<Entity>EditPage` | `FleetEditPage` |
| Detail | `<Entity>DetailPage` | `FleetDetailPage` |

---

## Hooks

**Pattern:** `use<Action><Entity>` — `use` prefix required, action in English  
**Structure:** every hook lives in its own folder with a barrel export

```
<HookName>/
  ├── <HookName>.ts
  └── index.ts     →  export { <HookName> } from './<HookName>'
```

### Local hooks (features)

Location: `features/<feature>/hooks/<HookName>/`  
Purpose: UI/logic only — no API calls.

| Operation | Pattern | Example |
|-----------|---------|---------|
| Form logic | `use<Entity>Form` | `useVehicleForm` |
| UI state | `use<Entity><State>` | `useVehicleFilters` |

### API hooks (services)

Location: `services/<entity>/hooks/queries/` or `services/<entity>/hooks/mutations/`

| Operation | Folder | Pattern | Example |
|-----------|--------|---------|---------|
| Fetch list | `queries/` | `useGet<Entities>` | `useGetVehicles` |
| Fetch by id | `queries/` | `useGet<Entity>` | `useGetVehicle` |
| Create | `mutations/` | `useCreate<Entity>` | `useCreateVehicle` |
| Update | `mutations/` | `useUpdate<Entity>` | `useUpdateVehicle` |
| Delete | `mutations/` | `useDelete<Entity>` | `useDeleteVehicle` |

Rules:
- Query hooks return `useQuery({...})` — no extra local state
- Mutation hooks return `useMutation({...})` + `onSuccess` invalidates relevant queries
- Query keys always via factory in `services/query-keys.ts`
- Forms: always use `useZodForm` from `@features/shared` — never raw `useForm` without resolver

```typescript
// services/query-keys.ts
export const vehicleKeys = {
  all: () => ["vehicles"] as const,
  lists: () => [...vehicleKeys.all(), "list"] as const,
  list: (params: GetVehiclesParams) => [...vehicleKeys.lists(), params] as const,
  detail: (id: number) => [...vehicleKeys.all(), "detail", id] as const,
}
```

---

## Services

Each entity gets its own folder under `services/`. HTTP functions and hooks are separated:

```
services/vehicles/
├── index.ts                     # re-exports requests + hooks
├── vehicles.requests.ts         # pure async functions — no React
└── hooks/
    ├── queries/
    │   └── useGetVehicles/
    │       ├── useGetVehicles.ts
    │       └── index.ts
    └── mutations/
        └── useCreateVehicle/
            ├── useCreateVehicle.ts
            └── index.ts
```

---

## Providers

Global providers live in `src/providers/`. Each is a folder with its own component + barrel.  
`providers/index.ts` exports `<AppProviders>` — the single wrapper used in `main.tsx`.

```
providers/
├── index.ts           # export const AppProviders = ...
└── QueryProvider/
    ├── QueryProvider.tsx
    └── index.ts
```

---

## State

| Type | Tool | Location |
|------|------|----------|
| Server (cache) | TanStack Query hooks | `services/<entity>/hooks/` |
| Global client | Zustand `useAppStore` | `features/shared/store/` |
| Feature-scoped global | Zustand slice | `features/<feature>/store/` |
| Local simple | `useState` | inline in component |
| Local persisted | `useLocalStorage` from `@features/shared` | inline or dedicated hook |

---

## HTTP Client

`http` instance exported from `@lib/http` (ky). **Never import ky directly.**

```typescript
// ✅
import { http } from "@lib/http"
const data = await http.get("vehicles").json<Vehicle[]>()

// ❌
import ky from "ky"
```

Default config: prefix from `API_URL` (`@config`), 30s timeout, auto-retry on GET.

---

## Functions / Utilities

| Where | File | Naming pattern |
|-------|------|----------------|
| HTTP requests | `services/<entity>/<entity>.requests.ts` | `getVehicles`, `createVehicle` |
| Query hooks | `services/<entity>/hooks/queries/` | `useGetVehicles`, `useGetVehicle` |
| Mutation hooks | `services/<entity>/hooks/mutations/` | `useCreateVehicle`, `useUpdateVehicle` |
| General utilities | `lib/utils.ts` | `cn`, `formatDate` |

API requests follow: `get<Entities>()` / `get<Entity>(id)` / `create<Entity>(data)` / `update<Entity>({ id, data })` / `delete<Entity>(id)`

No long inline functions in components — extract to `services/` or `lib/`.

---

## Forms / Schemas

**Validation:** Zod  
**Form state:** react-hook-form via `useZodForm`  
**Location:** `features/<feature>/schemas/index.ts` (or `<entity>-schema.ts` for larger features)

```typescript
// features/fleet/schemas/index.ts
export const vehicleCreateSchema = z.object({ ... })
export const vehicleUpdateSchema = vehicleCreateSchema.partial()
export const vehicleSchema = vehicleCreateSchema.extend({ id: z.number() })

// types always inferred from Zod — never a separate interface for form data
export type Vehicle = z.infer<typeof vehicleSchema>
export type VehicleFormData = z.infer<typeof vehicleCreateSchema>
```

```typescript
// usage in component
const form = useZodForm(vehicleCreateSchema, { name: "" })
```

Domain types not derived from Zod go in `features/<feature>/types/index.ts`.

---

## Components

**Name:** `PascalCase`, folder with same name + barrel export  
**Exception:** `ui/` components use kebab-case without folder (shadcn pattern — do not move)

```
// Shared
components/DataTable/
  ├── DataTable.tsx
  └── index.ts

// Feature-scoped
features/fleet/components/VehicleStatusBadge/
  ├── VehicleStatusBadge.tsx
  └── index.ts
```

- Props: named type `<ComponentName>Props` in same file
- Composition: `asChild` via Radix Slot
- className: always via `cn()` from `@lib/utils`

---

## Tests

All test files live in `src/tests/`, mirroring the source tree structure.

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

| Rule | Detail |
|------|--------|
| Location | `src/tests/<mirrors-src-path>/` |
| File naming | `<name>.test.ts` — unit/integration |
| File naming | `<name>.spec.ts` — behavior/contract specs |
| Imports | always via aliases (`@lib/utils`, `@features/shared`) — never relative |
| Runner | Vitest (`pnpm test`) |

No test files alongside source files — keep `src/` clean.

---

## Barrel Exports

Features expose only via `index.ts`. Never import internals directly.

```typescript
// ❌
import { VehicleCard } from "@features/fleet/components/VehicleCard"

// ✅
import { VehicleCard } from "@features/fleet"
```

---

## Environment Variables

Validated in `src/config/config.ts` with Zod. Import via `@config` barrel — never `import.meta.env` directly.

```typescript
import { API_URL, OPENAI_API_KEY, type Env } from "@config"
```

| Constant | Env var | Usage |
|----------|---------|-------|
| `API_URL` | `VITE_API_URL` | API base URL (default: `/api`) |
| `OPENAI_API_KEY` | `VITE_OPENAI_API_KEY` | OpenAI key (Vercel AI SDK) |

To add a variable: extend the Zod schema in `config.ts`, augment `ImportMetaEnv` in `vite-env.d.ts`, export a `UPPER_SNAKE_CASE` constant, document it in `.env.example`.

---

## Naming Reference

| Context | Pattern | Example |
|---------|---------|---------|
| Components / Pages | PascalCase | `FleetListPage`, `DataTable` |
| Hooks | camelCase + `use` prefix | `useGetVehicles`, `useZodForm` |
| Functions / arrow fns | camelCase, verb+noun | `createVehicle`, `formatDate` |
| Variables | camelCase | `pageCount`, `isLoading` |
| Constants | UPPER_SNAKE_CASE | `PAGE_SIZE`, `API_URL` |
| Schema files | kebab-case + `-schema.ts` | `vehicle-schema.ts` |
| Request files | `<entity>.requests.ts` | `vehicles.requests.ts` |
| Query-keys files | `query-keys.ts` | — |
| Route files | kebab-case | `add.tsx`, `index.tsx` |
| Types / Interfaces | PascalCase | `VehicleFormData`, `GetVehiclesParams` |
| Enums | PascalCase | `VehicleStatus` |
| Alias imports | always alias, never `../..` | `@features/fleet` |
