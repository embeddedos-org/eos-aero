# eos-aero: Component design

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Component table

No `CODEOWNERS` file exists at c4df0d5, so the owner column says "not named" for every component; named owners are open decision OD-7.

| Component | Path | Responsibility | Owner |
| --- | --- | --- | --- |
| Telemetry simulation | [`AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx) | Holds the state of two simulated vehicles (AS-1/2 and AS-10), advances it on a 1 s interval and applies control commands | not named |
| Dashboard page | [`AeroSwift/software/web_app/client/src/pages/Home.tsx`](../../AeroSwift/software/web_app/client/src/pages/Home.tsx) | Renders telemetry, the command buttons and the log; calls `sendControlCommand` | not named |
| Canvas map | [`AeroSwift/software/web_app/client/src/components/AeroMap.tsx`](../../AeroSwift/software/web_app/client/src/components/AeroMap.tsx) | Draws the active vehicle's position and target on an HTML canvas | not named |
| App shell and routing | [`AeroSwift/software/web_app/client/src/App.tsx`](../../AeroSwift/software/web_app/client/src/App.tsx), [`main.tsx`](../../AeroSwift/software/web_app/client/src/main.tsx) | Error boundary, theme, telemetry provider, `wouter` routes `/` and `/404` | not named |
| Error boundary | [`AeroSwift/software/web_app/client/src/components/ErrorBoundary.tsx`](../../AeroSwift/software/web_app/client/src/components/ErrorBoundary.tsx) | Catches render errors and offers a page reload | not named |
| UI primitives | [`AeroSwift/software/web_app/client/src/components/ui/`](../../AeroSwift/software/web_app/client/src/components/ui) | shadcn/ui components configured by [`components.json`](../../AeroSwift/software/web_app/components.json) | not named |
| Static server | [`AeroSwift/software/web_app/server/index.ts`](../../AeroSwift/software/web_app/server/index.ts) | Express server that serves the built client and returns `index.html` for every other GET path | not named |
| Build configuration | [`AeroSwift/software/web_app/vite.config.ts`](../../AeroSwift/software/web_app/vite.config.ts), [`package.json`](../../AeroSwift/software/web_app/package.json), [`tsconfig.json`](../../AeroSwift/software/web_app/tsconfig.json) | Vite build configuration, path aliases, template-provided Vite plugins, scripts | not named |
| Dashboard tests | [`AeroSwift/software/web_app/client/src/contexts/`](../../AeroSwift/software/web_app/client/src/contexts) (`*.test.ts`) | Four vitest files, 12 tests, covering emergency landing, takeoff destination, disarm rules and the climate command | not named |
| Energy optimizer (Personal) | [`AeroSwift-Personal/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Personal/software/aeros_ai/energy_optimizer.py) | `WindPredictor`, `ThermalDetector`, `EnergyOptimizer` with AS-1/2 airframe constants | not named |
| Energy optimizer (Transit) | [`AeroSwift-Transit/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py) | Same classes with AS-10 constants and 12 lift motors | not named |
| Optimizer tests | [`test_personal_energy_optimizer.py`](../../AeroSwift-Personal/software/aeros_ai/test_personal_energy_optimizer.py), [`test_energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/test_energy_optimizer.py) | pytest suites pinning airframe constants and speed and RPM behaviour | not named |
| Flight-phase main loop (sketch) | [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp), copy in [`AeroSwift-Personal/firmware/aeros_core/main.cpp`](../../AeroSwift-Personal/firmware/aeros_core/main.cpp) | Illustrates a sensor, navigation, fault-check, guidance and motor loop; does not compile | not named |
| TMR voter (sketch) | [`AeroSwift/firmware/fdr/tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp), copy in [`AeroSwift-Transit/firmware/fdr/tmr_voter.cpp`](../../AeroSwift-Transit/firmware/fdr/tmr_voter.cpp) | Illustrates pairwise voting over three flight-command sources; does not compile | not named |
| Mobile companion app | [`AeroSwift/software/mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx) | Single React Native screen file; not runnable as checked in | not named |
| Hardware design notes | `AeroSwift*/hardware/bom/*.csv`, `AeroSwift*/hardware/pcb/flight_computer/*.md` | Draft BOMs and PCB stack-ups | not named |
| Knowledge-base seeds | [`docs/functional-safety.md`](../functional-safety.md), [`docs/silicon-targets.md`](../silicon-targets.md), [`docs/wiki/`](../wiki) | Safety-case vocabulary, silicon shortlist, wiki pages | not named |

Template files that the application does not import at c4df0d5: [`components/Map.tsx`](../../AeroSwift/software/web_app/client/src/components/Map.tsx), [`components/ManusDialog.tsx`](../../AeroSwift/software/web_app/client/src/components/ManusDialog.tsx) and the helpers in [`client/src/const.ts`](../../AeroSwift/software/web_app/client/src/const.ts) (checked with `rg` for imports outside the files themselves).

## Public interfaces

