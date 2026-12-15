# eos-aero: Execution flow

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Entry points

The repository has no root build or test command ([`AGENTS.md`](../../AGENTS.md), "Validation").

| Entry point | Command or call | Defined in |
| --- | --- | --- |
| Dashboard development server | `pnpm dev` (Vite development server, for local development only) | [`AeroSwift/software/web_app/package.json`](../../AeroSwift/software/web_app/package.json) `scripts` |
| Dashboard build | `pnpm build` (Vite client build into `dist/public`, then esbuild of `server/index.ts` into `dist/`) | same |
| Dashboard server | `pnpm start` (`NODE_ENV=production node dist/index.js`, port `PORT` or 3000) | same; [`server/index.ts`](../../AeroSwift/software/web_app/server/index.ts) |
| Type check and tests | `pnpm check` (`tsc --noEmit`), `pnpm test` (`vitest run`) | same |
| Browser start | `createRoot(...).render(<App />)` | [`client/src/main.tsx`](../../AeroSwift/software/web_app/client/src/main.tsx) |
| Optimizer demo | `python energy_optimizer.py` runs a 10-step cruise loop under `if __name__ == "__main__"` | [`AeroSwift-Transit/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py), same in the Personal tree |
| Optimizer tests | `pytest AeroSwift-Personal/software/aeros_ai AeroSwift-Transit/software/aeros_ai` from the repository root | [`README.md`](../../README.md), "Energy optimizer tests" |
| Firmware | none; `main()` in the sketch cannot be built | [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) |

## Main sequence diagrams

Simulated flight in the dashboard (all inside the browser tab, [`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx)):

```mermaid
sequenceDiagram
  participant U as Operator
  participant H as Home.tsx
  participant T as TelemetryProvider
  participant K as 1 s interval
  U->>H: click UNLOCK, then ARM
  H->>T: sendControlCommand('ARM')
  T-->>T: refuse if locked, else is_armed=true, phase=PREFLIGHT
  U->>H: click TAKEOFF
  H->>T: sendControlCommand('TAKEOFF')
  T-->>T: refuse if not armed, else phase=VTOL_TAKEOFF, set target
  loop every second
    K->>T: tick
    T-->>T: VTOL_TAKEOFF to 100 m, TRANSITION_UP to 120, CRUISE to target
    T-->>T: TRANSITION_DOWN to 40, VTOL_LAND to 0 m, SHUTDOWN and disarm
  end
  T-->>H: new VehicleState and log lines
```

AS-10 differs in cruise: on arrival it swaps its target between the two built-in vertiport coordinates and keeps cruising. `THERMAL_GLIDE` and `EMERGENCY` exist in the `FlightPhase` type, but the simulation never enters them ([`README.md`](../../README.md), "What is in the repository").

Build and policy flow in CI:

```mermaid
sequenceDiagram
  participant D as Contributor
  participant G as GitHub
  participant B as build.yml
  participant L as linked-issue.yml
  participant P as .github linked-issue-policy.yml (SHA 9c70a24)
  D->>G: push to master or open PR
  G->>B: trigger (push master, pull_request)
  par job web
    B->>B: pnpm install --frozen-lockfile, check, test, build
  and job python
    B->>B: py_compile, pip install numpy pytest, pytest
  end
  G->>L: pull_request opened, edited, reopened, synchronize
  L->>P: uses reusable workflow
  P-->>G: pass if the PR closes an issue in this repository
```

## Build, test and release flow through the allowlisted workflows

| Workflow file | Trigger | Jobs | On the organisation allowlist |
| --- | --- | --- | --- |
| [`.github/workflows/build.yml`](../../.github/workflows/build.yml) | push to `master`, `pull_request` | `web` (install, type check, vitest, build), `python` (compile, pytest) | No. The allowlist (`governance/workflows.json` in .github) permits `ci.yml`, `pr-policy.yml`, `codeql.yml`, `scorecard.yml`, `scheduled.yml`, `release.yml` and `docs.yml` |
| [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) | `pull_request` (opened, edited, reopened, synchronize) | `policy`, calling the .github reusable workflow | No (the allowlisted name for this job is `pr-policy.yml`) |

