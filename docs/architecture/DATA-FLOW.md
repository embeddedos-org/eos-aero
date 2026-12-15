# eos-aero: Data flow

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Data objects and formats

No data object in this repository crosses a repository boundary, so none carries an EC contract ID at c4df0d5.

| Object | Format | Producer | Consumer | Defined in |
| --- | --- | --- | --- | --- |
| Vehicle state | In-memory TypeScript object `VehicleState`, one per model | Telemetry simulation (1 s tick) and command handler | Dashboard page, canvas map | [`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx) |
| Control command | String plus optional `params` object | Dashboard buttons and climate control | Command handler `sendControlCommand` | [`Home.tsx`](../../AeroSwift/software/web_app/client/src/pages/Home.tsx), `TelemetryContext.tsx` |
| Event log | In-memory array of strings, newest first, at most 50 entries | Simulation and command handler (`addLog`) | Dashboard log panel | `TelemetryContext.tsx` |
| Aircraft and energy state | Python dataclasses `AircraftState`, `EnergyState` | Caller (tests or the module's `__main__` demo) | `EnergyOptimizer.optimize` | [`energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py) |
| Optimization command | Python dataclass `OptimizationCommand` (lift-motor RPM list, cruise RPM, regen and glide flags, recommended altitude and speed) | `EnergyOptimizer.optimize` | Caller only; no consumer in flight software | `energy_optimizer.py` |
| Bill of materials | CSV with columns `Reference, Description, Manufacturer, MPN, Quantity, Unit, Unit_Cost_USD, Total_Cost_USD, Category, Notes` | Hand-authored | Readers | [`AeroSwift/hardware/bom/bom_personal.csv`](../../AeroSwift/hardware/bom/bom_personal.csv), [`bom_transit.csv`](../../AeroSwift/hardware/bom/bom_transit.csv) and variant copies |
| PCB stack-up | Markdown tables | Hand-authored | Readers | [`AeroSwift/hardware/pcb/flight_computer/`](../../AeroSwift/hardware/pcb/flight_computer) and variant copies |
| Flight command and TMR result (sketch) | C++ structs `FlightCommand`, `TmrResult` declared in headers that are not in the repository | Sketch only | Sketch only | [`tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) |

The app design spec describes a different flow: telemetry streamed from a flight computer over a WebSocket and commands sent as REST calls through an "API Gateway" with OAuth2 ([`AeroSwift/docs/specs/app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md), section 4). The dashboard contains no network client for this; its telemetry is generated in the browser, and the root README says "there is no vehicle link or backend API" ([`README.md`](../../README.md)). The simulated log is seeded with the lines "AeroOS API Gateway connected." and "Authenticated as AmericanGroupLLC Owner." (`TelemetryContext.tsx`), which describe a connection that does not exist.

## Flow diagram

```mermaid
flowchart LR
  user["Operator in browser"] -->|"button click"| home["Home.tsx"]
  home -->|"sendControlCommand(cmd, params)"| handler["Command handler"]
  handler -->|"update"| state[("VehicleState x2 (memory)")]
  tick["1 s interval tick"] -->|"advance phases"| state
  handler -->|"addLog"| log[("Event log, 50 entries (memory)")]
  tick -->|"addLog"| log
  state --> home
  state --> map["AeroMap canvas"]
  log --> home
  subgraph python["aeros_ai (offline model)"]
    inputs["AircraftState, EnergyState"] --> opt["EnergyOptimizer.optimize"]
    opt --> cmd["OptimizationCommand"]
  end
  ci["GitHub Actions build.yml"] -->|"pass or fail, job logs"| gh["GitHub run record"]
```

## Persistence

- **Dashboard:** none. Vehicle state and the log live in React state and reset on reload. `ThemeProvider` writes to `localStorage` only when `switchable` is set, and [`App.tsx`](../../AeroSwift/software/web_app/client/src/App.tsx) does not set it.
- **Python models:** none. `WindPredictor` keeps an in-memory history list.
- **Repository content:** BOMs, stack-ups, concept documents and seven PNG renders (about 29 MB in total, in `AeroSwift/assets/`, `AeroSwift-Personal/assets/` and `AeroSwift-Transit/assets/`; three byte sizes repeat across the trees, measured with `ls -la` at c4df0d5) are committed to Git.
- **CI:** [`.github/workflows/build.yml`](../../.github/workflows/build.yml) uploads no artifacts; the only record is the GitHub Actions run and its logs.

## Provenance and evidence records produced

- **ADR-205 and ADR-208 records:** none. CI produces a job conclusion and logs, not a typed receipt with native exit status, execution completeness, timeout class, tool versions and artifact digests (EC06 fields).
- **Last local check:** the root README records one manual run on 2026-12-11 (12 vitest tests and 19 pytest tests passed) ([`README.md`](../../README.md), "Last local check"). That is a hand-written note, not a receipt.
- **CI run on this commit:** GitHub Actions run 49007639310 (workflow "Build", push to master, head c4df0d5) concluded "success" with jobs `web` and `python` both "success" (checked with `gh run view` on 2026-12-15). This is host-test evidence only; it says nothing about simulation, hardware or qualification (ADR-208, decision 1).

## Current state

Data stays inside one process: the browser tab for the dashboard, the Python interpreter for the optimizer. Nothing is persisted, exchanged with another repository or signed. Concept documents describe gateways, WebSocket streams, fleet APIs and ROS 2 telemetry that are not implemented.

## Target state (v10.2.1)

- **Typed evidence (ADR-208, EC06).** Each test and simulation run that is used as evidence produces a receipt with the EC06 fields, for an exact target, operation and artifact; a timeout, skip or stub is never a pass.
- **Evidence store (ADR-208, decision 7).** The repository names its evidence store, retention and owner; uploads are conditional, retention is bounded and large media are not committed to Git.
- **Device data (ADR-207, EC10, EC17, EC18).** If eos-aero ever produces device telemetry, it uses the EC10 observation envelope, EC17 status and error and EC18 time and counter, through `eos/net`.
- **Hardware data (ADR-206, EC03, EC04).** BOMs and stack-ups become hardware-repository records with board IDs; eos-aero references them instead of keeping its own copies.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| App design spec and the simulated log describe an API gateway, authenticated session and WebSocket telemetry that the dashboard does not have | [`AeroSwift/docs/specs/app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md) section 4; seeded log lines in `TelemetryContext.tsx` | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) (adoption action "remove unsupported claims") |
| No typed test receipt (EC06) and no named evidence store, retention or owner | [`.github/workflows/build.yml`](../../.github/workflows/build.yml) has no receipt step and no artifact upload | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| About 29 MB of PNG renders committed, partly duplicated across trees | `AeroSwift*/assets/*.png` sizes at c4df0d5; ADR-208 decision 7 | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No contract row names eos-aero, so the formats of a domain package's envelope (EC01) and receipts (EC06, "domain owners") are undefined for it | `contract-index.csv` rows EC01 and EC06; no `build.yaml`, `eos.yaml` or `project.yaml` in the repository | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
