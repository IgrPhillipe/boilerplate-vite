# Conventions

Patterns to ensure consistency across contributors.

Stack: React 19 + Vite + TanStack Router + TanStack Query + Zustand + Zod + react-hook-form + ky + Tailwind CSS 4 + shadcn/ui

---

## Folder Structure

```
src/
├── components/
│   ├── ui/                 # shadcn/ui on Base UI (style base-nova) — kebab-case, no own folder
│   └── <ComponentName>/    # shared components — PascalCase folder + barrel
├── config/                 # validated env vars (config.ts)
├── features/
│   ├── shared/             # cross-feature code (components, hooks, schemas, store, types, utils)
│   └── <feature>/          # mandatory scaffold (see Feature Scaffold below)
├── lib/                    # http.ts, apiResponse.ts, queryClient.ts, startApp.ts, utils.ts, dayjs.ts
├── mocks/                  # MSW worker (browser.ts), handler list, mock URLs, failures for journeys
├── providers/              # global React providers composed into <Providers>
├── routes/                 # TanStack Router file-based routing (kebab-case)
├── routerOptions.ts        # router options shared with the test harness
├── services/               # API requests + hooks, organized per entity
├── styles/                 # index.css + CSS variables
└── tests/                  # e2e/ (journeys), harness/ and fixtures/ — see docs/testing.md
```

Project docs live in `docs/` at the repository root.

---

## Naming

| Context            | Pattern                            | Example                                  |
| ------------------ | ---------------------------------- | ---------------------------------------- |
| Components / Pages | PascalCase                         | `FleetListPage`, `DataTable`             |
| Hooks              | `use<Action><Entity>`              | `useGetUsers`, `useZodForm`              |
| API requests       | camelCase verb+noun                | `getUsers`, `createUser`                 |
| Variables          | camelCase                          | `pageCount`, `isLoading`                 |
| Constants          | UPPER_SNAKE_CASE                   | `PAGE_SIZE`, `API_URL`                   |
| Schema files       | `<entity>.schema.ts`               | `user.schema.ts`                         |
| Service files      | role names (`docs/standards.md`)   | `requests.ts`, `query-keys.ts`           |
| UI components      | kebab-case (shadcn)                | `button.tsx`                             |
| Route files        | kebab-case, with TanStack's tokens | `index.tsx`, `__root.tsx`, `$userId.tsx` |

### Files and folders

The names in every stack are in `docs/standards.md`, "Naming". Here a file is named after what it exports, in its case; route files and route folders are kebab-case, since they become URLs; generated code keeps the generator's names. Biome's `useFilenamingConvention` checks the case of each file, with one override per folder in `biome.json` on top of the shared kebab-case default. It doesn't check folders or whether a name matches its export: review does.

| Folder                                                                                                | Convention                                                                                                                                                                            | Example                                                                        | Biome                   |
| ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ----------------------- |
| root, `standards/`                                                                                    | kebab-case                                                                                                                                                                            | `vite.config.ts`, `playwright.config.ts`, `vitest.config.ts`                   | kebab-case (shared)     |
| `src/routes/`                                                                                         | TanStack Router's file routes: each `.` segment kebab-case, with `__root`, `index`, `route`, `lazy`, a `_layout` prefix, a `posts_` suffix, `$param` (camelCase), `$` and `{-$param}` | `__root.tsx`, `index.tsx`, `posts.$postId.tsx`, `_auth/route.tsx`              | a `match` regex         |
| `src/routes/**/-<folder>/`                                                                            | files TanStack ignores (`-components/`), named after their export                                                                                                                     | `-components/PostCard.tsx`                                                     | camelCase or PascalCase |
| `src/components/ui/`                                                                                  | as `shadcn add` writes them                                                                                                                                                           | `button.tsx`                                                                   | kebab-case              |
| `src/features/`, `src/providers/`, `src/components/<Name>/`                                           | folder per unit, the file named after its export; utils one function per file                                                                                                         | `HomePage/HomePage.tsx`, `useZodForm/useZodForm.ts`, `parseCents.ts`           | camelCase or PascalCase |
| `src/services/<entity>/`                                                                              | role files, hooks named after their export, `schemas/<entity>.schema.ts`                                                                                                              | `requests.ts`, `useGetUsers/useGetUsers.ts`, `user.schema.ts`                  | camelCase or PascalCase |
| `src/services/<entity>/query-keys.ts`                                                                 | a role name in kebab-case                                                                                                                                                             | `query-keys.ts`                                                                | kebab-case              |
| `src/lib/`, `src/config/`, `src/mocks/`, files in `src/`                                              | named after the export, or a role name                                                                                                                                                | `queryClient.ts`, `http.ts`, `browser.ts`, `main.tsx`                          | camelCase or PascalCase |
| `src/tests/`                                                                                          | role names and fixtures; journeys `e2e/<area>.e2e.ts`; specs `<file>.spec.ts` next to the source                                                                                      | `fixtures/realDelay.ts`, `e2e/routes.e2e.ts`, `requests.spec.ts`               | camelCase or PascalCase |
| `src/tests/**/global-setup.ts`, `src/tests/setup-*.ts`, `src/tests/e2e/*.e2e.ts`, `src/vite-env.d.ts` | the test runners' setup files, the journeys, and Vite's type file                                                                                                                     | `setup-clock.ts`, `sign-in.e2e.ts`, `vite-env.d.ts`                            | kebab-case              |
| `src/features/shared/hooks/use-*.ts`                                                                  | hooks `shadcn add` writes there (`components.json`)                                                                                                                                   | `use-mobile.ts`                                                                | kebab-case              |
| `src/routeTree.gen.ts`                                                                                | written by the router plugin                                                                                                                                                          | `routeTree.gen.ts`                                                             | none (Biome skips it)   |
| folders                                                                                               | kebab-case; a unit's folder is named like the unit                                                                                                                                    | `features/home/`, `services/users/hooks/queries/`, `HomePage/`, `useGetUsers/` | not checked             |

