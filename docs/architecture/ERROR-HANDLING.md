# eos-aero: Error handling

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Error model and codes

No shared error vocabulary is defined; nothing in the repository maps to the organisation status and error contract (EC17).

| Part | How errors are represented | Where |
| --- | --- | --- |
| Command handler | A refused command leaves the state unchanged and appends a log line containing `ERROR -`: `ARM` while doors are locked ("Cannot arm while doors are locked."), `DISARM` while altitude is above 0 ("Cannot disarm in flight. Land first (EMERGENCY DESCENT)."), `TAKEOFF` while not armed ("Cannot takeoff. System must be armed first."), `RTH` outside `CRUISE` or `THERMAL_GLIDE` ("RTH only available in cruise phase."). An unknown command and a `CLIMATE` command without a numeric `temp` are ignored without a log line | [`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx), `sendControlCommand` |
| React context use | `useTelemetry()` throws `Error("useTelemetry must be used within TelemetryProvider")`; `useTheme()` throws the equivalent | `TelemetryContext.tsx`, [`ThemeContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/ThemeContext.tsx) |
| Rendering | `ErrorBoundary` catches render errors through `getDerivedStateFromError` and shows an error screen with a "Reload Page" button | [`ErrorBoundary.tsx`](../../AeroSwift/software/web_app/client/src/components/ErrorBoundary.tsx) |
| Unknown route | `/404` and every unmatched path render `NotFound` | [`App.tsx`](../../AeroSwift/software/web_app/client/src/App.tsx), [`pages/NotFound.tsx`](../../AeroSwift/software/web_app/client/src/pages/NotFound.tsx) |
| Static server | Every GET returns a static file or `index.html`; `startServer().catch(console.error)` logs a start-up failure to the console | [`server/index.ts`](../../AeroSwift/software/web_app/server/index.ts) |
| Mobile app | `Alert.alert("Action Required", "Please unlock the cabin doors first.")` when arming while locked | [`mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx), `handleArmToggle` |
| Python optimizer | Returns values; raises no domain-specific exceptions. `compute_best_range_speed` clips its result to between 30 m/s and the variant's maximum cruise speed; `WindPredictor.forecast_ms` returns 0.0 before the first update | [`energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py) |
| Firmware main loop (sketch) | A failed preflight check publishes `PREFLIGHT_FAIL` with `safety.get_fault_report()` and returns `-1`; a critical fault switches to `EMERGENCY` and calls `deploy_emergency_parachute()` | [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) |
| TMR voter (sketch) | Counts agreeing pairs among three commands: three pairs give `NOMINAL`; one or two pairs give `SINGLE_FAULT` with the outlier isolated, escalating to `EMERGENCY_LAND` after `MAX_SINGLE_FAULTS` (3) consecutive faults; zero pairs give `PARACHUTE_DEPLOYED`. The header comment states the intended voting policy | [`AeroSwift/firmware/fdr/tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) |

Codes named by the sketches (headers absent, so their values are not defined in the repository):

| Code | Kind | Emitted by |
| --- | --- | --- |
| `PREFLIGHT_FAIL` | Alert topic via `AerosNode::publish_alert` | `main.cpp` |
| `TMR_SINGLE_FAULT`, `TMR_ESCALATION`, `TMR_CATASTROPHIC` | Alert topics | `tmr_voter.cpp` |
| `FaultCode::FCC_DISAGREEMENT`, `FaultCode::TOTAL_FCC_FAILURE` | Fault-logger codes with FCC index and fault count | `tmr_voter.cpp` |
| `TmrStatus::NOMINAL`, `SINGLE_FAULT`, `EMERGENCY_LAND`, `PARACHUTE_DEPLOYED` | Voter result status | `tmr_voter.cpp` |

The firmware rows describe code that does not compile; their behaviour is **not verified** by any build or test.

```mermaid
flowchart TD
  vote["TmrVoter::vote(a, b, c)"] --> cnt{"agreeing pairs"}
  cnt -->|"3"| nom["NOMINAL, fault count reset"]
  cnt -->|"1 or 2"| sf["log FCC_DISAGREEMENT, alert TMR_SINGLE_FAULT"]
  sf --> esc{"fault count at least 3?"}
  esc -->|"yes"| el["EMERGENCY_LAND, alert TMR_ESCALATION"]
  esc -->|"no"| single["SINGLE_FAULT, majority command"]
  cnt -->|"0"| cat["log TOTAL_FCC_FAILURE, alert TMR_CATASTROPHIC, deploy parachute"]
  cat --> pd["PARACHUTE_DEPLOYED"]
```

## Timeouts and retries

- **Dashboard:** no network calls, so no timeouts or retries. The simulation runs on a 1 s `setInterval`; the "Pre-flight check OK" log line after `ARM` is a fixed 1.5 s `setTimeout`, not a check.
- **Mobile app:** a 1 s `setInterval` while armed; no network calls apart from loading a remote image.
- **Python:** `ThermalDetector` confirms a thermal after 3 s of climb measured with `time.monotonic()`; there are no retries.
- **CI:** [`build.yml`](../../.github/workflows/build.yml) sets no `timeout-minutes`, so GitHub's default job limit applies. [`linked-issue.yml`](../../.github/workflows/linked-issue.yml) uses a concurrency group per pull request with `cancel-in-progress: true`, so a superseded policy run is cancelled.

## Pass, fail and not run

| Result | What produces it today | ADR-208 reading |
| --- | --- | --- |
| Pass | `build.yml` job concludes "success": type check, vitest, build, `py_compile` and pytest all exit 0 | Host test and build dimension only, for the exact commit; not simulation, hardware or qualification evidence |
| Fail | Any step exits non-zero. `vitest run` exits 1 when it collects no test files and pytest exits 5 when it collects nothing, so an empty or moved suite fails the job (comments in `build.yml`). No step uses `continue-on-error` or `\|\| true` (checked with `rg` at c4df0d5) | Fail |
| Not run | Firmware build, mobile app, hardware checks, simulation, HIL and flight tests: no job exists | Not run, never a pass; must not be described as tested |

The repository's own verification rules agree with ADR-208. [`VERIFY.md`](../../VERIFY.md) defines `PASS`, `FAIL`, `NOT RUN` and `UNKNOWN` and forbids reporting success without evidence. Mapping to the ADR-208 result set (pass, fail, blocked, not run, unsupported, cancelled): `PASS` to pass, `FAIL` to fail, `NOT RUN` to not run, and `UNKNOWN` to blocked or unsupported, depending on the reason. ADR-208 governs where the two differ.

```mermaid
flowchart LR
  push["push to master or pull request"] --> web["build.yml job web: install, check, vitest, build"]
  push --> py["build.yml job python: py_compile, pytest"]
  web -->|"every step exits 0"| pass["Pass: host build and tests only"]
  py -->|"every step exits 0"| pass
  web -->|"any step non-zero, including no tests collected"| fail["Fail"]
  py -->|"any step non-zero, including pytest exit 5"| fail
  none["firmware, mobile, hardware, simulation, HIL, flight"] --> notrun["Not run: no job exists, never a pass"]
```

ADR-208 decision 3 applies to every future lane: an unexpected timeout, missing tool, skip, stale bytes or a stub is never a pass. The dashboard's simulated telemetry, its fixed "TMR VOTING (3/3)" label and the mobile app's "Pre-flight diagnostics passed" alert are stand-ins and are never evidence of vehicle behaviour.

## Recovery and rollback

- **Dashboard:** reloading the page resets both vehicles to their initial state; the error screen offers the same reload. `EMERGENCY_LAND` moves any phase to `VTOL_LAND`, which descends to 0 m and ends in `SHUTDOWN` (pinned by `TelemetryContext.test.ts`).
- **Repository:** no release exists, so there is nothing to roll back to except earlier commits.
- **Device recovery** (boot slots, rollback floor, trial boot) is out of scope today; the design places it in eBoot and eFirmware (end-to-end flow stage 11, baseline diagram `05-update.mmd`, EC09, EC16). The control-authority states `SELF_TEST` and `PROTECTIVE` (baseline diagram `06-control-authority.mmd`) are what the sketch's preflight check and `EMERGENCY` phase would need to become.

## Logging

- **Dashboard:** in-memory log of at most 50 lines, newest first, shown on the page; lost on reload.
- **Server:** one `console.log` line with the listening URL at start-up.
- **Firmware sketch:** alerts through a ROS 2 node object (`publish_alert`) and a fault logger whose headers are not in the repository.
- **CI:** GitHub Actions job logs only; no artifact upload.

## Current state

Error handling is local and in-memory. The dashboard refuses unsafe simulated commands with log lines and has a render error boundary; the development-server plugins return plain HTTP status codes. CI fails closed on empty test collections and masks no failures. There is no shared error vocabulary, no EC17 mapping and no typed receipt distinguishing fail from not run.

## Target state (v10.2.1)

- **EC17 status and error** for any runtime component that eos-aero adds; status values are explicit, not inferred from log text. Whether domain devices must use EC17 is an EI31 acceptance criterion.
- **Typed receipts (EC06, ADR-208 decision 2)** record native exit status, execution completeness, expected versus unexpected timeout and result (pass, fail, blocked, not run, unsupported, cancelled).
- **Required jobs are real (ADR-208 decision 5):** no `continue-on-error`, no masked failures, lanes only in allowlisted files.
- **Control-path protection (ADR-207 decision 2):** the controller checks mode, sensor state, local bounds, epoch and deadline independently of any proposal from the optimizer or an operator interface; a fault leads to a protective state, and recovery needs approval.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| No typed receipt separates pass, fail and not run (EC06); CI conclusions are the only record | [`build.yml`](../../.github/workflows/build.yml) has no receipt step | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| Firmware error and redundancy behaviour exists only in sketches that do not build, so it cannot be tested | `#include` targets missing for [`main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) and [`tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| Redundancy management (register entry H10) has no repository owner, so no lane would ever qualify the voter's failover behaviour | `capability-register.md` row H10; `tmr_voter.cpp` | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (see [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#gaps)) |
