# eos-aero: Data flow

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Data objects and formats

No data object in this repository crosses a repository boundary at c4df0d5, so none carries an EC contract ID. The contract index lists "domain-package outputs" among the interfaces with no row (EI29).

| Object | Format | Producer | Consumer | Defined in |
| --- | --- | --- | --- | --- |
| Vehicle state | In-memory TypeScript object `VehicleState` (21 fields), one per `VehicleModel` | Telemetry simulation (1 s tick) and command handler | `Home.tsx`, `AeroMap.tsx` | [`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx) |
| Control command | String (`LOCK`, `UNLOCK`, `ARM`, `DISARM`, `TAKEOFF`, `RTH`, `EMERGENCY_LAND`, `CLIMATE`) plus optional `params` object (`{ temp: number }` for `CLIMATE`) | Dashboard buttons and climate slider | `sendControlCommand` | [`Home.tsx`](../../AeroSwift/software/web_app/client/src/pages/Home.tsx), `TelemetryContext.tsx` |
| Event log | In-memory array of strings `[<local time>] <message>`, newest first, at most 50 | `addLog` in the simulation and command handler | Dashboard log panel | `TelemetryContext.tsx` |
| Mobile app state | Six React Native `useState` values | Touch handlers and a 1 s interval | The same screen | [`mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx) |
| Aircraft and energy state | Python dataclasses `AircraftState` (9 fields), `EnergyState` (6 fields) | Caller (tests or the `__main__` demo) | `EnergyOptimizer.optimize` | [`energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py) |
| Optimization command | Python dataclass `OptimizationCommand` (lift-motor RPM list of 8 or 12, cruise RPM, regen and glide flags, recommended altitude and speed) | `EnergyOptimizer.optimize` | Caller only; no consumer in flight software | `energy_optimizer.py` |
| Wind history | Python `list[float]` inside `WindPredictor` | `WindPredictor.update` | Not read back | `energy_optimizer.py` |
| Flight command and TMR result (sketch) | C++ structs `FlightCommand` (target latitude, longitude, roll, pitch, yaw, `motor_thrust_pct` array) and `TmrResult` (`command`, `status`, `faulty_fcc`), declared in headers that are not in the repository | Sketch only | Sketch only | [`tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) |
| Telemetry message (planned) | JSON object with `timestamp`, `vehicle_id`, `model`, `status`, `gps`, `telemetry`, `energy` over WebSocket | Not implemented | Not implemented | [`app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md) section 4.1 |
| Bill of materials | CSV with columns `Reference, Description, Manufacturer, MPN, Quantity, Unit, Unit_Cost_USD, Total_Cost_USD, Category, Notes` and a closing `TOTAL` row | Hand-authored | Readers | [`AeroSwift/hardware/bom/`](../../AeroSwift/hardware/bom) and variant `hardware/bom/` folders |
| PCB stack-up | Markdown tables (layer, name, type, material, thickness, notes) with a board header (`AS-FC-001`, `AS-T-FC-001`, revision A) | Hand-authored | Readers | [`AeroSwift/hardware/pcb/flight_computer/`](../../AeroSwift/hardware/pcb/flight_computer) and variant copies |
| Hazard-log row (format only) | Markdown table: ID, Hazard, Cause, Severity, Mitigation (requirement IDs), Verification | Not yet populated | Not yet populated | [`docs/functional-safety.md`](../functional-safety.md) |
| Template build stamp | JSON `{ "timestamp", "version" }` | Template tooling | Not read by the app | [`client/public/__manus__/version.json`](../../AeroSwift/software/web_app/client/public/__manus__/version.json) |

The app design spec describes a different flow: telemetry streamed from a flight computer over a WebSocket and commands sent as REST calls through an "API Gateway" with OAuth2 ([`app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md), section 4). The dashboard contains no network client; its telemetry is generated in the browser, and the root README says "there is no vehicle link or backend API" ([`README.md`](../../README.md)). The simulated log is seeded with "AeroOS API Gateway connected." and "Authenticated as AmericanGroupLLC Owner." (`TelemetryContext.tsx`), which describe a connection that does not exist.

