# boilerplate-vite

Vite 8 · React 19 · TanStack Router · TypeScript 6 · Tailwind CSS 4 · shadcn/ui · Zod · TanStack Query 5 · Zustand · React Hook Form · ky · Vercel AI SDK

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check + bundle
pnpm lint       # biome + eslint
```

---

## Project structure

```
src/
├── features/
│   ├── shared/          # Cross-cutting utilities (used by ≥2 features)
│   │   ├── hooks/       # e.g. useLocalStorage.ts, useZodForm.ts
│   │   ├── schemas/     # Global Zod schemas (e.g. paginationSchema)
│   │   ├── store/       # Global Zustand stores (e.g. useAppStore)
│   │   ├── types/       # Global TypeScript interfaces (e.g. ApiResponse<T>)
│   │   └── index.ts     # Barrel — import shared things from "@/features/shared"
│   └── [feature]/       # One directory per domain/feature
│       ├── components/  # Feature-local UI components
│       ├── hooks/       # Feature-local hooks
│       ├── pages/       # Page components rendered by routes
│       ├── schemas/     # Feature-local Zod schemas
│       ├── types/       # Feature-local TypeScript types
│       └── index.ts     # Barrel — public API of this feature
│
├── components/ui/       # shadcn/ui auto-generated — DO NOT MOVE
├── lib/
│   ├── utils.ts         # shadcn cn() helper — DO NOT MOVE
│   ├── query-client.ts  # TanStack Query client instance
│   ├── http.ts          # ky instance (base URL, timeout, retry)
│   └── ai.ts            # Vercel AI SDK OpenAI client
├── hooks/               # shadcn hooks placeholder — DO NOT MOVE
├── services/            # API request functions and hooks
│   └── index.ts         # Barrel — e.g. getUsers, useUsers
├── styles/              # Global CSS
│   ├── variables.css    # CSS custom properties (light/dark tokens)
│   ├── base.css         # Reset, typography, layout
│   └── index.css        # Entry: Tailwind + imports
│
└── routes/              # TanStack Router file-based routing — DO NOT MOVE
    ├── __root.tsx        # Root layout
    └── index.tsx         # Thin wrapper: createFileRoute + import from features
```

### Hard constraints

| Path | Reason |
|------|--------|
| `src/routes/` | TanStack Router plugin watches this directory and auto-generates `routeTree.gen.ts`. Route files must export `Route = createFileRoute(...)`. |
| `src/components/ui/` | shadcn CLI writes here; `components.json` hardcodes the alias `@/components/ui`. |
| `src/lib/utils.ts` | shadcn components import `cn` from `@/lib/utils`. |
| `src/hooks/` | shadcn CLI writes hooks here. |

### Path aliases

| Alias | Resolves to |
|-------|-------------|
| `@/*` | `src/*` |
| `@styles/*` | `src/styles/*` |
| `@services/*` | `src/services/*` |

---

## Conventions

### Adding a new feature

1. Create `src/features/[name]/` with sub-folders for what you need (`components/`, `hooks/`, `pages/`, `types/`, `schemas/`).
2. Add a barrel `src/features/[name]/index.ts` that exports only the public surface.
3. Create a TanStack Router file under `src/routes/` that imports the page component:

```tsx
// src/routes/dashboard.tsx
import { createFileRoute } from "@tanstack/react-router";
import { DashboardPage } from "@/features/dashboard";

export const Route = createFileRoute("/dashboard")({
	component: DashboardPage,
});
```

4. The page component lives at `src/features/dashboard/pages/DashboardPage.tsx`.

### Import rules

- Routes import **only** from `@/features/[name]` (never from deep paths inside a feature).
- Features import shared utilities from `@/features/shared`.
- Features **never** import from each other's internals — always through the barrel.
- shadcn components are imported from `@/components/ui/[component]`.

### Zod schemas

- Define schemas next to the data they validate.
- Feature-local: `src/features/[name]/schemas/index.ts`
- Cross-feature/global: `src/features/shared/schemas/index.ts`

```ts
import { z } from "zod";

export const userSchema = z.object({
	id: z.string().uuid(),
	name: z.string().min(1),
	email: z.string().email(),
});

export type User = z.infer<typeof userSchema>;
```

### shadcn components

Add components via the shadcn CLI:

```bash
pnpm dlx shadcn@latest add button
```

They land in `src/components/ui/` automatically.

---

## Services

`src/services/` holds API request functions and query hooks — one file per resource.

```ts
// src/services/users.ts
import { http } from "@lib/http";

export const getUsers = () => http.get("users").json();

export function useUsers() {
  return useQuery({ queryKey: ["users"], queryFn: getUsers });
}
```

`src/lib/` holds singletons and config shared across the app:

- `lib/http.ts` — ky instance. Set `VITE_API_URL` to override the `/api` prefix.
- `lib/ai.ts` — Vercel AI SDK OpenAI client. Set `VITE_OPENAI_API_KEY`.
- `lib/query-client.ts` — TanStack Query client.

---

## Data fetching — TanStack Query 5

`QueryClientProvider` wraps the app in `src/main.tsx`. The client instance lives at `src/lib/query-client.ts`.

```ts
import { useQuery } from "@tanstack/react-query";
import { http } from "@/services/http";

function useUsers() {
  return useQuery({
    queryKey: ["users"],
    queryFn: () => http.get("users").json(),
  });
}
```

---

## State management — Zustand

Global stores go in `src/features/shared/store/`. The `useAppStore` example is the reference pattern.

```ts
import { useAppStore } from "@/features/shared";

const theme = useAppStore((s) => s.theme);
```

Feature-local stores can live in `src/features/[name]/store/`.

---

## Forms — React Hook Form + Zod

Use the `useZodForm` helper from `@/features/shared`:

```ts
import { useZodForm } from "@/features/shared";
import { z } from "zod";

const schema = z.object({ email: z.string().email() });

function LoginForm() {
  const { register, handleSubmit, formState: { errors } } = useZodForm(schema);
  // ...
}
```

---

## Tech notes

- **React Compiler** is enabled via `babel-plugin-react-compiler`. It auto-memoises — avoid manual `useMemo`/`useCallback` unless profiling shows a need.
- **TanStack Router** uses `autoCodeSplitting: true` — each route is lazy-loaded automatically.
- **Tailwind CSS 4** — no config file; customise via CSS variables in `src/styles/variables.css`.
- **Biome** handles formatting + fast linting; ESLint adds React-specific rules on top.
