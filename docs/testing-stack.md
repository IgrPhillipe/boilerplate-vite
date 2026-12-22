# Testing in this stack

[`testing.md`](testing.md) says what holds for every boilerplate. This file says how `boilerplate-vite` meets it: a React single-page app built with Vite, tested by journeys in Playwright and by rule specs in Vitest. Both runners use the same fake `NOW`, the same `TIME_ZONE` and the same MSW mocks, and a test never reaches a real network.

## 1. Kinds and runners

| Kind        | Runner     | File                                | Runs                                         |
| ----------- | ---------- | ----------------------------------- | -------------------------------------------- |
| **Journey** | Playwright | `src/tests/e2e/<area>.e2e.ts`       | `pnpm test:e2e`, against `pnpm dev` with MSW |
| **Rule**    | Vitest     | `<file>.spec.ts` next to the source | `pnpm test`, in `jsdom`                      |

There is no contract kind (the API lives in its own repository), and no content kind (the app ships no data of its own). Components, pages and hooks have no specs. A sensitive rule that sits in a hook or a component moves into a pure function first. What the app has no screen for yet, such as a route that throws or a form, is a journey through the harness (section 4).

## 2. Sensitive modules

The list is `SENSITIVE_MODULES` in `vitest.config.ts`. Each path keeps 90% line and branch coverage, checked file by file (`perFile: true`).

| Path                                                                                       | Why                                                            |
| ------------------------------------------------------------------------------------------ | -------------------------------------------------------------- |
| `src/config/config.ts`                                                                     | Input validation: environment variables                        |
| `src/lib/apiResponse.ts`                                                                   | Data sync: an answer outside the schema                        |
| `src/lib/http.ts`                                                                          | Data sync: the retry policy of every request                   |
| `src/lib/startApp.ts`                                                                      | Platform trap: no call leaves before the mock worker           |
| `src/mocks/apiUrl.ts`                                                                      | Platform trap: mock URLs under a relative or absolute API URL  |
| `src/mocks/refuseUnhandledApiCall.ts`                                                      | Platform trap: with mocks on, no call reaches a real API       |
| `src/services/users/requests.ts`                                                           | Data sync: the requests to the API                             |
| `src/features/shared/utils/storage/storedValue.ts`                                         | Persistence: what the browser keeps                            |
| `src/features/shared/utils/parser/*.ts`                                                    | Money: cents and amounts from text                             |
| `src/features/shared/utils/formatters/{centsToNumber,toBRL}.ts`                            | Money: cents shown as BRL                                      |
| `src/features/shared/utils/formatters/{formatInTimeZone,toDate,toDateTime,toTime}.ts`      | Dates and time zones: a UTC time shown in the display zone     |
| `src/features/shared/utils/regex/{brlRegexp,cnjRegexp,cpfRegexp,cnpjRegexp,dateRegexp}.ts` | Input validation: amounts, process and document numbers, dates |
| `src/features/shared/schemas/primitives.ts`                                                | Input validation: the form schemas                             |

An app adds the rules of its own domain to this table and to `SENSITIVE_MODULES` in the same PR.

## 3. How each rule is met