## Flow diagram

Current state:

```mermaid
flowchart LR
  user["Operator in browser"] -->|"button click"| home["Home.tsx"]
  home -->|"sendControlCommand(cmd, params)"| handler["Command handler"]
  handler -->|"update"| state[("VehicleState x2, memory")]
  tick["1 s interval tick"] -->|"advance phases"| state
  handler -->|"addLog"| log[("Event log, 50 entries, memory")]
  tick -->|"addLog"| log
  state --> home
  state --> map["AeroMap canvas"]
  log --> home
  subgraph python["aeros_ai, offline model"]
    inputs["AircraftState, EnergyState"] --> opt["EnergyOptimizer.optimize"]
    opt --> cmd["OptimizationCommand"]
  end
  ci["GitHub Actions build.yml"] -->|"pass or fail, job logs"| gh["GitHub run record"]
```

Target (from ADR-207, diagram `06-runtime` and the flow matrix; nothing below exists in eos-aero today):

```mermaid
flowchart LR
  subgraph z0["Z0 device: AeroSwift flight controller on eos"]
    cap["Capture"] -->|"flow F01"| ctl["Deterministic controller"]
    ctl -->|"flow F02"| drv["Output driver"]
    prot["Protection"] -->|"flow F03"| drv
  end
  subgraph z3["Z3 model worker"]
    eo["Energy model"]
  end
  subgraph z2["Z2 gateway services"]
    brk["Broker or eventd"]
    api["Operator API"]
    devd["deviced"]
  end
  trust["Z1 trustd"]
  cap -->|"flow F04"| eo
  eo -->|"flow F15: observation, no authority"| brk
  ctl -->|"flow F05"| brk
  api -->|"flow F06"| trust
  api -->|"flow F08"| devd
  devd -->|"flow F09"| ctl
  ctl -->|"flow F10"| devd
  ui["Dashboard or mobile app"] --> api
```

## Flow-matrix participation

The baseline [flow matrix](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/flow-matrix.csv) defines flows F01 to F34 between zones Z0 to Z6. No flow names eos-aero, and no code in the repository implements any flow. The table lists the flows that the repository's subsystems describe or would need, with the authority and negative acceptance the matrix requires. Forbidden flows F28 to F34 are in [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md#controls-the-design-requires).