---

## Folder Pattern

All components, pages, hooks and providers use the folder-per-unit pattern. The only exception is the shadcn/ui files in `components/ui/`:

```
UnitName/
  UnitName.tsx   ← implementation
  index.ts       ← re-exports the named export
```

| Location                         | Example                                                           |
| -------------------------------- | ----------------------------------------------------------------- |
| `features/<name>/components/`    | `Hero/Hero.tsx` + `Hero/index.ts`                                 |
| `features/<name>/pages/`         | `HomePage/HomePage.tsx` + `HomePage/index.ts`                     |
| `features/<name>/hooks/`         | `useCounter/useCounter.ts` + `useCounter/index.ts`                |
| `features/shared/hooks/`         | `useLocalStorage/useLocalStorage.ts` + `useLocalStorage/index.ts` |
| `services/<name>/hooks/queries/` | `useGetUser/useGetUser.ts` + `useGetUser/index.ts`                |
| `providers/`                     | `QueryProvider/QueryProvider.tsx` + `QueryProvider/index.ts`      |

---

## Feature Scaffold

Every feature **must** contain all 6 folders. Create empty `index.ts` if unused:

```
features/<feature>/
├── pages/
│   ├── <PageName>/
│   │   ├── <PageName>.tsx
│   │   └── index.ts
│   └── index.ts            ← re-exports all pages
├── components/
│   └── <ComponentName>/
│       ├── <ComponentName>.tsx
│       └── index.ts
├── hooks/                  ← local UI/logic hooks only (no API calls)
│   └── <HookName>/
│       ├── <HookName>.ts
│       └── index.ts
├── schemas/
│   └── index.ts
├── types/
│   └── index.ts
├── store/
│   └── index.ts
└── index.ts                ← barrel — only public interface
```

Barrel in `features/<name>/index.ts`:

```typescript
export * from "./components";
export * from "./hooks";
export * from "./pages";
export * from "./schemas";
export * from "./store";
export * from "./types";
```

---

## Imports

The one alias is `@/*`, which is `src/*` (`docs/standards.md`, "Imports"): `@/lib/http`, `@/features/home`, `@/config`, `@/services/users/requests`. A file imports a sibling or a barrel with `./`; `../` is an error, and so is a per-folder alias such as `@lib` or `@features`.

---

## Rules

- Import through `@/*`; `./` only for a sibling file or a barrel; never `../`
- Never import internals of a feature: `@/features/home` ✅, `@/features/home/components/Hero` ❌
- `services/<entity>/requests.ts` must be pure functions (no React hooks)
- Forms: always `useZodForm` — never bare `useForm`
- Types inferred from Zod schemas: `z.infer<typeof schema>`
- Arrow functions only — no `function` declarations (exceptions: shadcn/ui primitives in `src/components/ui/` and `src/lib/utils.ts`)
- Tests follow `docs/testing.md`: rule specs as `<file>.spec.ts` next to the source, journeys in `src/tests/e2e/<area>.e2e.ts`
- Global React providers go in `src/providers/`, each following the folder-per-unit pattern
- Prefer one object parameter once a function takes two or more arguments, except a signature a framework or well-known API fixes (`useLocalStorage(key, initialValue)`, query callbacks) and a value followed by an options object (`toBRL(value, options)`); see `docs/standards.md`, "Functions"

---

## Hooks

### Feature hooks (`features/<feature>/hooks/`)

UI/logic only — no API calls.