| Rule       | Mechanism                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clock      | Vitest: `src/tests/setup-clock.ts` runs `vi.useFakeTimers({ toFake: ["Date"], now: NOW, shouldAdvanceTime: true })` before each spec file and again in `beforeEach`. Only `Date` is faked, so timers stay real and the date ticks on. Playwright: the `app` fixture calls `page.clock.setSystemTime(NOW)` before the first load, and the page clock keeps ticking.                                                                                                                                                              |
| Time zone  | `TIME_ZONE` from `src/tests/fixtures/clock.ts`. Vitest: `env: { TZ }` in `vitest.config.ts`. Playwright: `process.env.TZ` for the runner and `timezoneId` for the browser, in `playwright.config.ts`; `webServer.env` also sets `TZ` and pins `VITE_API_URL` (`src/tests/fixtures/api.ts`) and `VITE_ENABLE_MOCKS=on`, so a developer's `.env` can't point journeys at a real API. `reuseExistingServer` is off, since a running `pnpm dev` has its own `.env`: stop yours first. The locale of journeys is `LOCALE` (`pt-BR`). |
| Network    | Journeys: Chromium starts with `--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost`, so every host but those in `ALLOWED_HOSTS` fails to resolve, and the app fixture fails the test on the console error. `page.route` is not used: MSW's service worker sends its own requests, and `page.route` doesn't see them. Rules: MSW's `setupServer` with `onUnhandledFrame: "error"`.                                                                                                                                         |
| Storage    | Playwright opens a new browser context per test, so `localStorage` starts empty. Vitest runs each file in its own `jsdom`; a spec that writes to `localStorage` clears it in `afterEach`. The mock API keeps no state: its handlers answer from factories.                                                                                                                                                                                                                                                                      |
| API errors | `app.failWith({ method, path, status, message })` in a journey. It stores the failure in `localStorage` before the page loads, and the dev-only worker in `src/mocks/browser.ts` answers that call with it. ky still retries a GET forced to fail with 408, 429, 500, 502, 503 or 504, so the error shows after about 1 s. The failed response doesn't fail the test, and the journey checks what the user sees. The mock data stays as it is.                                                                                  |
| Session    | — The boilerplate has no sign-in. An app that adds one builds the session through MSW: a login handler in `src/services/<auth>/mocks/handlers.ts` returns a made-up token and user, and `app` gets a `signIn(role)` that uses the screen against it.                                                                                                                                                                                                                                                                            |
| Retries    | Zero: `retries: 0` in `playwright.config.ts` and `retry: 0` in `vitest.config.ts`.                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Parallel   | `fullyParallel: true` in Playwright; Vitest runs files in parallel, each in its own environment. No test shares state, because every state lives in the browser context, the `jsdom` of the file or the stateless mock API.                                                                                                                                                                                                                                                                                                     |
| Coverage   | `thresholds` in `vitest.config.ts`: 90% lines and branches, per file, for each path in section 2. `pnpm test:coverage` fails below them.                                                                                                                                                                                                                                                                                                                                                                                        |

## 4. The test app

`src/tests/e2e/app.ts` exports `test` and `expect`. Every journey imports them from `@/tests/e2e/app`, never from `@playwright/test`. The fixture `app` runs for every test (`auto: true`).