| Flow | Source to destination | Required authority or constraint | Negative acceptance | eos-aero part | Status |
| --- | --- | --- | --- | --- | --- |
| flow F01 | Z0 capture to Z0 control | validated sample, calibration, clock | reject invalid or stale; protective fallback | Sensor reads and `nav_filter.update` in [`main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) | not implemented (sketch does not compile) |
| flow F02 | Z0 control to Z0 output driver | single output owner; limits and protection | deny other bus masters; watchdog or fault test | `motors.apply(cmds)` in `main.cpp` | not implemented |
| flow F03 | Z0 protection to Z0 output stage | function-specific protection and override | common-cause and stop or fallback test | `deploy_emergency_parachute()` in `main.cpp`; `chute_.deploy()` in [`tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) | not implemented |
| flow F04 | Z0 capture to Z3 inference worker | scope, lifetime, no write to controller memory | deny invalid handles and stale completion | `AircraftState` and `EnergyState` inputs of the energy optimizer | not implemented (offline model, caller-supplied inputs) |
| flow F14 | Z2 aid manager to Z3 model worker | admitted model, bounded buffer and deadline | unsupported backend, invalid buffer, timeout | Docstring "runs on the Rockchip RK3588S NPU at 10 Hz" | not implemented; no model admission (eAI, EC11) |
| flow F15 | Z3 model worker to Z2 aid or eventd | model and version, quality, status, no authority | mock or invalid output rejected | `OptimizationCommand` | not implemented; the output type is a motor command, not an observation (gap below) |
| flow F05 | Z0 device publisher to Z2 broker or eventd | ACL, schema, epoch, freshness | broker loss, duplicate, malformed event | `ros_node.publish_telemetry(...)` at `TELEMETRY_HZ = 50` in `main.cpp`; WebSocket telemetry in the app spec section 4.1 | not implemented; the sketch names ROS 2, not MQTT through `eos/net` (ADR-207 decision 6) |
| flow F06 | Z2 operator API to Z1 trustd | verified user, operation and target scope | wrong role, expired approval | Seeded log line "Authenticated as AmericanGroupLLC Owner." | not implemented |
| flow F08 | Z2 operator API or workflowd to Z2 deviced | current decision and allowed operation | reject unauthorized or expired request | Dashboard command vocabulary; app spec section 4.2 | not implemented (commands act on the browser simulation only) |
| flow F09 | Z2 deviced to Z0 controller ingress | receiver auth, epoch, lease, expected mode and limits | wrong sender or epoch, replay, stale, out of bounds | none | not implemented |
| flow F10 | Z0 controller to Z2 deviced | request ID, epoch, actual status and feedback | unknown after reboot, reconcile actual state | Dashboard log lines stand in for results | not implemented |
| flow F18 to flow F21 | Z1 operator, Z6 artifact service, Z4 updated and Z0 boot path | exact manifest and maintenance role; verified digest and trust epoch; independent verification; actual slot and health result | ordinary workflow cannot activate; wrong signer; interruption; reconcile then recover | Adoption action "OTA through eFirmware and eBoot" | not implemented (no image) |
| flow F22 | Z6 fleet to Z2 local management | site identity, version, no physical authority | cross-site denied, partition reconciliation | AS-10 "Fleet Operations" in [`AeroSwift-Transit/README.md`](../../AeroSwift-Transit/README.md); [`fleet_manager/.gitkeep`](../../AeroSwift-Transit/software/fleet_manager/.gitkeep) | not implemented |
| flow F23 | Z2 site exporter to Z6 fleet | redacted approved summaries, bounded queues | WAN outage and tenant leakage | Same | not implemented |
| flow F24 | Z5 CI to Z5 independent signer | source digest, tests, role separation | unapproved candidate rejected; no key export | [`build.yml`](../../.github/workflows/build.yml) produces no candidate | not implemented (EI27) |
| flow F25 | Z5 independent signer to Z6 artifact service | signed manifest and actual artifact digest | consumer verification failure | none | not implemented (EI27) |
| flow F27 | Z4 factory role to Z1 enrolment | device identity, approved lifecycle state, audit | duplicate or unauthorized enrolment | none | not applicable today (no hardware is built) |
| flow F07, F11, F12, F13, F16, F17, F26 | Gateway workflow, state, agent, media, audit and enterprise flows | as in the matrix | as in the matrix | none | not applicable (the design gives these to gateway, eDB, eFlow, eVera and enterprise owners) |

## Persistence

- **Dashboard:** none. Vehicle state and the log live in React state and reset on reload. `ThemeProvider` writes to `localStorage` only when `switchable` is set, and [`App.tsx`](../../AeroSwift/software/web_app/client/src/App.tsx) does not set it.
- **Development server:** local developer files only; none are committed ([`AeroSwift/.gitignore`](../../AeroSwift/.gitignore)).
- **Python models:** none. `WindPredictor` keeps an in-memory history list.
- **Repository content:** BOMs, stack-ups, concept documents and seven PNG renders (30,335,513 bytes in total in `AeroSwift/assets/`, `AeroSwift-Personal/assets/` and `AeroSwift-Transit/assets/`; three distinct sizes, so four files repeat content by size, measured with `ls -l` at c4df0d5) are committed to Git.
- **CI:** [`.github/workflows/build.yml`](../../.github/workflows/build.yml) uploads no artifacts; the only record is the GitHub Actions run and its logs.

