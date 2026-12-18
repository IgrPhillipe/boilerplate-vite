# Testing

The test standard for this template and every app built from it. Test what a user does, end to end. Write unit tests only for the rules where a bug costs money, data or access. Every test has the same layout, title and shape, and lint checks the parts a tool can check.

The same standard applies to the three boilerplates (`boilerplate-nest`, `boilerplate-next` and `boilerplate-vite`): the same sections, names, shape and rules. Only what depends on the stack changes: the runners in section 1, the sensitive list, the coverage map, the commands and the test environment in section 11. A change to the standard goes to the three together.

## 1. Kinds of test

| Kind        | Checks                                                 | Runner     | File                                | Runs     |
| ----------- | ------------------------------------------------------ | ---------- | ----------------------------------- | -------- |
| **Journey** | A user flow in the browser, from click to saved result | Playwright | `src/tests/e2e/<area>.e2e.ts`       | Every PR |
| **Rule**    | A pure function on the sensitive list (section 2)      | Vitest     | `<file>.spec.ts` next to the source | Every PR |

API routes get their contract tests (an allowed and a denied case against a test database) in the API's own repository, not here. Snapshot and screenshot comparisons aren't a kind of test.

## 2. What gets a rule test

Only these, because a bug in them is invisible on screen or costs the user something:

- **Auth and permissions:** who may read or change what, and what the screen shows to each role.
- **Persistence and migrations:** save, load, corrupt-data recovery, and moving stored data to a new shape.
- **Money or scoring rules:** amounts, cents, rounding, prices, points.
- **Data sync:** the requests that read or change server data, offline queues, merging two copies.
- **Dates and time zones:** local days, deadlines, formatting a UTC time for the user.
- **Input validation:** the schemas and checks that decide what the app accepts, such as environment variables and document numbers.
- **Platform traps:** code that behaves differently on another browser or device, such as regex flags or `Intl` output.

Everything else is covered by a journey or isn't tested. Don't write tests for components, hooks, styles, store setters, private helpers or third-party libraries, and no snapshot tests. When a hook holds a sensitive rule, move the rule into a pure function and test that.

## 3. Names

### Files and folders

- Rule: `<file>.spec.ts`, next to the file it tests: `parseCents.ts` and `parseCents.spec.ts`.
- Journey: `src/tests/e2e/<area>.e2e.ts`, flat, one file per area: `routes.e2e.ts`, `checkout.e2e.ts`, `settings.e2e.ts`.
- Fixtures and builders: `src/tests/fixtures/`. MSW handlers and data factories stay next to their service, in `src/services/<entity>/mocks/`.

### Titles

`describe` names the unit or the area, exactly as in the code or the app: `describe("parseCents")`, `describe("Checkout")`.

The test title is one English sentence that says what happens and when. Read together, `describe` and the title make a statement that is true when the test passes:

```
<Area or unit> › <result> when <condition>
```

| ✓                                                                           | ✗                                    |
| --------------------------------------------------------------------------- | ------------------------------------ |
| `Checkout › paying with an expired card shows the error and keeps the cart` | `Checkout › card test`               |
| `parseCents › a value with thousands separators keeps its cents`            | `parseCents › should work with dots` |
| `Settings › a saved preference is still there after a reload`               | `Settings › save OK`                 |
| `Projects › a member can't open another team's project`                     | `Projects › 403`                     |

- Start lowercase, in the present tense. Never "should", "works", "correctly", "properly", "test" or a ticket number.
- Text the user sees stays in the app's language, in quotes, exactly as on screen: `"Salvar" stays disabled until the form is valid`.
- A parametrized test puts its parameter in the title: `` `${path} opens without errors` ``.
- At most about 100 characters. If it doesn't fit, the test checks more than one thing.

## 4. Shape of a test

- **One behavior per test.** Several `expect` calls are fine when they check the same behavior.
- **Arrange, Act, Assert**, as three blocks separated by a blank line, with no comments to label them.
- **No logic in the body:** no `if`, no `try`, no loops except over the expected values. A table of cases uses `test.each` or a loop that creates tests.
- **Check outcomes, not internals:** what the user sees, or what a public function returns or saves. Never a private variable, a call count of our own code or a render count.
- **Journeys find elements the way a person does:** `getByRole`, `getByLabel` and `getByText`. A `data-testid` only when there is no accessible name, and then the accessible name is the bug to fix.
- **Journeys go through the app fixture** (`src/tests/e2e/app.ts`): it fixes the clock and the time zone, blocks every host but the dev server, and fails the test on any console error.
- **Use `test`, never `it`.** Import `describe`, `expect`, `test` and `vi` from `vitest`; there are no globals.

### Templates

`signIn`, `addToCart` and `buildOrder` stand for helpers that the test file or `src/tests/fixtures/` defines.

```ts
// src/tests/e2e/checkout.e2e.ts
import { expect, test } from "@/tests/e2e/app";

test.describe("Checkout", () => {
	test("a paid order shows in the order history after a reload", async ({
		page,
	}) => {
		await signIn(page);
		await addToCart(page, "Notebook");

		await page.getByRole("button", { name: "Pay" }).click();
		await page.reload();

		await expect(page.getByRole("row", { name: /Notebook/ })).toBeVisible();
	});
});
```