- **Clock:** `page.clock.setSystemTime(NOW)` before the page loads.
- **Console errors:** any `console.error` or uncaught page error fails the test when it ends. Two kinds of error are let through, by status and URL: the responses in `EXPECTED_RESPONSES` (empty today) and the responses of a forced failure. Any other error a journey provokes is declared with `app.expectError`.
- **`app.expectError(pattern)`:** lets through the console errors whose text matches, and fails the test if none does, so it also checks that the error is logged. Call it before the error happens.
- **`app.failWith(failure)`:** makes the mock API answer a call with an error from the next page load on. `failure` is `{ method, path, status, message }`, where `path` is the one the handlers write (`users/:id`). Call it before `page.goto`.
- **`src/mocks/failures.ts`:** the type, the storage key, `validMockFailures` (drops malformed entries) and `failureUrl` (the regex of a failure's URL under the API URL it is given, with the path escaped), shared by the fixture and the worker. It imports nothing, so Playwright can load it.
- **`src/mocks/browser.ts`:** reads the stored failures and puts their handlers before the normal ones. A call under `API_URL` with no handler is logged as a console error, which fails the journey, and answered 501 (`src/mocks/refuseUnhandledApiCall.ts`). Vite's modules and fonts go on to the dev server. A malformed stored failure is skipped, so the worker still starts. Only the dev server runs the worker, and only with `VITE_ENABLE_MOCKS=on`.
- **`src/tests/harness/`:** a page for journeys only, at `/src/tests/harness/index.html?path=<route>`: the app's providers, styles and router options (`src/routerOptions.ts`) around routes of its own. `/loader` and `/query` throw until the journey sets `harness-fixed` in `localStorage`; `/form` is a `useZodForm` form. It starts no mock worker. The dev server serves it, and `pnpm build` takes `index.html` alone, so none of it ships.
- **`src/tests/fixtures/api.ts`:** `API_URL`, the API base URL of the journeys.
- **`src/tests/fixtures/retry.ts`:** `settle(call)`, which runs a retrying call to its end on fake timers, and `gapsOf(times)`, the waits between its requests.
- **`src/tests/fixtures/clock.ts`:** `NOW`, `TIME_ZONE` and `LOCALE`.
- **`src/tests/fixtures/realDelay.ts`:** `realDelay(ms)`, a wait on the native `setTimeout` captured before fakes, so `clock.spec.ts` can observe real elapsed time without a helper that moves the clock.
- **`src/tests/setup-clock.ts`:** the Vitest side of the clock. It is not imported by a test.

`src/tests/e2e/app.e2e.ts` tests the fixture itself: the clock and the time zone of the page, and `failWith`. A forbidden host and an unhandled API call fail the test on purpose, so they have no passing test.

## 5. Templates

A journey. It needs no sign-in here; an app with one calls `app.signIn` first.

```ts
// src/tests/e2e/routes.e2e.ts
import { expect, test } from "@/tests/e2e/app";

test.describe("Routes", () => {
	test("/ opens with its heading and no console error", async ({ page }) => {
		await page.goto("/");

		await expect(
			page.getByRole("heading", { name: "boilerplate-vite" }),
		).toBeVisible();
	});
});
```

A journey with a forced API error, for an app that has a `/users` screen.

```ts
// src/tests/e2e/users.e2e.ts
import { expect, test } from "@/tests/e2e/app";

test.describe("Users", () => {
	test("the list shows the error message when the API answers 503", async ({
		app,
		page,
	}) => {
		await app.failWith({
			method: "get",
			path: "users",
			status: 503,
			message: "Down for maintenance",
		});
		await page.goto("/users");

		await expect(page.getByRole("alert")).toHaveText("Down for maintenance");
	});
});
```

A rule.

```ts
// src/features/shared/utils/regex/cpfRegexp.spec.ts
import { describe, expect, test } from "vitest";

import { isValidCPF } from "./cpfRegexp";

describe("isValidCPF", () => {
	test("a CPF with a wrong check digit is invalid", () => {
		const input = "741.852.963-56";

		const valid = isValidCPF(input);

		expect(valid).toBe(false);
	});
});
```

A request rule. It checks what the request sends, not only what the mock answers.

```ts
// src/services/users/requests.spec.ts
import { HttpResponse, http } from "msw";
import { setupServer } from "msw/node";
import {
	afterAll,
	afterEach,
	beforeAll,
	describe,
	expect,
	test,
	vi,
} from "vitest";

import { getUsers } from "./requests";

// Node's fetch needs absolute URLs; the browser resolves the default "/api".
vi.mock("@/config", () => ({
	AppConfig: { API_URL: `${window.location.origin}/api` },
}));

const server = setupServer();

beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe("getUsers", () => {
	test("sends the search as a query parameter when given one", async () => {
		let query = "";
		server.use(
			http.get("*/api/users", ({ request }) => {
				query = new URL(request.url).search;
				return HttpResponse.json({ data: [], total: 0 });
			}),
		);

		await getUsers({ search: "ada" });

		expect(query).toBe("?search=ada");
	});
});
```

## 6. Journey map

| Journey                                           | Test            | Status |
| ------------------------------------------------- | --------------- | ------ |
| Every route opens without errors (the smoke list) | `routes.e2e.ts` | Done   |
| An unknown address shows the not-found screen     | `errors.e2e.ts` | Done   |
| A failing route shows an error and recovers       | `errors.e2e.ts` | Done   |
| A form shows field errors and sends parsed values | `forms.e2e.ts`  | Done   |

The boilerplate has no screen that saves data and no protected route, so there is no other journey and no denied case yet. An app adds a row for each critical flow: sign-in, each form that saves data, each denied access. A new route adds its path to `ROUTES` in `routes.e2e.ts`.

## 7. Commands and CI

| Command              | Runs here                                                                                                      |
| -------------------- | -------------------------------------------------------------------------------------------------------------- |
| `pnpm test`          | Vitest: every `src/**/*.spec.{ts,tsx}`, in `jsdom`                                                             |
| `pnpm test:coverage` | The same with the coverage report in `test-artifacts/coverage`, failing below the thresholds                   |
| `pnpm test:e2e`      | Playwright: the flat `src/tests/e2e/*.e2e.ts`, in Chromium, starting its own `pnpm dev`                        |
| `pnpm check`         | `pnpm standards`, `pnpm lint` (Biome and ESLint), `pnpm type-check` and `pnpm test`; the pre-push hook runs it |

CI has two jobs on every PR. The first runs `pnpm standards`, `pnpm type-check`, `pnpm lint`, `pnpm test:coverage` and `pnpm build`. The second installs Chromium and runs `pnpm test:e2e`, and uploads `test-artifacts/playwright` when it fails.

## 8. Enforcement

Section 11 of `testing.md`, item by item:

| Item                                      | Where it is enforced                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `test`, not `it`                          | `vitest/consistent-test-it` on `*.spec.ts`. Playwright has only `test`.                                                                                                                                                                                                                                                                                                                |
| Lowercase titles without the banned words | `vitest/valid-title` and `vitest/prefer-lowercase-title` on `*.spec.ts`; `playwright/valid-title` and `playwright/prefer-lowercase-title` on `*.e2e.ts`. `describe` is exempt from lowercase.                                                                                                                                                                                          |
| No focused tests                          | `vitest/no-focused-tests`, `playwright/no-focused-test`, and `forbidOnly: true` in `playwright.config.ts`.                                                                                                                                                                                                                                                                             |
| No conditions in a test                   | `vitest/no-conditional-in-test`, `vitest/no-conditional-tests`, `vitest/no-conditional-expect`, `playwright/no-conditional-in-test`; `no-restricted-syntax` rejects a `try` inside `test`, `test.each` and `test.concurrent` (specs and journeys).                                                                                                                                     |
| No fixed waits                            | `playwright/no-wait-for-timeout`; in specs, `no-restricted-globals` rejects `setTimeout` and `setInterval` and `no-restricted-properties` rejects `window.setTimeout` and `globalThis.setTimeout` (and `setInterval`), and `no-restricted-imports` rejects `timers/promises`. Specs wait with `vi.waitFor`.                                                                            |
| Every test asserts something              | `vitest/expect-expect`, `playwright/expect-expect`.                                                                                                                                                                                                                                                                                                                                    |
| A skipped test only with a reason         | `vitest/no-disabled-tests` rejects `skip`, so it needs an `eslint-disable-next-line` comment, and `@eslint-community/eslint-comments/require-description` makes that comment give its reason after `--`. `playwright/no-skipped-test` rejects every skip and fixme (`allowConditional: false`, `disallowFixme: true`), and `playwright/require-annotation-reason` asks for its reason. |
| Each runner picks only its own files      | Vitest: `include: ["src/**/*.spec.{ts,tsx}"]`. Playwright: `testMatch: "src/tests/e2e/*.e2e.ts"`, so a nested file isn't picked up (`"*.e2e.ts"` alone matches nested files).                                                                                                                                                                                                          |
| No globals                                | Vitest: `globals: false`, and `tsconfig.app.json` doesn't load the Vitest global types. Playwright has none.                                                                                                                                                                                                                                                                           |
| Never retries                             | `retry: 0` in `vitest.config.ts`, `retries: 0` in `playwright.config.ts`.                                                                                                                                                                                                                                                                                                              |
| Runs in `TIME_ZONE`                       | Vitest: `env: { TZ }`, checked by `src/tests/fixtures/clock.spec.ts`. Playwright: `process.env.TZ` and `timezoneId`.                                                                                                                                                                                                                                                                   |
| The coverage thresholds                   | `thresholds` built from `SENSITIVE_MODULES` in `vitest.config.ts`, 90% lines and branches, `perFile: true`.                                                                                                                                                                                                                                                                            |

## 9. Not in place yet

- **Sign-in and sessions:** the boilerplate has none, so there is no `signIn` in the app fixture and no denied-case journey. An app adds both with its first protected route.
- **Swapping a success response per test:** `app.failWith` forces errors only. A journey that needs another success body has no hook yet.
- **Hosts as IP literals:** `--host-resolver-rules` maps host names; a request to an IP literal (`http://203.0.113.5/`) may bypass it, so a journey that must stay offline doesn't rely on it for those.
- **Other browsers:** `--host-resolver-rules` is a Chromium flag, and the Firefox and WebKit projects are commented out in `playwright.config.ts`. Enabling one needs another way to block the network.
