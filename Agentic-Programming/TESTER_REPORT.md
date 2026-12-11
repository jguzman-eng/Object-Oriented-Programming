# Tester Agent Report

## 2026-12-10 class model integration

Before the refactor, all nine existing Chromium tests passed. After integration, all 11 tests passed in Chromium and all 11 passed in WebKit. The combined run finished in 15.4 seconds with exit code 0.

Two new regression cases cover the class model. A browser loaded with a pre-refactor record retained the student's slide position, unlocked successor, latest score, best score and attempt count. A ten-question assessment exercised the exact passing boundary that the five-question course quizzes cannot produce. A score of 70% failed, 80% passed, and grading rejected missing and out-of-range answers.

The original journeys also passed for lesson gates, assessment hints, retakes, lab drafts and checklists, override, reload and reset. Run from `Agentic-Programming` with `npm.cmd run test -- --project=chromium --project=webkit --workers=4 --reporter=list`.

## Fresh ECE 2310 rebuild, 2026-12-10

### Migration plan

| Original behavioral scenario | Rebuilt journey and evidence |
| --- | --- |
| Initial roadmap | Find the course heading, continue action and 11 named cards. Inspect the native controls as well as the 10 locked states. |
| Required reading and practice | Enter the first reader, verify sequential access, revisit a slide, reject an incorrect drill, and complete required exercises before entering the five-question assessment. |
| Passing completion and feedback | Select five independent responses, submit once, inspect answer feedback, latest score, highest score, attempt count and the newly available second module. |
| Failure and retake | Submit five incorrect answers, verify zero credit and the locked successor, then start a blank attempt. Exercise the attainable scores on either side of the strict 70% gate. |
| Override | Open all 11 cards, enter a later module and verify its own reader prerequisites. Check completion and scores across override changes. |
| Persistence and reset | Leave and resume a reader, preserve work and scores after reload, confirm reset, then check a fresh roadmap and reader. |

The former Orbit title, orbit-result copy, CSS illustration, exact four-paragraph rule and three sequential answer buttons belonged to the previous presentation. The replacement assertions exercise the controls students use, the work needed to advance, and the scores and feedback they receive. Additional cases cover editable labs, checklist gating, completed-lesson review, a weaker persisted retake, narrow layouts and module-by-module coverage. Curriculum data supplies traversal inputs. Expected roadmap sizes, scores, unlocks and attempt counts are specified in the tests.

### Windows runner investigation

Environment for this investigation: Node 26.15.0, npm 11.21.3, Playwright 1.65.2. The probes used a temporary one-case spec with only Playwright's HTTP request fixture, one worker and zero retries. Each requested the project's `/index.html`. The failure control deliberately expected HTTP 418 for an HTTP 200 response.

| Harness probe | Completed results | Playwright process exit | Listener after run |
| --- | --- | --- | --- |
| Original child server, list reporter, port 42317 | 1 HTTP assertion passed | 0 **after manual intervention** | Debug output stopped at “Terminating the WebServer”. The listener remained live until the tester stopped its PID. Playwright then emitted its final summary at 1.5 minutes. |
| In-process server, successful request | 1 passed, 0 failed | 0, unassisted | Port 57930 refused a new connection. |
| In-process server, deliberate assertion failure | 0 passed, 1 failed as designed | 1, unassisted | Port 57936 refused a new connection. |

The revised global setup binds a loopback port assigned by the OS, shares the base URL with workers, and returns a teardown that closes the listener and its connections. The normal test command prints completed results and writes an HTML report with automatic opening disabled. The standalone server command still serves on port 4173 by default.

### Application verification

Browser execution awaits the integration signal. HTTP harness results and discovery do not count toward application passes. The dated reports below describe earlier versions of the course.

## 2026-12-10 — Playwright failure investigation

### Scope and restriction

Investigated the six existing Chromium failures using the current Playwright configuration, tests, HTML report, and `test-results` artifacts. No tests, Playwright configuration, or application files were modified. Tests were not weakened.

### Commands and results

Executed from `Agentic-Programming`:

```powershell
node --version                         # v26.14.0
npm.cmd --version                      # 11.21.3
npx.cmd playwright --version           # Version 1.65.2
npm.cmd run test -- --project=chromium --workers=1 --reporter=line
```

The run discovered 6 tests and reproduced 6 failures. Playwright printed each failure and then remained alive during shutdown; it was stopped with Ctrl+C after all six results were emitted. The generated artifacts were present in `playwright-report/` and `test-results/`, including an `.last-run.json` and per-test `error-context.md` files. No traces were produced because the configuration uses `trace: 'on-first-retry'` and retries are disabled outside CI.

### Root cause

The tests use selectors such as:

```js
page.getByRole('article', { name: 'C++ Launchpad' })
```

and:

```js
page.getByRole('article', { name: /Interface Universe/ })
```

However, `app.js` renders each roadmap card as:

```html
<article class="module-card" role="button" ... aria-label="C++ Launchpad">
```

Playwright's accessibility snapshot confirms the element is exposed as `button "C++ Launchpad"`, not `article "C++ Launchpad"`. The explicit `role="button"` overrides the native article semantics. Therefore the locators cannot resolve, regardless of card lock state or application behavior.