```ts
// src/features/orders/utils/orderTotal.spec.ts
import { describe, expect, test } from "vitest";

import { buildOrder } from "@/tests/fixtures/orders";

import { orderTotal } from "./orderTotal";

describe("orderTotal", () => {
	test("a discount never takes the total below zero", () => {
		const order = buildOrder({
			items: [{ priceInCents: 500 }],
			discountInCents: 900,
		});

		const total = orderTotal(order);

		expect(total).toBe(0);
	});
});
```

## 5. Determinism

A test passes or fails the same way every time, on any machine, in any order.

- **Clock:** fixed. Journeys start at `NOW` from `src/tests/fixtures/clock.ts`, in its `TIME_ZONE`; Vitest runs in the same time zone; rules receive `now` as a parameter.
- **Random:** seeded. Shuffles and generated IDs take a seed, and the test fixes it.
- **Network:** none. Journeys run against the MSW mocks of the dev server, and the app fixture aborts any request to another host. Rules that call a service use MSW's `setupServer` and fail on an unhandled request.
- **Storage:** each test starts empty and builds what it needs through a fixture or the app's own actions. Playwright gives each test a new browser context; rule specs clear what they store.
- **Waiting:** never `waitForTimeout` or `sleep`. Wait for something the user would see.
- **Retries:** zero. A flaky test is a bug: fix it or delete it in the same PR.
- **Parallel:** tests don't share state, so every file runs in parallel.

## 6. Data and security

- **Fixtures are small and made up.** Never real user data, real names, real emails or real document numbers.
- **No secrets in tests.** Passwords and tokens are generated by the fixture and fake. Keys marked live or production never appear, and nothing secret goes in a `VITE_*` variable.
- **Secrets never leak:** a rule test checks that what the app stores (local storage, exported files, logs) holds no token or password.
- **Every protected route has a denied case:** a journey opens it without a session, with the wrong role, and on another user's resource, and checks that the app shows the sign-in or the access error, not the data.
- **User text is data:** where user text reaches HTML or an AI model, a test sends text written as markup or as an instruction and checks that it is shown or handled as text.
- **Journeys fail on any console error**, so a crash on any screen fails the PR.

## 7. Coverage

Coverage is measured against risk, not as one percentage for the repo:

- **Journeys:** the journey map below lists every critical flow. A new screen that changes user data adds a row.
- **Smoke:** every route opens without a console error (`routes.e2e.ts`).
- **Sensitive modules:** the files on the sensitive list keep 90% line and branch coverage, enforced by the thresholds in `vitest.config.ts`. A new sensitive module adds its path there.
- **Bugs:** every fix adds a regression test at the highest level that reproduces it. Its title states the correct behavior, not the bug.

### Journey map

| Journey                          | Test            | Status |
| -------------------------------- | --------------- | ------ |
| Every route opens without errors | `routes.e2e.ts` | Done   |

An app built from this template adds a row for each critical flow: sign-in, each form that saves data, each payment, each denied access.

## 8. When to add a test

| Change                           | Test                                                                                            |
| -------------------------------- | ----------------------------------------------------------------------------------------------- |
| A new rule on the sensitive list | Rule tests for each case, including empty and invalid input                                     |
| A new screen                     | A route in the smoke list; a journey if it changes user data                                    |
| A new protected route            | A journey with the denied cases (section 6)                                                     |
| A new request to the API         | A rule test of the request when it's on the sensitive list; the API repository covers the route |
| A bug fix                        | A regression test that fails before the fix                                                     |
| A refactor                       | No new test                                                                                     |

## 9. Commands and CI

| Command              | Runs                                                 |
| -------------------- | ---------------------------------------------------- |
| `pnpm test`          | Rules                                                |
| `pnpm test:coverage` | Rules, and fails below the coverage thresholds       |
| `pnpm test:e2e`      | Journeys and the route smoke, against the dev server |
| `pnpm check`         | Lint, types and `pnpm test` (the pre-push hook)      |

CI runs lint, types, rules with the coverage thresholds, the build and the journeys on every PR.

## 10. Review checklist

- [ ] The test is the right kind (section 1), and a rule test is on the sensitive list.
- [ ] The file name, `describe` and title follow section 3.
- [ ] Arrange, Act, Assert; one behavior; no logic in the body.
- [ ] It fails without the change: break the code once and watch it fail.
- [ ] No fixed waits, real network, real dates or shared state.
- [ ] No real personal data or secrets in fixtures.
- [ ] The journey map is updated when a flow is added or changed.

## 11. Enforcement

These parts of the standard are checked by tools, so a PR that breaks them fails:

- **ESLint** (`@vitest/eslint-plugin` on `*.spec.ts`, `eslint-plugin-playwright` on `*.e2e.ts`): `test` instead of `it`, lowercase titles without "should", "works", "correctly", "properly" or "test", no focused tests, no skipped tests (a conditional Playwright skip needs a reason), no `waitForTimeout`, no conditions in a test, and every test asserts something.
- **Vitest:** runs only `src/**/*.spec.{ts,tsx}`, in `TIME_ZONE` and the `jsdom` environment (the rules run in the browser and read `localStorage` and `window`), with no globals and 90% line and branch thresholds on the sensitive modules.
- **Playwright:** runs only `src/tests/e2e/*.e2e.ts`, forbids `test.only`, and never retries.

The rest (the sensitive list, Arrange-Act-Assert, the journey map) is checked in review with section 10.
