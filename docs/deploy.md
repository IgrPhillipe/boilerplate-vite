# Deploy

`pnpm build` writes a static site to `dist/`, which any static host can serve. There is no server of its own.

- **SPA fallback:** routes exist only in the browser, so the host must answer any path that isn't a file with `index.html` (and status 200). Without it, reloading a route such as `/users` is a 404.
- **Build-time variables:** the `VITE_*` values are written into the bundle when it is built. Set them in the build environment; changing one means building again. They are public, so never put a secret in one.
- **Reaching the API:** the dev server's proxy doesn't exist in production. Either
  - keep `VITE_API_URL=/api` and have the host rewrite `/api/...` to the API (stripping `/api` unless the API has that prefix), before the SPA fallback, which keeps the calls same-origin; or
  - set `VITE_API_URL` to the API's absolute URL and allow the app's origin in the API's CORS settings.
- **Mocks:** a production build never mocks, whatever `VITE_ENABLE_MOCKS` says.

`pnpm preview` serves `dist/` locally, with the fallback and the same `/api` proxy as `pnpm dev`.