## Provenance and evidence records produced

- **ADR-205 and ADR-208 records:** none. CI produces a job conclusion and logs, not a typed receipt with native exit status, execution completeness, timeout class, tool versions and artifact digests (EC06 fields).
- **Evidence store:** none named (ADR-208 decision 7).
- **Last local check:** the root README records one manual run on 2026-12-11 (12 vitest tests and 19 pytest tests passed) ([`README.md`](../../README.md), "Last local check"). That is a hand-written note, not a receipt.
- **CI run on this commit:** GitHub Actions run 49007639310 (workflow "Build", push to master, head c4df0d5) concluded "success" with jobs `web` and `python` both "success" (checked with `gh run view` on 2026-12-15). This is host-test evidence only; it says nothing about simulation, hardware or qualification (ADR-208, decision 1).

## Current state

Data stays inside one process: the browser tab for the dashboard, the Python interpreter for the optimizer. Nothing is persisted outside the development server's ignored log folder, exchanged with another repository or signed. Concept documents describe gateways, WebSocket streams, fleet APIs and ROS 2 telemetry that are not implemented, and no flow-matrix flow has an implementation.

## Target state (v10.2.1)

- **Typed evidence (ADR-208, EC06).** Each test and simulation run used as evidence produces a receipt with the EC06 fields, for an exact target, operation and artifact; a timeout, skip or stub is never a pass.
- **Evidence store (ADR-208, decision 7).** The repository names its evidence store, retention and owner; uploads are conditional and large media are not committed to Git.
- **Device data (ADR-207, EC10, EC17, EC18).** If eos-aero produces device telemetry, it uses the EC10 envelope, EC17 status and error and EC18 time and counter through `eos/net` (flow F05); EI31 decides whether domain devices must.
- **Operator requests (ADR-207 decision 2).** A remote command reaches the controller only through flows F06, F08 and F09, with receiver-side checks; flows F28, F32 and F34 are denied.
- **AI output (ADR-207 decision 2, flow F15).** The energy model emits typed observations or mode requests with model version, quality and status, and no authority.
- **Hardware data (ADR-206, EC03, EC04).** BOMs and stack-ups become hardware-repository records with board IDs (EI34); eos-aero references them.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| App design spec section 4 routes vehicle control commands (arm, takeoff, waypoint, tele-operation) from the web and mobile apps through a remote vendor API gateway ("AmericanGroupLLC API Gateway") over 5G or V2X to the flight computer; ADR-207 decision 2 and the flow matrix require remote requests to reach the controller only through a local device service with a policy decision and receiver-side checks (flows F06, F08, F09) and list flow F32 (cloud to actuator) and flow F34 as forbidden | [`app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md) sections 3.1 and 4; flow-matrix rows F06, F08, F09, F22, F32, F34 | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The energy optimizer's output type is a motor command, not a flow F15 observation (model version, quality, status, no authority) | `OptimizationCommand` in both `energy_optimizer.py` files | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (see [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#gaps)) |
| App design spec and the simulated log describe an API gateway, authenticated session and WebSocket telemetry that the dashboard does not have | [`app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md) section 4; seeded log lines in `TelemetryContext.tsx` | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) (adoption action "remove unsupported claims") |
| No typed test receipt (EC06) and no named evidence store, retention or owner | [`.github/workflows/build.yml`](../../.github/workflows/build.yml) has no receipt step and no artifact upload | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| About 30 MB of PNG renders committed, partly duplicated across trees | `AeroSwift*/assets/*.png` sizes at c4df0d5; ADR-208 decision 7 | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No contract row covers domain-package outputs (command vocabulary, vehicle state, planned telemetry JSON), and the envelope (EC01) and receipt (EC06) obligations of a domain package are undefined | `contract-index.csv`; no `build.yaml`, `eos.yaml` or `project.yaml` in the repository | EI29; EI31; [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
