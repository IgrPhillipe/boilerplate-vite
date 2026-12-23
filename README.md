# Boilerplate Vite

React single-page app template with file-based routing, a typed API layer and mocks.

## Features

- File-based routing with code splitting and error screens
- API layer per entity with Zod-checked responses
- MSW mocks for development and tests
- Zod validation for environment variables
- Light and dark colors from the operating system
- Formatters and parsers for Brazilian formats

## Stack

- **Frontend:** React 19, TypeScript 6, Vite 8, TanStack Router, TanStack Query 5, Tailwind CSS 4, shadcn/ui, Zod
- **Testing:** Vitest, Playwright, MSW
- **Tooling:** Biome, ESLint, GitHub Actions

## Setup

Requires Node.js 26, pnpm 12 and GitHub CLI.

```bash
gh repo create my-app --template IgrPhillipe/boilerplate-vite --private --clone
cd my-app
pnpm install
cp .env.example .env
pnpm dev
```

App: `http://localhost:5173`. Variables: [.env.example](.env.example).

`VITE_ENABLE_MOCKS=on` replaces the API with mocks in `pnpm dev`.

## Scripts

| Command         | Description                                                                                  |
| --------------- | -------------------------------------------------------------------------------------------- |
| `pnpm test`     | Unit tests                                                                                   |
| `pnpm test:e2e` | End-to-end tests, requires `pnpm exec playwright install chromium` and no running `pnpm dev` |
| `pnpm check`    | Lint, types and tests, read-only                                                             |
| `pnpm validate` | Format, lint fixes and types                                                                 |
| `pnpm preview`  | Production build served locally, requires `pnpm build`                                       |

## Docs

- [Architecture](docs/architecture.md)
- [Conventions](docs/conventions.md)
- [Testing](docs/testing.md)
- [Deploy](docs/deploy.md)
- [Shared standard](standards/README.md)

## License

[MIT](LICENSE)