Neither file calls the .github reusable workflow guard or the reusable approval gate. Moving the jobs is tracked in [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38).

**Release:** none. The repository has no tags, no GitHub releases (`git tag` and `gh release list` return nothing, checked 2026-12-15) and no `release.yml`.

**Last CI result on this commit:** run 49007639310, "Build", push to master at c4df0d5, conclusion "success" (jobs `web` and `python`).

## Place in the end-to-end flow

The end-to-end flow names eos-aero in no stage. Mapping its content onto the stages, as a proposal:

| Stage | What eos-aero holds today | What the design expects of a domain package |
| --- | --- | --- |
| 1 Intent and discovery | Concept READMEs, white papers, app spec | A product intent envelope (EC01) for the selected function; Journey B for a physical product (ADR-204) |
| 3 Hardware design and validation | BOM CSVs and stack-up notes | Board facts registered in ePhysicalAI-PCB-Hardware-Designs with V0 to V4 evidence (ADR-206, EC03) |
| 4 Native build | Web and Python builds only | Device software built by its native tools under ebuild orchestration (EP4); none exists |
| 5 Verification | Host tests in `build.yml` | Typed receipts (EC06), EoSim simulation, then HIL; [`docs/functional-safety.md`](../functional-safety.md) describes a "HIL-via-EoSim" plan that has no implementation in this repository |
| 7 Release | None | A release through allowlisted `release.yml` (EC07) |
| 11 Update and recovery | None | OTA through eFirmware and eBoot (EC09, EC16), per the adoption map |
| 12 Feedback and change | Issues and the linked-issue policy | Issue to ADR to plan |

Stages 2, 6, 8, 9 and 10 have no counterpart in the repository. Of the three ADR-204 release scopes, the design does not say which one an aerospace domain package uses.

## Current state

Two things execute: a browser-side simulation and two offline Python models, both exercised by CI on push and pull request. CI runs from workflow files outside the allowlist, without the approval gate. There is no release path, no device build and no simulation or HIL run.

## Target state (v10.2.1)

- **Allowlisted, gated CI (end-to-end flow conventions, ADR-205 decision 8).** Jobs live in `ci.yml` and `pr-policy.yml`, `ci.yml` calls the workflow guard, and pull-request CI/CD waits for an approving review.
- **Release path (EC07, ADR-208 maturity floor).** Alpha needs build and host tests in required CI jobs, a complete architecture set and a working release path.
- **Simulation evidence (ADR-208, EC06).** Any flight-software claim is backed by EoSim simulation receipts first, then hardware receipts; register entry H11 asks for "simulation and hardware evidence; no flight qualification inferred".
- **OTA (EC09, EC16, stage 11).** Device images use the eFirmware and eBoot programming and image-format contracts.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| CI workflow files are outside the organisation allowlist and do not use the workflow guard or approval gate | [`build.yml`](../../.github/workflows/build.yml), [`linked-issue.yml`](../../.github/workflows/linked-issue.yml); .github `governance/workflows.json` | [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38) |
| No release path (EC07): no tags, no releases, no `release.yml` | `git tag` and `gh release list` empty on 2026-12-15 | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No firmware build or image, so the adoption action "OTA through eFirmware and eBoot" (EC09, EC16) has nothing to act on | No build file under `AeroSwift*/firmware/`; [`README.md`](../../README.md) row "Flight-control and TMR voter firmware" | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| The "HIL-via-EoSim" plan has no EoSim descriptor, fixture or job | [`docs/functional-safety.md`](../functional-safety.md) section "HIL-via-EoSim story"; no EoSim files in the tree | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The end-to-end flow and ADR-204 do not say which stages or release scope a domain package uses | `end-to-end-flow.md` "Owning repos" rows and "Minimum path per release scope" table | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