| Interface | Defined in | Shape |
| --- | --- | --- |
| `useTelemetry()` React hook | `TelemetryContext.tsx` | Returns `vehicles`, `selectedModel`, `setSelectedModel`, `activeVehicle`, `sendControlCommand(command, params?)` and `logMessages` (newest first, 50 entries kept) |
| Control commands | `TelemetryContext.tsx`, `switch (command)` | `LOCK`, `UNLOCK`, `ARM`, `DISARM`, `TAKEOFF`, `RTH`, `EMERGENCY_LAND`, `CLIMATE` (with numeric `params.temp`); any other string is ignored |
| Vehicle state type | `TelemetryContext.tsx`, `VehicleState`, `FlightPhase`, `VehicleModel` | Position, energy, motion, lock, arm, cabin temperature and wing state; nine flight phases; models `AS-1/2` and `AS-10` |
| HTTP | `server/index.ts` | Static files from `dist/public`; `index.html` for any other GET path; port from `PORT`, default 3000 |
| Python optimizer | `energy_optimizer.py` | `EnergyOptimizer.optimize(state: AircraftState, energy: EnergyState, vertical_speed_ms, motors_active) -> OptimizationCommand`; `compute_best_range_speed(altitude_m) -> float` (m/s, clipped to 30 m/s and the variant's maximum cruise speed) |
| C++ voter (sketch) | `tmr_voter.cpp` | `TmrVoter::vote(cmd_a, cmd_b, cmd_c) -> TmrResult` with `TmrStatus` values `NOMINAL`, `SINGLE_FAULT`, `EMERGENCY_LAND`, `PARACHUTE_DEPLOYED`; the header `fdr/tmr_voter.hpp` is not in the repository |

None of these interfaces is registered as an organisation contract (EC01 to EC19).

## Component diagram

```mermaid
flowchart TB
  subgraph webapp["AeroSwift/software/web_app"]
    main["main.tsx"] --> app["App.tsx"]
    app --> eb["ErrorBoundary"]
    app --> theme["ThemeContext"]
    app --> tel["TelemetryProvider (simulation, 1 s tick)"]
    app --> router["wouter routes"]
    router --> home["pages/Home.tsx"]
    home -->|"useTelemetry()"| tel
    home --> map["components/AeroMap.tsx (canvas)"]
    home --> ui["components/ui (shadcn)"]
    srv["server/index.ts (Express static)"] -->|"serves dist/public"| app
    tests["contexts/*.test.ts (vitest)"] --> tel
  end
  subgraph aeros_ai["aeros_ai (per variant)"]
    opt["EnergyOptimizer"] --> wind["WindPredictor"]
    opt --> therm["ThermalDetector"]
    pyt["pytest suites"] --> opt
  end
  subgraph firmware["firmware sketches (not buildable)"]
    loop["aeros_core main loop"]
    tmr["fdr TmrVoter"]
  end
```

## Extension points

- **Vehicle models and phases.** `VehicleModel` and `FlightPhase` are TypeScript union types; a new model needs an entry in the initial state and in the simulation tick in `TelemetryContext.tsx`.
- **Commands.** New commands are new `case` branches in `sendControlCommand`.
- **Airframe constants.** Each `EnergyOptimizer` keeps its airframe constants as class attributes; the tests pin them to figures copied from the variant READMEs ([`README.md`](../../README.md), "Energy optimizer").
- **UI.** shadcn/ui components are added under `components/ui/` through [`components.json`](../../AeroSwift/software/web_app/components.json).
- **Dependency patches.** `pnpm.patchedDependencies` in [`package.json`](../../AeroSwift/software/web_app/package.json) applies [`patches/wouter@3.7.1.patch`](../../AeroSwift/software/web_app/patches/wouter@3.7.1.patch).

## Current state

- Only the web dashboard and the two Python models are executable and tested; CI runs both ([`.github/workflows/build.yml`](../../.github/workflows/build.yml)).
- The firmware sketches include headers such as `aeros_core/flight_state_machine.hpp`, `drivers/imu_driver.hpp` and `ros2/aeros_node.hpp` that are not in the repository. The sketch header comment names an RK3588S main SoC, an STM32H7B3 co-processor with FreeRTOS, and ROS 2 middleware ([`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp)).
- The optimizer module docstrings say each module "runs on the Rockchip RK3588S NPU at 10 Hz" and is responsible for "Solar harvest forecasting" and "Route optimization". The code contains no NPU integration, scheduler, solar-forecast function or route function; these statements are **not verified** ([`AeroSwift-Transit/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py)).
- Several files exist twice: the `aeros_core` sketch in `AeroSwift/` and `AeroSwift-Personal/`, the TMR voter in `AeroSwift/` and `AeroSwift-Transit/`, and the variant READMEs in `AeroSwift/vehicles/` and the variant trees, where the README copies differ (`diff -q` at c4df0d5). [`AGENTS.md`](../../AGENTS.md) asks contributors to treat the three trees as distinct sources.

## Target state (v10.2.1)

- **HAL and drivers in eos (ADR-206, decision 3).** Device drivers and HAL code are not created in domain repositories; flight software extends `eos/hal` and `eos/drivers`.
- **Control path (ADR-207, decision 2).** Sensor, qualified acquisition, deterministic controller, validated output limits and protection, actuator. AI (here, the energy optimizer) may only propose observations or mode requests; the controller checks bounds independently.
- **Device messaging (ADR-207, decision 6).** Devices speak MQTT 3.1.1 through `eos/net` with the EC10 envelope; status and error use EC17.
- **Interfaces with an owner.** Each component has a named owner (OD-7) and, where it crosses a repository boundary, an EC contract.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Optimizer docstrings claim NPU execution at 10 Hz, solar forecasting and route optimization that the code does not contain | Module docstrings in both `energy_optimizer.py` files; no corresponding functions | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) (adoption action "remove unsupported claims") |
| Firmware sketches assume local drivers, FreeRTOS and ROS 2 telemetry, while ADR-206 puts HAL and drivers in `eos/hal` and `eos/drivers` and ADR-207 puts device messaging on MQTT through `eos/net` (EC10) | [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) header comment and `#include` list | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| Duplicated and diverging copies across `AeroSwift/` and the variant trees, with no single source | `diff -q` of the variant READMEs reports differences; firmware sketches duplicated byte-for-byte | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No named component owners | No `CODEOWNERS`; OD-7 | EI01 (OD-7 is recorded at G0 under EI01) |