### Shared hooks (`features/shared/hooks/`)

Folder-per-unit, same as all other hooks. Re-exported via `@/features/shared`.

### API hooks (`services/<entity>/hooks/`)

| Operation   | Folder       | Pattern             | Example         |
| ----------- | ------------ | ------------------- | --------------- |
| Fetch list  | `queries/`   | `useGet<Entities>`  | `useGetUsers`   |
| Fetch by id | `queries/`   | `useGet<Entity>`    | `useGetUser`    |
| Create      | `mutations/` | `useCreate<Entity>` | `useCreateUser` |
| Update      | `mutations/` | `useUpdate<Entity>` | `useUpdateUser` |
| Delete      | `mutations/` | `useDelete<Entity>` | `useDeleteUser` |

---

## Services Hooks Structure

```
src/services/<name>/hooks/
  queries/
    <useHookName>/
      <useHookName>.ts
      index.ts
    index.ts
  mutations/
    <useHookName>/
      <useHookName>.ts
      index.ts
    index.ts
  index.ts
```

---

## State

| Type                  | Tool                                       | Location                    |
| --------------------- | ------------------------------------------ | --------------------------- |
| Server (cache)        | TanStack Query hooks                       | `services/<entity>/hooks/`  |
| Global client         | Zustand (no store ships)                   | `features/shared/store/`    |
| Feature-scoped global | Zustand slice                              | `features/<feature>/store/` |
| Local simple          | `useState`                                 | inline in component         |
| Local persisted       | `useLocalStorage` from `@/features/shared` | inline or dedicated hook    |

---

## HTTP Client

`http` instance exported from `@/lib/http` (ky). Never import ky directly outside `lib/`.

- **One retry layer:** ky sends a GET twice more on a network error and on 408, 429, 500, 502, 503 and 504, after `Retry-After` (at most 5 s) or its own backoff. Nothing else is retried, and React Query retries neither queries nor mutations: don't set `retry` on a hook or on a call.
- **Every answer with a body is parsed:** a request function returns `parseResponse(http.get(path), { endpoint, schema })` from `@/lib/apiResponse`, never `.json<Type>()`. An answer outside the schema, or one that isn't JSON, rejects with `ApiResponseError`: it carries `endpoint` and nothing of the answer. A screen tells it apart from ky's `HTTPError` with `instanceof`.

---

## Tests

The standard is [docs/testing.md](testing.md): what gets a test, file names, titles, shape, determinism and coverage. In short:

| Kind    | Runner     | File                                 |
| ------- | ---------- | ------------------------------------ |
| Rule    | Vitest     | `<file>.spec.ts` next to the source  |
| Journey | Playwright | `src/tests/e2e/<area>.e2e.ts` (flat) |
| Fixture | —          | `src/tests/fixtures/`                |

Rule tests are only for the sensitive list (auth and permissions, persistence, money, data sync, dates and time zones, input validation, platform traps). Titles use `test(...)` and read `<result> when <condition>`; ESLint enforces it. A spec imports the file it tests, and its sibling files, with `./`; everything else goes through `@/*`.

---

## Environment Variables

Validated in `src/config/config.ts` with Zod. Import via `@/config` — never `import.meta.env` directly. The one exception is Vite's built-in `import.meta.env.DEV` in `main.tsx`, written out there so a build drops the mock code. `vite.config.ts` reads `API_PROXY_TARGET` for itself.

```typescript
import { AppConfig, type Env } from "@/config";
```

| Constant                 | Env var             | Usage                                                                 |
| ------------------------ | ------------------- | --------------------------------------------------------------------- |
| `AppConfig.API_URL`      | `VITE_API_URL`      | API base URL (default: `/api`)                                        |
| `AppConfig.ENABLE_MOCKS` | `VITE_ENABLE_MOCKS` | `on` answers the API with MSW in `pnpm dev`; `off` or unset           |
| —                        | `API_PROXY_TARGET`  | Where the dev server sends `/api/` (default: `http://localhost:3001`) |

Never put secrets in `VITE_*` variables: they are inlined into the browser bundle.

---

## Framework-specific (Vite)

- **Routing:** TanStack Router in `src/routes/`; `routeTree.gen.ts` is auto-generated — never edit manually
- **Entry:** `main.tsx` imports `<Providers>` and mounts `<RouterProvider>`
- **Env vars:** `VITE_*` prefix; augment `ImportMetaEnv` in `src/vite-env.d.ts` when adding new vars
- **Lint exceptions:** `src/components/ui/**` and `src/lib/utils.ts` may use `function` declarations and export non-components: ESLint turns off `func-style` and `react-refresh/only-export-components` there, and Biome skips `useArrowFunction` and the `prefer-const-arrow` plugin
