# eos-aero: Execution flow

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Entry points

The repository has no root build or test command ([`AGENTS.md`](../../AGENTS.md), "Validation").

| Entry point | Command or call | Defined in |
| --- | --- | --- |
| Dashboard development server | `pnpm dev` (Vite development server, port 3000 or the next free port; loads the six plugins in `vite.config.ts`) | [`AeroSwift/software/web_app/package.json`](../../AeroSwift/software/web_app/package.json) `scripts`; [`vite.config.ts`](../../AeroSwift/software/web_app/vite.config.ts) |
| Dashboard build | `pnpm build` (Vite client build into `dist/public`, then `esbuild server/index.ts --platform=node --packages=external --bundle --format=esm --outdir=dist`) | same |
| Dashboard server | `pnpm start` (`NODE_ENV=production node dist/index.js`, port `PORT` or 3000) | same; [`server/index.ts`](../../AeroSwift/software/web_app/server/index.ts) |
| Dashboard preview | `pnpm preview` (`vite preview --host`) | same |
| Type check and tests | `pnpm check` (`tsc --noEmit`), `pnpm test` (`vitest run`) | same |
| Formatting | `pnpm format` (`prettier --write .`) | same |
| Browser start | `createRoot(document.getElementById("root")!).render(<App />)` | [`client/src/main.tsx`](../../AeroSwift/software/web_app/client/src/main.tsx) |
| Mobile app | `npx expo start` is documented, but no Expo project file exists | [`AeroSwift/README.md`](../../AeroSwift/README.md) section 4.2; [`mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx) |
| Optimizer demo | `python energy_optimizer.py` runs a 10-step cruise loop with 0.1 s sleeps under `if __name__ == "__main__"` | [`AeroSwift-Transit/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py), same in the Personal tree |
| Optimizer tests | `pytest AeroSwift-Personal/software/aeros_ai AeroSwift-Transit/software/aeros_ai` from the repository root | [`README.md`](../../README.md), "Energy optimizer tests"; `build.yml` |
| Firmware | none; `main()` in the sketch cannot be built | [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) |

## Main sequence diagrams

Simulated flight in the dashboard (all inside the browser tab, [`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx)); the full phase graph is in [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#1-web-dashboard-client):

```mermaid
sequenceDiagram
  participant U as Operator
  participant H as Home.tsx
  participant T as TelemetryProvider
  participant K as 1 s interval
  U->>H: click UNLOCK, then ARM
  H->>T: sendControlCommand('ARM')
  T-->>T: refuse if locked, else is_armed=true, phase=PREFLIGHT
  T-->>H: log "Pre-flight check OK" after a fixed 1.5 s timeout
  U->>H: click TAKEOFF
  H->>T: sendControlCommand('TAKEOFF')
  T-->>T: refuse if not armed, else phase=VTOL_TAKEOFF, target SFO or SF
  loop every second
    K->>T: tick
    T-->>T: VTOL_TAKEOFF to 100 m, TRANSITION_UP to 120, CRUISE to target
    T-->>T: TRANSITION_DOWN to 40, VTOL_LAND to 0 m, SHUTDOWN and disarm
  end
  T-->>H: new VehicleState and log lines
```

AS-10 differs in cruise: on arrival it swaps its target between the two built-in vertiport coordinates and keeps cruising. `THERMAL_GLIDE` and `EMERGENCY` exist in the `FlightPhase` type, but the simulation never enters them ([`README.md`](../../README.md), "What is in the repository").

One optimizer step ([`energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py)):

```mermaid
sequenceDiagram
  participant C as Caller (test or demo)
  participant O as EnergyOptimizer
  participant W as WindPredictor
  participant D as ThermalDetector
  C->>O: optimize(state, energy, vertical_speed_ms, motors_active)
  O->>W: update(state.wind_speed_ms)
  W-->>O: one-step forecast
  O->>D: update(vertical_speed_ms, motors_active)
  D-->>O: thermal confirmed after 3 s climb without motors
  O->>O: compute_best_range_speed(state.alt_m), clip to 30 m/s and max cruise
  O->>O: altitude 1500 m if SoC above 30 percent else 800 m
  O->>O: cruise RPM = interp(speed, 20 to max, 800 to 2800), regen if descending
  O-->>C: OptimizationCommand
```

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
    B->>B: checkout, pnpm 10.4.1, Node 24, install --frozen-lockfile, check, test, build
  and job python
    B->>B: checkout, Python 3.12, py_compile, pip install numpy pytest, pytest
  end
  G->>L: pull_request opened, edited, reopened, synchronize
  L->>P: uses reusable workflow, concurrency per PR number
  P-->>G: pass if the PR closes an issue in this repository