### Exact failure breakdown

1. **loads the course roadmap with only the first module unlocked** — line 44: `getByRole('article', { name: firstModule })` resolves no element; assertion reports `element(s) not found` while checking `not.toHaveClass(/locked/)`.
2. **requires the lesson reading before enabling quiz work** — line 12 in `openFirstModule`; click waits 30 seconds for the nonexistent `article` locator and times out.
3. **checks answers, gives feedback, and records a passing completion** — line 12 in `openFirstModule`; same 30-second locator timeout before the quiz starts.
4. **reports a failing attempt without unlocking the next module and supports retakes** — line 12 in `openFirstModule`; same 30-second locator timeout before the quiz starts.
5. **override mode opens every module but preserves the reading gate** — line 109; `getByRole('article', { name: /Interface Universe/ })` waits 30 seconds and times out. The snapshot exposes `button "Interface Universe"`.
6. **persists progress and reset clears the stored course state** — line 12 in `openFirstModule`; same 30-second locator timeout before the quiz starts.

### Diagnostic conclusion

This is a test/application accessibility-contract mismatch, not six independent functional failures. The application intentionally added `role="button"` to make module cards keyboard-operable, while the existing tests still expect the previous `article` role. The developer should reconcile the selector contract with `DevelopmentDoc.md` and preserve keyboard accessibility. The tests themselves should remain unchanged during this investigation.

Date: 2026-12-05

## Scope

Retested the current learning platform against the updated `DevelopmentDoc.md` using the existing Playwright setup. The six existing tests cover the documented core flows: the 11-module roadmap, lesson gate, instructional content, hints, answer submission and feedback, passing and failing scores, the above-70% progression gate, retakes, override access, persistence, and reset behavior.

`DevelopmentDoc.md` and `app.js` were not modified. No test or configuration correction was needed.

## Environment and commands

All commands were run from `Agentic-Programming` in PowerShell using the requested command shims:

| Command | Result |
|---|---|
| `node --version` | `v26.14.0` |
| `npm.cmd --version` | `11.21.3` |
| `npx.cmd playwright --version` | `Version 1.65.2` |
| `npm.cmd ci --dry-run` | Passed: dependencies up to date; no install was required |

The configured Playwright `webServer` starts `node tests/server.cjs` at `http://127.0.0.1:4173` before browser tests. The server was reachable during the browser run.

## Browser results

### Chromium

Command:

```powershell
npm.cmd run test -- --project=chromium --workers=1 --reporter=line
```

Result: all 6 test cases reached completion according to Playwright's generated `.last-run.json` (`status: passed`, `failedTests: []`). The runner then remained alive after the final test instead of returning a process exit code, so it was stopped manually after the pass status was recorded. A direct retry with the equivalent command also reached all six cases and exhibited the same shutdown hang.

No application assertion failure was observed in Chromium.

### WebKit

The existing verified run recorded:

```powershell
npm.cmd run test -- --project=webkit --workers=1 --reporter=line
```

Result: 6/6 passed. No functional failure was observed.

### Firefox

The existing verified run recorded:

```powershell
npm.cmd run test -- --project=firefox --workers=1 --reporter=line
```

Firefox is installed, but its headless launch/navigation stalled in the Windows sandbox before producing a test result. This is an environment/browser-process restriction; no Firefox application assertion failure was produced. Per the requested stop condition, the stalled run was not allowed to wait indefinitely.

## Developer Agent handoff

Developer Agent: the learning-platform assertions pass in Chromium and WebKit. Firefox remains blocked by the local Windows sandbox's headless launch stall. The current Chromium Playwright process also has a shutdown/hanging-process issue after the six tests pass; this is separate from the application assertions and should be investigated in the test environment or CI.

## Workflow and Git exclusions

- Root workflow: `.github/workflows/playwright.yml`.
- The workflow uses `Agentic-Programming` as its working directory, installs its lockfile dependencies and Playwright browsers, and runs tests there.
- `Agentic-Programming/.gitignore` excludes `node_modules/`, `test-results/`, `playwright-report/`, `blob-report/`, Playwright cache, and auth artifacts.
- No generated test artifacts or dependencies are intended for GitHub uploads.

## Remaining restrictions

- Firefox headless execution cannot complete in this Windows sandbox.
- Chromium/WebKit assertions pass, but the local Playwright runner can remain alive during shutdown after a successful run.
- No filesystem permission denial occurred during this retest. PowerShell's `.ps1` restriction was avoided with `npm.cmd` and `npx.cmd`.

## 2026-12-10 incremental curriculum integration

Ran the current Chromium suite once from `Agentic-Programming` with one worker.

```powershell
npm.cmd run test -- --project=chromium --workers=1 --reporter=list --output="$env:TEMP\curriculum-chromium-$PID"
```

All 9 tests passed in 29.2 seconds, including lab and checklist resume, the four-of-five unlock threshold, and score history after a lower retake. The command exited normally with code `0`. The earlier Chromium shutdown hang did not recur. No actionable failures.
