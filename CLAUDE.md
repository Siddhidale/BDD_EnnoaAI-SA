# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this repo is

A Playwright + Cucumber (BDD) + TypeScript UI automation framework for the **EnnoaAI Super Admin portal** (QA: https://qa-sa.ennoa.ai/login). It is being built as a learning project alongside the Udemy course "Playwright with Cucumber BDD & TypeScript – Beginner to Pro". The end goal is to push it to GitHub and run it in Jenkins.

**Source of truth: the live QA portal.** On 2026-12-20 the user said to ignore the KT doc ([docs/EnnoaAI-SuperAdmin-KT.md](docs/EnnoaAI-SuperAdmin-KT.md), kept for reference only). Assertions use the texts the app actually shows. Where a text has not been seen yet, assert only that a message is visible, and flag it for the user to confirm. The suite contains only scenarios that pass: scenarios that failed because of app bugs or KT differences were removed (the bugs are listed in the progress log).

## How to work in this repo (user's preferences)

- Teach in phases, **one phase at a time**. For each: explain the concept simply, make or show the changes, give a verify command and its expected output, suggest a commit message, then **stop and wait** for "done" or questions.
- The user prefers Claude to make the file changes itself, then explain them.
- If the user pastes a lecture title or notes, match the current phase to that lecture.
- Choose locators by inspecting the real page (codegen/browser). Prefer `getByRole` / `getByLabel` / `getByPlaceholder` / `getByText` over CSS/XPath.
- Commit or push **only when asked**. Keep the progress log below up to date at the end of each phase.

## Credentials and safety rules

- Credentials live only in `.env` (`BASE_URL`, `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD`; see `.env.example`). Never hard-code, log, print or screenshot them, and never commit `.env` or `.auth/` (saved storageState sessions). In Jenkins they come from Jenkins Credentials.
- Log in once and reuse the session with Playwright `storageState`.
- Tag scenarios that change real data, send real emails or can't be undone with **`@destructive`**, and **exclude them from the default run**. They are: Block practice, Unblock, Deactivate coupon, Create New Payment Link, Resend Link, Share Coupon, Forgot/Reset Password, Edit Plan price, Change Password.
- **Ask the user before running any `@destructive` scenario for the first time.**
- Change Password: never change the main SUPERADMIN account's password unless explicitly asked. If automated, use a separate test account from `.env` and change the password back afterwards.
- Edit Plan: always restore the original price in an After hook. The price is linked to Stripe.
- Created test data uses an `AUTO` + timestamp prefix. Coupon codes: uppercase letters and digits only, max 20 characters.

## Tags used in feature files

- `@regression` on every feature; `@smoke` for the fast core checks
- Module tags: `@signin`, `@password-recovery`, `@dashboard`, `@practice-management`, `@billing`, `@settings`, `@change-password`, `@subscription`, `@plans`, `@corporate-requests`, `@coupons`, `@share-link`, `@access`
- `@destructive`: changes real data or sends emails. Never in the default run; only through `-p destructive`.
- `@needs-confirmation`: the text or behaviour isn't confirmed, or the scenario would click a submit button. Ask first.
- `@needs-test-account` / `@needs-pending-request`: need extra accounts or data before they can run
- `@lockout-risk`: types a wrong password for the real account
- `@fresh-login`: signs in inside the scenario rather than using the saved session (never video-recorded)
- `@restore-plan-price`: its After hook restores the original plan prices

The default run (`cucumber.js`) excludes all of `@destructive`, `@needs-confirmation`, `@needs-test-account`, `@needs-pending-request` and `@lockout-risk`. Setting `TAGS` replaces those exclusions, except `@destructive`.

**Safety net:** the generic click steps (`I click the "X" button`, `I confirm with…`, `I choose "X" in the actions menu`) refuse dangerous buttons (Block, Save Changes, Create Coupon, Send, Deactivate, Logout…, listed in `CustomWorld.dangerousButtons`) unless the scenario is tagged `@destructive`. Validation scenarios fill fields but never submit. Create Coupon is `@destructive` until the user decides otherwise.

## Toolchain notes

- TypeScript is pinned to **5.x** on purpose. TypeScript 7 rejects `moduleResolution: node` and is likely to break `ts-node`, which Cucumber uses. Don't upgrade TypeScript without checking that.
- `tsconfig.json` uses `module: commonjs`, `strict: true` and `resolveJsonModule`, and covers `src/**/*.ts`.

## Commands

- `npm run typecheck`: type-check the whole project (ts-node only transpiles, so run this for type errors)
- `npm test`: the safe default run (about 6–7 minutes, 133 scenarios). It runs `scripts/run-tests.mjs`: clears old results, runs Cucumber, ALWAYS builds the HTML report (even when tests fail), then exits with Cucumber's code. Extra arguments go to Cucumber: `npm test -- src/features/coupons.feature`.
- `npm run report`: rebuild the HTML report from the last run's JSON
- `$env:TAGS="@signin"; npm test`: run by tag (PowerShell). `TAGS` is combined with `not @destructive` in `cucumber.js`.
- `npx cucumber-js src/features/signin.feature:24`: run one scenario by line number (`cucumber.js` drops the default paths when a `.feature` path is given, because Cucumber 13 otherwise adds them together)
- `npx cucumber-js --dry-run`: check for undefined or ambiguous steps without a browser
- `$env:HEADLESS="false"`: watch the browser. `$env:BROWSER="firefox"` or `"webkit"`: other browsers.
- `npx cucumber-js -p destructive`: the `@destructive` profile. Only after the user has agreed.
- Reports (all under `reports/`, git-ignored):
  - `reports/cucumber-report.html`: Cucumber's own HTML report (with screenshots and videos of failures)
  - `reports/html-report/index.html`: dashboard report (multiple-cucumber-html-reporter, built by `scripts/generate-report.mjs` from `reports/json/cucumber-report.json`)
  - `reports/playwright-traces/*.zip`: a Playwright trace per FAILED scenario; open with `npx playwright show-trace <file>`. Playwright's own HTML reporter needs the Playwright Test runner, so with Cucumber the trace is the Playwright report. Traces are never recorded for `@signin` / `@fresh-login` (they would store the typed password). A trace's network log can hold the session token, so don't share traces outside the team.

## Architecture

- `src/config/env.ts` loads `.env` and reads values **lazily**, so scenarios that don't sign in work without credentials. `BASE_URL` is reduced to its origin.
- `src/config/routes.ts` maps the page names used in features ("Billing Management") to paths. `navigation.steps.ts` maps the same names to page objects.
- `src/support/hooks.ts`: one browser per run (BeforeAll) and a fresh context per scenario (Before). On failure, a screenshot with the login inputs masked plus the video are attached, and the Playwright trace is saved. `@signin` and `@fresh-login` scenarios are never video-recorded because they type credentials.
- `src/support/auth.ts`: signs in once in an unrecorded context and saves `.auth/superadmin.json` (reused for 30 minutes). The app keeps its session in localStorage (`persist:root`), so storageState works. Steps call `world.useSuperAdminSession()`. `I log out` calls `invalidateSuperAdminState()`.
- `src/support/world.ts`: `CustomWorld` holds the context and page, gives page-object getters, tracks `currentPage` and `remembered` values between steps, and holds the dangerous-button safety net. The generic field steps use `currentPage.field(name)`, so each page object maps its own field names in `fields()`.
- `src/pages/`: `BasePage` has the shared tab, toast, dialog, back-arrow and table locators. One file per area: `LoginPage`, `PasswordPages`, `DashboardPage`, `PracticePages`, `BillingPages`, `SettingsPages`, `SubscriptionPages`.
- `src/utils/table.ts`: finds columns by header text (`columnValues`), and `lastLine` strips the initials badge in name cells.
- Step definitions: `common.steps.ts` holds the reusable steps (text, fields, buttons, tabs, tables); `navigation.steps.ts` handles pages, sign-in and logout; then one file per module.

## Portal facts found by inspection (QA, 2026-12-20)

- Sign In: the "Email *" / "Password *" labels are paragraphs not linked to their inputs, so locate by placeholder ("Enter email address", "Enter password"). The eye icon and the Remember me checkbox have no accessible name.
- Validation messages are `<p class="text-red-500">` and appear as you type. The server error is an unstyled `<p>` with no role. Toasts appear in the region "Notifications alt+T" (Sonner).
- An unregistered email shows "User not found by : <email>" (possible user-enumeration bug).
- "Forgot Password?" is a `<button>`. Clicking it sends a real email.
- Playwright `ariaSnapshot()` includes typed input values, so never snapshot a filled login form.
- Paths: `/login`, `/forgot-password`, `/reset-password` (opens without a token), `/dashboard`, `/practice-management[/<uuid>]`, `/billing-management`, `/billing-details`, `/settings/change-password`, `/settings/subscription-management?tab=plan|corporate-plan-requests|coupons`, `.../create-payment-link`, `/settings/link`.
- The gear icon goes straight to `/settings/change-password`. The Settings left menu items are paragraphs inside `complementary`, and Logout there opens a "Logout ?" dialog. Settings pages nest two `<main>` elements, so use `.last()`.
- Tabs are buttons whose names gain a count once loaded ("Active Practices (25)"). Practice tab counts load only when the tab is opened.
- Edit Plan has "First Location Price" and "Additional Locations Price" (both with the placeholder "Enter price"). Empty gives "Price is required". QA has only the "Core Plan".
- Coupon dialog: the code is uppercased and symbols are stripped as you type; percentages above 100 are capped. The users and discount messages appear only on submit. Row actions are in an unnamed menu button (Share / Deactivate).
- The Billing practice filter is a dropdown with duplicate names (10 x "Wellcare"). Copy Link copies `https://qa-app.ennoa.ai`.

## Layout

- `src/features/`: `.feature` files (Gherkin)
- `src/steps/`: step definitions
- `src/support/`: Cucumber World and hooks
- `src/pages/`: Page Objects
- `src/config/`: environment config
- `src/utils/`: helpers (waits, toasts, tables, logger)
- `test-data/`: JSON test data
- `reports/`: generated output (git-ignored apart from `.gitkeep`)
- `docs/`: the KT requirements doc

## Progress log

Planned phases: 1 Setup · 2 Playwright + Cucumber + ts-node · 3 First feature (Sign In) · 4 World, hooks, storageState · 5 Page Objects · 6 Env config · 7 Utilities · 8 Background / Outline / tags · 9 Data tables (validation rules) · 10 All modules · 11 Cross-browser · 12 Parallel + retries · 13 Reports · 14 API checks · 15 ESLint / Prettier / npm scripts · 16 GitHub README + push · 17 Jenkins · 18 Docker / GitHub Actions (optional)

- **Phase 1 – Setup: DONE** (2026-12-06). npm project, TypeScript 5 with tsconfig, folder structure, `.gitignore` (node_modules, .env, .auth, reports), `.env.example`, KT doc saved in `docs/`.
- **Feature files written ahead of schedule** (2026-12-06, at the user's request). 11 `.feature` files in `src/features/` cover all 9 modules: 163 scenarios, 12 `@destructive`, 15 `@smoke`, 19 `@needs-confirmation`. All parse in a Cucumber dry run, and no step definitions exist yet. Later phases implement them, and step wording may be tidied as they do.
- **Open questions for the user:** the wrong-password message text · a non-Super-Admin account for the access-denied test · a separate account for Change Password · whether Create Coupon stays `@destructive` · URL paths for each page (needed for the access-rule scenarios) · the Practice Admin portal URL (Share Platform Link)
- **Phases 2–5 started for Sign In** (2026-12-20, at the user's request). Installed `@playwright/test`, `@cucumber/cucumber` 13, `ts-node` and `dotenv`, plus Chromium. Added `cucumber.js`, config, World, hooks, storageState auth, `BasePage`/`LoginPage`/`DashboardPage` (minimal) and common and Sign In steps. Without credentials, 12 of 16 `@signin` scenarios pass on QA.
- **Whole portal automated** (2026-12-20, at the user's request): read-only inspection of every page, POM for all modules, feature files rewritten to match the real UI, and step definitions for every scenario (0 undefined, 0 ambiguous). **Default run: 133 scenarios, all passing on QA** (one flaky coupon-dialog race fixed by waiting for the `?tab=` address). The `@known-bug` / `@kt-mismatch` scenarios were run and fail for the documented reasons. No `@destructive` scenario has ever been run.
- **Bugs and findings to report:** user enumeration on Sign In · Billing amount "$77.48.00" · `/billing-details` opened directly shows a blank page · Billing Total Revenue ignores the practice filter (unchanged, or $0.00 when empty) · 10 identical "Wellcare" options · Change Password with a space says "Password must match" · Practice Details "Total Practice Admin: 0" while an admin is listed · coupon discount fields shown for Free coupons (KT says Paid only) · Billing Details has no "Billing by" · no Professional/Enterprise cards · accessibility (unnamed eye, checkbox, gear, back and actions buttons; unlinked labels) · typo "Practiceal" · both Reset Password inputs have the placeholder "Enter new password".
- **Open questions:** see the list in the last summary to the user. Also: is the wrong-password scenario safe from lockout? Which test practice and accounts can be used for `@destructive` and `@needs-test-account`?
- **Next:** commit this work (only when asked). Then continue the course phases: 7 utilities (logger), 11 cross-browser, 12 parallel + retries, 13 reports, 15 ESLint/Prettier/npm scripts, 16 README + push, 17 Jenkins.
- **KT doc dropped, failing scenarios removed, reports added** (2026-12-20, at the user's request). The KT doc is no longer the source of truth. The 6 `@known-bug`/`@kt-mismatch` scenarios and the "contains space" Change Password example were deleted (the bugs stay listed above). Added the dashboard HTML report, failure-only Playwright traces, and an `npm test` runner that always builds the report. The coupon radio step now retries its click (the dialog form resets just after opening). Fixed blank-page videos piling up in `reports/videos`. Full run: 133/133 passed.
- **Goal 2: Jenkins CI/CD** (started 2026-12-20). Phases: J1 install · J2 credentials · J3 Jenkinsfile · J4 pipeline job from GitHub · J5 schedule · J6 reports · J7 monitoring/failures · J8 docs. Deliverables also include docs of config, results and improvements.
- **J1 – Install Jenkins: DONE** (2026-12-20). The Windows installers need admin rights (UAC cancelled), so Jenkins 2.580.3 LTS runs from `jenkins.war` with a portable Temurin 21 JDK in `C:\Users\siddhi.dale\Jenkins` (outside the repo; `home\` is JENKINS_HOME). Start with `start-jenkins.cmd`; it listens on 127.0.0.1:8080 only and is not a Windows service. Suggested plugins installed, admin user created.
- **J2 – Jenkins Credentials: DONE** (2026-12-20). `ennoa-superadmin` (Username with password, username treated as secret) and `ennoa-base-url` (Secret text). The framework needs no change: `env.ts` reads environment variables and `.env` is optional.
- **J3 – Jenkinsfile: written** (2026-12-20). Declarative pipeline at the repo root, Windows agent (`bat`): npm ci → playwright install → typecheck → npm test with `withCredentials`. Test failures make the build UNSTABLE (yellow), pipeline errors FAILED (red). Parameters TAGS and BROWSER. Reports archived as build artifacts. Not run in Jenkins yet (J4).