```

## Build, test and release flow through the allowlisted workflows

| Workflow file | Trigger | Jobs and steps | On the organisation allowlist |
| --- | --- | --- | --- |
| [`.github/workflows/build.yml`](../../.github/workflows/build.yml) | push to `master`, `pull_request` | `web` (working directory `AeroSwift/software/web_app`): `actions/checkout@v4`, `pnpm/action-setup@v4` (10.4.1), `actions/setup-node@v4` (24, pnpm cache), `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test`, `pnpm build`. `python`: `actions/checkout@v4`, `actions/setup-python@v5` (3.12), `python -m py_compile` on both `energy_optimizer.py` files, `pip install numpy pytest`, `pytest` on both `aeros_ai` folders | No. The allowlist (`governance/workflows.json` in .github) permits `ci.yml`, `pr-policy.yml`, `codeql.yml`, `scorecard.yml`, `scheduled.yml`, `release.yml` and `docs.yml` |
| [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) | `pull_request` (opened, edited, reopened, synchronize) | `policy`, calling `embeddedos-org/.github/.github/workflows/linked-issue-policy.yml@9c70a24...` with `policy_ref` at the same SHA | No (the allowlisted name for this job is `pr-policy.yml`) |

Neither file calls the .github reusable workflow guard or the reusable approval gate. Moving the jobs is tracked in [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38).

**Release:** none. The repository has no tags, no GitHub releases (`git tag` and `gh release list` return nothing, checked 2026-12-15) and no `release.yml`. eos-aero co-owns EI27 (component release-lane conformance).

**Last CI result on this commit:** run 49007639310, "Build", push to master at c4df0d5, conclusion "success" (jobs `web` and `python`).

## Place in the end-to-end flow

The end-to-end flow names eos-aero in no stage; its "Where the flow breaks today" item 29 says domain packages are outside the flow (EI31). Mapping the repository's content onto the stages of `diagrams/00-end-to-end-flow.mmd`:

| Stage (diagram 00 node) | What eos-aero holds today | Status | What the design expects of a domain package |
| --- | --- | --- | --- |
| 1 Intent and discovery (`S1`) | Concept READMEs, white papers, app spec | partial | A product intent envelope (EC01) for a selected function; Journey B for a physical product (ADR-204) |
| 2 Engineering plan (`S2`, `G0`) | None | not implemented | Envelope resolved to an immutable plan and lock; G0 truth gate (inventory, owners, rights) |
| 3 Hardware design and validation (`S3`, `V04`) | BOM CSVs and stack-up notes | not implemented | Board facts registered in ePhysicalAI-PCB-Hardware-Designs with V0 to V4 evidence (ADR-206, EC03) |
| 4 Native build (`S4`) | Web and Python host builds only | partial | Device software built by its native tools under ebuild orchestration (EP4) |
| 5 Verification (`S5`, `EV`) | Host tests in `build.yml` | partial | Typed receipts (EC06), EoSim simulation, then HIL; [`docs/functional-safety.md`](../functional-safety.md) describes a "HIL-via-EoSim" plan with no implementation |
| 6 Composition (`S6`) | Listed in embeddedos-stack `ecosystem.json` | partial | A locked component in a profile (EC08) with commands that apply |
| 7 Release (`S7`, `REL`) | None | not implemented | Release through allowlisted `release.yml` (EC07, EI27) |
| 8 Factory and provisioning (`S8`) | None | not applicable today | Programming and enrolment through eFirmware, eBoot and eSec (EC09) |
| 9 Deploy (`S9`) | None | not applicable today | Device D and gateway G profiles |
| 10 Operate (`S10`) | Browser simulation only | not applicable today | Local control authority and trust zones (ADR-207) |
| 11 Update and recovery (`S11`, `UPD`) | None | not implemented | OTA through eFirmware and eBoot (EC09, EC16), per the adoption map |
| 12 Feedback and change (`S12`) | Issues and the linked-issue policy | partial | Issue to ADR to plan |

Of the three ADR-204 release scopes, the design does not say which one an aerospace domain package uses (EI31 acceptance criterion).

### Build DAG (diagram 05)

| Node in `diagrams/05-build-dag.mmd` | eos-aero counterpart | Status |
| --- | --- | --- |
| `RES` Resolve project + target + exact lock | `pnpm-lock.yaml` for the web app only; no project envelope | partial |
| `HSI` Pinned HSI and board bindings | Stack-up notes with local board names | not implemented |
| `ENV` Pinned host, tools and SDK | Node 24, pnpm 10.4.1, Python 3.12 in `build.yml`; NumPy and pytest unpinned | partial |
| `FW` Firmware native build | Sketches with no build system | not implemented |
| `ML` Model build, optional | Energy model is plain Python, not a model bundle | not applicable |
| `HGG`, `CAD` Hardware generation and exports | None | not implemented |
| `VERIFY` Declared test suites + artifact manifests | vitest and pytest suites; no artifact manifest | partial |
| `REL`, `APPROVE`, `LOCK` | None | not implemented |

### Update and feedback loop (diagram 07)

| Node in `diagrams/07-update-feedback.mmd` | eos-aero counterpart | Status |
| --- | --- | --- |
| `INC`, `ISSUE` Incident or requirement, triage and issue | GitHub issues; every pull request must close one (`linked-issue.yml`) | partial (no org ADR or change-impact step) |
| `PLAN` New immutable plan and lock | None | not implemented |
| `TEST` Build, affected tests and evidence in allowlisted workflows | `build.yml` runs all suites, outside the allowlist, no evidence record | partial |
| `APPROVE` to `COMMIT` and `REC` | No release, distribution, staging or trial boot | not implemented |

### Qualification lanes (diagram 08)

| Node in `diagrams/08-qualification-lanes.mmd` | eos-aero relevance | Status |
| --- | --- | --- |
| `E0` G0: inventory, contracts, ownership, security track EI15, claims EI16 | Claims cleanup ([eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40)); no `CODEOWNERS` | partial |
| `E1` G1 to G2: real device, boot, storage and control | No device | not implemented |
| `E5` G9: profile expansion | Register entries H11 (gate G9) and V1029 (G9, HC0 to HC4) | not implemented |
| `B0`, `B1`, `REL`, `P11`, `B2A`, `B2B`, `B3`, `B4`, `X` | Tool, hardware-scope and research lanes owned by ebuild, ePhysicalAI-PCB-Hardware-Designs, EoStudio, epu and eFPGA | not applicable |

## Current state

Two things execute: a browser-side simulation and two offline Python models, both exercised by CI on push and pull request. CI runs from workflow files outside the allowlist, without the approval gate. There is no release path, no device build and no simulation or HIL run. In the design's flow diagrams eos-aero sits only in stages 1, 4, 5, 6 and 12, each partially.

## Target state (v10.2.1)

- **Allowlisted, gated CI (end-to-end flow conventions, ADR-205 decision 8).** Jobs live in `ci.yml` and `pr-policy.yml`, `ci.yml` calls the workflow guard, and pull-request CI/CD waits for an approving review.
- **Release path (EC07, EI27, ADR-208 maturity floor).** Alpha needs build and host tests in required CI jobs, a complete architecture set and a working release path.
- **Simulation evidence (ADR-208, EC06, EI31).** Any flight-software claim is backed by EoSim simulation receipts first, then hardware receipts; register entry H11 asks for "simulation and hardware evidence; no flight qualification inferred".
- **OTA (EC09, EC16, stage 11).** Device images use the eFirmware and eBoot programming and image-format contracts.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| CI workflow files are outside the organisation allowlist and do not use the workflow guard or approval gate | [`build.yml`](../../.github/workflows/build.yml), [`linked-issue.yml`](../../.github/workflows/linked-issue.yml); .github `governance/workflows.json` | [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38) |
| No release path (EC07): no tags, no releases, no `release.yml` | `git tag` and `gh release list` empty on 2026-12-15 | EI27; [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No firmware build or image, so the adoption action "OTA through eFirmware and eBoot" (EC09, EC16) has nothing to act on | No build file under `AeroSwift*/firmware/`; [`README.md`](../../README.md) row "Flight-control and TMR voter firmware" | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| The "HIL-via-EoSim" plan has no EoSim descriptor, fixture or job | [`docs/functional-safety.md`](../functional-safety.md) section "HIL-via-EoSim story"; no EoSim files in the tree | EI31; [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The end-to-end flow and ADR-204 do not say which stages or release scope a domain package uses | `end-to-end-flow.md` "Owning repos" rows and "Minimum path per release scope" table; break item 29 | EI31; [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The documented mobile start command `npx expo start` has no Expo project to run | [`AeroSwift/README.md`](../../AeroSwift/README.md) section 4.2; no `package.json` or `app.json` under `AeroSwift/software/mobile_app/` | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) (README claims consistent with evidence) |
