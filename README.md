# Boilerplate Vite

Starter template for React single-page apps. It ships an opinionated stack with routing, a typed API layer, mocks, tests, linting and AI-agent configuration already wired up, so a new project starts from working conventions instead of an empty folder.

## Features

- File-based routing with TanStack Router, automatic route code splitting, preload on intent and accessible error and not-found screens
- Light and dark colors that follow the operating system
- Per-entity API layer (`users`) with a ky HTTP client, TanStack Query hooks, query keys and Zod schemas
- MSW mock handlers and factories per service, on in development with `VITE_ENABLE_MOCKS=on`
- One retry layer (ky, GETs only) and every API answer checked against its Zod schema
- Environment variables validated with Zod at startup (`src/config/config.ts`)
- Shared hooks (`useZodForm`, `useLocalStorage`) and formatters, parsers and regexes for Brazilian formats (BRL, CPF/CNPJ, phone, ZIP code)

## Tech Stack

- **Frontend:** React 19, TypeScript 6, Vite 8 with the React Compiler, TanStack Router, TanStack Query 5, Zustand (installed, no store yet), React Hook Form, Zod, ky
- **UI:** Tailwind CSS 4, shadcn/ui components on Base UI primitives (Lucide icons, installed by the shadcn CLI when a component needs them)
- **Testing:** Vitest, Playwright, MSW
- **Tooling:** Biome, ESLint, Husky, EditorConfig, pnpm, GitHub Actions CI, Dependabot
- **AI tooling:** agent skills in `.agents/skills/` (linked into `.claude/skills/` for Claude Code), pinned in `skills-lock.json`. Some skills include Python helper scripts, which is why GitHub lists Python as a language.

## Getting Started

### Prerequisites

- Node.js 26 (see `.nvmrc`)
- pnpm 12 (pinned in `package.json`; Node 26 no longer ships corepack, so `npm install --global corepack@latest && corepack enable` picks it up)

### Installation

Create a new repository from this template with **Use this template** on GitHub, or with the GitHub CLI:

```bash
gh repo create <your-app> --template IgrPhillipe/boilerplate-vite --private --clone
cd <your-app>
pnpm install
cp .env.example .env
```

Then rename the package in `package.json` and replace the `users` service and the `home` feature with your own. To work on the template itself:

```bash
git clone git@github.com:IgrPhillipe/boilerplate-vite.git
cd boilerplate-vite
pnpm install
cp .env.example .env
```

The variables, all optional (`.env.example`):

- `VITE_API_URL`: the API base URL (defaults to `/api`).
- `VITE_ENABLE_MOCKS`: `on` answers the API with the MSW mocks in `pnpm dev`; `off` or unset calls the real API.
- `API_PROXY_TARGET`: where the dev server sends `/api/...` with mocks off (defaults to `http://localhost:3001`, where `boilerplate-nest` listens). The `/api` is stripped, so add it to the target if your API has that prefix.

### Running

```bash
pnpm dev
```

The app runs at `http://localhost:5173`. Other scripts:

- `pnpm build`: type-check and build for production
- `pnpm test`: run the rule specs once (`pnpm test:watch` for watch mode, `pnpm test:coverage` to also check the coverage thresholds)
- `pnpm test:e2e`: run the Playwright journeys (run `pnpm exec playwright install chromium` once first)
- `pnpm lint`: run Biome and ESLint
- `pnpm check`: check the shared standard, lint, type-check and test without changing files (runs on `git push` through Husky)
- `pnpm validate`: format, fix lint issues and type-check

## Project Structure

```text
src/
  routes/          TanStack Router file-based routes
  features/        Domain modules (pages, components, hooks, schemas, store)
  services/        API layer per entity, with query hooks and MSW mocks
  providers/       Global React providers composed in main.tsx
  mocks/           MSW worker for development and the failures journeys force
  lib/             Singletons: http client, query client, utils, dayjs
  config/          Zod-validated environment variables
  components/      Shared components, such as the error and not-found screens
  components/ui/   shadcn/ui components (Base UI, style base-nova)
  styles/          Global CSS: Tailwind 4 and the theme variables
  tests/           Playwright journeys (e2e/), their harness and shared fixtures; rule specs sit next to their source
docs/              Architecture, coding conventions and the test standard
.agents/skills/    AI-agent skills (linked from .claude/skills/)
```

See [docs/architecture.md](docs/architecture.md) for layers and data flow, [docs/conventions.md](docs/conventions.md) for naming and file patterns, and [docs/testing.md](docs/testing.md) for the test standard and [docs/testing-stack.md](docs/testing-stack.md) for how this repository meets it.

## Deploy

`pnpm build` writes a static site to `dist/`, which any static host can serve. There is no server of its own.

- **SPA fallback:** routes exist only in the browser, so the host must answer any path that isn't a file with `index.html` (and status 200). Without it, reloading `/users` is a 404.
- **Build-time variables:** the `VITE_*` values are written into the bundle when it is built. Set them in the build environment; changing one means building again. They are public, so never put a secret in one.
- **Reaching the API:** the dev server's proxy doesn't exist in production. Either
  - keep `VITE_API_URL=/api` and have the host rewrite `/api/...` to the API (stripping `/api` unless the API has that prefix), before the SPA fallback, which keeps the calls same-origin; or
  - set `VITE_API_URL` to the API's absolute URL and allow the app's origin in the API's CORS settings.
- **Mocks:** a production build never mocks, whatever `VITE_ENABLE_MOCKS` says.

`pnpm preview` serves `dist/` locally, with the fallback and the same `/api` proxy as `pnpm dev`.

## Maintaining this template

This template is one of three boilerplates (`boilerplate-nest`, `boilerplate-next` and `boilerplate-vite`) that share one standard. The shared files live in `standards/` and are listed, with their hashes, in `standards/manifest.json`. `pnpm standards` checks that none of them drifted, and `pnpm check` runs it first. A change to a shared file goes to the three boilerplates together, with a migration in `standards/migrations/` (see [standards/README.md](standards/README.md) and [docs/standards.md](docs/standards.md)).

## License

MIT. See [LICENSE](LICENSE).
