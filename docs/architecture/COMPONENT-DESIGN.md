# eos-aero: Component design

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Component table

No `CODEOWNERS` file exists at c4df0d5, so the owner column says "not named" for every component; named owners are open decision OD-7. The "Design home" column gives the [component catalog](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/component-catalog.md) cluster that the organisation design assigns to this kind of part (see [README.md](README.md#design-flow-traceability) for the full traceability table).

| # | Component | Path | Responsibility | Design home (catalog cluster) | Owner |
| --- | --- | --- | --- | --- | --- |
| 1 | Web dashboard client | [`AeroSwift/software/web_app/client/`](../../AeroSwift/software/web_app/client) | Browser control-centre prototype for two simulated vehicles: telemetry simulation, commands, canvas map, event log | Operator UX (gateway UI/eApps); not placed for domain packages | not named |
| 2 | Static web server | [`AeroSwift/software/web_app/server/`](../../AeroSwift/software/web_app/server), [`shared/`](../../AeroSwift/software/web_app/shared) | Serves the built client; template constants | Operator UX | not named |
| 3 | Web build and template configuration | [`vite.config.ts`](../../AeroSwift/software/web_app/vite.config.ts), [`package.json`](../../AeroSwift/software/web_app/package.json), [`template.json`](../../AeroSwift/software/web_app/template.json), [`components.json`](../../AeroSwift/software/web_app/components.json), [`patches/`](../../AeroSwift/software/web_app/patches) | Build, development server, path aliases, template plugins, dependency patch | Build/SDK/CI (consumer) | not named |
| 4 | Mobile companion app | [`AeroSwift/software/mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx) | One React Native screen with local simulated state; not runnable as checked in | Operator UX | not named |
| 5 | Energy optimizer, Personal | [`AeroSwift-Personal/software/aeros_ai/`](../../AeroSwift-Personal/software/aeros_ai) | AS-1/2 wind forecast, thermal detection, best-range speed and cruise RPM model, with pytest suite | Fusion/world model (eos control/eAI) | not named |
| 6 | Energy optimizer, Transit | [`AeroSwift-Transit/software/aeros_ai/`](../../AeroSwift-Transit/software/aeros_ai) | Same model with AS-10 constants and 12 lift motors, with pytest suite | Fusion/world model (eos control/eAI) | not named |
| 7 | Flight-control loop sketch | [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp), byte-identical copy in [`AeroSwift-Personal/firmware/aeros_core/main.cpp`](../../AeroSwift-Personal/firmware/aeros_core/main.cpp) | Illustrates sensor, navigation, fault check, guidance and motor loop; does not compile | Protection/control, BSP/HAL, Drivers (eos) | not named |
| 8 | TMR voter sketch | [`AeroSwift/firmware/fdr/tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp), byte-identical copy in [`AeroSwift-Transit/firmware/fdr/tmr_voter.cpp`](../../AeroSwift-Transit/firmware/fdr/tmr_voter.cpp) | Illustrates pairwise voting over three flight-command sources; does not compile | Register entry H10 (owner "domain safety"); no repository placed | not named |
| 9 | Firmware and software placeholders | `AeroSwift-*/firmware/{aeros_core,ems,fdr,gnc}/.gitkeep`, `AeroSwift-*/software/{ground_station,fleet_manager,mobile_app}/.gitkeep`, `AeroSwift-*/hardware/{antenna,cad}/.gitkeep` | Reserved directories with no content | Fleet/cloud (deferred), Operator UX | not named |
| 10 | Bills of materials | `AeroSwift*/hardware/bom/*.csv` | Draft part lists with costs per vehicle | Board, memory, storage (ePhysicalAI-PCB-Hardware-Designs) | not named |
| 11 | Flight-computer PCB stack-ups | `AeroSwift*/hardware/pcb/flight_computer/*.md` | Layer stack, design rules, key ICs, connector notes for boards AS-FC-001 and AS-T-FC-001 | Board, memory, storage (ePhysicalAI-PCB-Hardware-Designs) | not named |
| 12 | Vehicle concept READMEs | [`AeroSwift/README.md`](../../AeroSwift/README.md), [`AeroSwift/vehicles/`](../../AeroSwift/vehicles), [`AeroSwift-Personal/README.md`](../../AeroSwift-Personal/README.md), [`AeroSwift-Transit/README.md`](../../AeroSwift-Transit/README.md) | Design targets, specifications, roadmap per vehicle | Domain packages (intended use) | not named |
| 13 | White papers and document placeholders | `AeroSwift*/docs/academic/*.md`, `AeroSwift-*/docs/{regulatory,specs}/.gitkeep` | Research drafts; empty regulatory and spec folders | Domain packages | not named |
| 14 | App design specification | [`AeroSwift/docs/specs/app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md) | Target UI and API design for web and mobile apps | Operator UX; conflicts with ADR-207 (see [DATA-FLOW.md](DATA-FLOW.md#gaps)) | not named |
| 15 | Renders | `AeroSwift*/assets/*.png` | Concept and system-architecture images | none (ADR-208 decision 7 evidence store) | not named |
| 16 | Knowledge-base seeds | [`docs/functional-safety.md`](../functional-safety.md), [`docs/silicon-targets.md`](../silicon-targets.md), [`llms.txt`](../../llms.txt), [`llms-full.txt`](../../llms-full.txt) | Safety-case vocabulary, HIL-via-EoSim plan, silicon shortlist, machine-readable index | Domain packages; Simulation/HIL (EoSim) | not named |
| 17 | Wiki pages | [`docs/wiki/`](../wiki) | Generated navigation pages | none | not named |
| 18 | Agent and contributor rules | [`AGENTS.md`](../../AGENTS.md), [`CLAUDE.md`](../../CLAUDE.md), `HANDOFF.md`, `MEMORY.md`, `MODES.md`, `ORCHESTRATION.md`, `QUALITY.md`, `SECURITY-STANDARDS.md`, `TASKS.md`, `TESTING.md`, `VERIFY.md`, [`.ai/`](../../.ai) | Working rules for humans and agents | Build/SDK/CI (.github standards) | not named |
| 19 | CI and pull-request policy | [`.github/`](../../.github) | `build.yml`, `linked-issue.yml`, pull-request template | Build/SDK/CI (.github) | not named |

## Subsystem detail

Each subsection below gives path, responsibility, public interface, internal structure, dependencies, tests and design placement, read from the code at c4df0d5.

### 1. Web dashboard client

- **Path:** [`AeroSwift/software/web_app/client/`](../../AeroSwift/software/web_app/client); entry [`index.html`](../../AeroSwift/software/web_app/client/index.html) and [`src/main.tsx`](../../AeroSwift/software/web_app/client/src/main.tsx).
- **Responsibility:** a single-page "control centre" that simulates two vehicles in the browser and lets an operator send commands to the simulation. The root README states "there is no vehicle link or backend API" ([`README.md`](../../README.md)).
- **Public interface:**
  - Routes (`wouter` `Switch` in [`App.tsx`](../../AeroSwift/software/web_app/client/src/App.tsx)): `/` renders `Home`; `/404` and every other path render `NotFound`.
  - `TelemetryProvider` and `useTelemetry()` ([`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx)): returns `vehicles` (`Record<VehicleModel, VehicleState>`), `selectedModel`, `setSelectedModel`, `activeVehicle`, `sendControlCommand(command: string, params?)` and `logMessages`.
  - Types: `FlightPhase` (nine values: `PREFLIGHT`, `VTOL_TAKEOFF`, `TRANSITION_UP`, `CRUISE`, `THERMAL_GLIDE`, `TRANSITION_DOWN`, `VTOL_LAND`, `EMERGENCY`, `SHUTDOWN`), `VehicleModel` (`"AS-1/2"`, `"AS-10"`), `VehicleState` (21 fields: identity, phase, battery SoC and voltage, solar, motor and regen power, airspeed, altitude, vertical speed, heading, position, target, lock, arm, cabin temperature, wing state).
  - Commands handled by `sendControlCommand`: `LOCK`, `UNLOCK`, `ARM`, `DISARM`, `TAKEOFF`, `RTH`, `EMERGENCY_LAND`, `CLIMATE` (numeric `params.temp`); any other string falls to `default` and is ignored.
  - `ThemeProvider({ defaultTheme, switchable })` and `useTheme()` ([`ThemeContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/ThemeContext.tsx)); hooks `useIsMobile`, `usePersistFn`, `useComposition` ([`hooks/`](../../AeroSwift/software/web_app/client/src/hooks)); `cn()` ([`lib/utils.ts`](../../AeroSwift/software/web_app/client/src/lib/utils.ts)).
- **Internal structure:**
  - Provider order in `App.tsx`: `ErrorBoundary`, `ThemeProvider` (`defaultTheme="dark"`, not switchable), `TelemetryProvider`, `TooltipProvider`, `Toaster`, router.
  - Simulation: a 1 s `setInterval` in `TelemetryProvider`. In `CRUISE`, AS-1/2 moves 0.0002 degree per tick towards its target and starts `TRANSITION_DOWN` within `ARRIVAL_RADIUS_DEG` (0.001); AS-10 moves 0.0003 degree per tick and swaps its target between `SF_COORDS` (37.7749, -122.4194) and `SFO_COORDS` (37.6213, -122.3790). All other airborne phases go through the shared `stepVerticalPhases()`: `VTOL_TAKEOFF` climbs 2.5 m per tick to 100 m, `TRANSITION_UP` gains 5 km/h per tick to 120, `TRANSITION_DOWN` loses 6 per tick to 40, `VTOL_LAND` descends 1.5 m per tick to 0 m, then `SHUTDOWN` and disarm.
  - Initial state: AS-1/2 (`AGL-AS-001`) on the ground in `SHUTDOWN`, locked; AS-10 (`AGL-AS-010`) in `CRUISE` at 1500 m, armed.
  - [`pages/Home.tsx`](../../AeroSwift/software/web_app/client/src/pages/Home.tsx): header with model selector; left column with the hero image, quick specifications, "Primary flight commands" buttons and "Cabin climate control"; centre with `AeroMap` and telemetry metrics; right column with "Energy flow & system monitor" and the log feed. The "Flight computer" row in the system monitor shows the fixed strings "TMR VOTING (3/3)" for AS-10 and "NOMINAL (2/2)" otherwise; they are not derived from any voter.
  - [`components/AeroMap.tsx`](../../AeroSwift/software/web_app/client/src/components/AeroMap.tsx): HTML canvas redrawn with `requestAnimationFrame`, fixed bounds latitude 37.60 to 37.80 and longitude -122.45 to -122.35, resized on `window` `resize`.
  - Of the 53 shadcn/ui files in [`components/ui/`](../../AeroSwift/software/web_app/client/src/components/ui), the application imports four: `button`, `card`, `sonner` and `tooltip` (checked with `rg` at c4df0d5). [`components/Map.tsx`](../../AeroSwift/software/web_app/client/src/components/Map.tsx), [`components/ManusDialog.tsx`](../../AeroSwift/software/web_app/client/src/components/ManusDialog.tsx) and `getLoginUrl()` in [`const.ts`](../../AeroSwift/software/web_app/client/src/const.ts) are template files that nothing in the application imports.
- **Dependencies:** react and react-dom 19.2.1, wouter 3.7.1 (patched), lucide-react 0.453.0, sonner 2.0.7, Tailwind CSS 4.1.14 (versions from [`pnpm-lock.yaml`](../../AeroSwift/software/web_app/pnpm-lock.yaml); see [DEPENDENCY-GRAPH.md](DEPENDENCY-GRAPH.md)).
- **Tests:** four vitest files in [`contexts/`](../../AeroSwift/software/web_app/client/src/contexts), 12 tests: `TelemetryContext.test.ts` (3: emergency landing of each vehicle, AS-10 climb after takeoff), `TelemetryDisarm.test.ts` (4), `TelemetryTakeoff.test.ts` (2), `TelemetryClimate.test.ts` (3). Each file replaces React's hooks with `vi.mock("react")` and drives the 1 s tick with fake timers. CI runs them in job `web` ([`.github/workflows/build.yml`](../../.github/workflows/build.yml)).
- **Design placement:** the catalog's "Operator UX" cluster is homed in "gateway UI/eApps"; the design does not say whether a domain package may carry its own operator interface (gap below).

Simulated flight phases as implemented in `TelemetryContext.tsx` (`THERMAL_GLIDE` and `EMERGENCY` exist in the type but no transition enters them):

```mermaid
stateDiagram-v2
  [*] --> SHUTDOWN: AS-1/2 initial state
  [*] --> CRUISE: AS-10 initial state
  SHUTDOWN --> PREFLIGHT: ARM while unlocked
  PREFLIGHT --> VTOL_TAKEOFF: TAKEOFF while armed
  VTOL_TAKEOFF --> TRANSITION_UP: altitude reaches 100 m
  TRANSITION_UP --> CRUISE: airspeed reaches 120
  CRUISE --> TRANSITION_DOWN: AS-1/2 reaches target
  CRUISE --> CRUISE: AS-10 reaches target and swaps it
  TRANSITION_DOWN --> VTOL_LAND: airspeed falls to 40
  VTOL_LAND --> SHUTDOWN: altitude 0 m, disarmed
  CRUISE --> VTOL_LAND: EMERGENCY_LAND
  TRANSITION_UP --> VTOL_LAND: EMERGENCY_LAND
  VTOL_TAKEOFF --> VTOL_LAND: EMERGENCY_LAND
  PREFLIGHT --> SHUTDOWN: DISARM on the ground
```

### 2. Static web server

- **Path:** [`AeroSwift/software/web_app/server/index.ts`](../../AeroSwift/software/web_app/server/index.ts); [`shared/const.ts`](../../AeroSwift/software/web_app/shared/const.ts).
- **Responsibility:** serve the built client bundle.
- **Public interface:** HTTP on `process.env.PORT` or 3000; static files from `dist/public` (`path.resolve(__dirname, "public")` when `NODE_ENV` is `production`, otherwise `../dist/public`); `app.get("*")` returns `index.html` for client-side routing. `shared/const.ts` exports `COOKIE_NAME = "app_session_id"` and `ONE_YEAR_MS`, used only by the template file `client/src/const.ts`.
- **Internal structure:** one `startServer()` function (Express app plus `http.createServer`), called as `startServer().catch(console.error)`.
- **Dependencies:** express 4.21.2; bundled by esbuild 0.25.10 (`pnpm build`).
- **Tests:** none; CI only builds it (job `web`, step `pnpm build`).

### 3. Web build and template configuration

- **Path:** [`vite.config.ts`](../../AeroSwift/software/web_app/vite.config.ts), [`package.json`](../../AeroSwift/software/web_app/package.json), [`tsconfig.json`](../../AeroSwift/software/web_app/tsconfig.json), [`tsconfig.node.json`](../../AeroSwift/software/web_app/tsconfig.node.json), [`components.json`](../../AeroSwift/software/web_app/components.json), [`template.json`](../../AeroSwift/software/web_app/template.json), [`patches/wouter@3.7.1.patch`](../../AeroSwift/software/web_app/patches/wouter@3.7.1.patch), [`client/public/__manus__/`](../../AeroSwift/software/web_app/client/public/__manus__), [`README.md`](../../AeroSwift/software/web_app/README.md), [`ideas.md`](../../AeroSwift/software/web_app/ideas.md).
- **Responsibility:** build the client and server, run the development server, and carry the scaffolding of the template the app was generated from.
- **Public interface:** `package.json` scripts `dev` (Vite development server), `build` (`vite build` then esbuild of `server/index.ts`), `start`, `preview`, `check` (`tsc --noEmit`), `test` (`vitest run`), `format` (`prettier --write .`). Vite aliases `@` to `client/src`, `@shared` to `shared` and `@assets` to `attached_assets` (a directory that is not in the repository). Build output `dist/public`; development server port 3000 with `strictPort: false`.
- **Internal structure:** `vite.config.ts` registers six plugins: `react()`, `tailwindcss()`, `jsxLocPlugin()`, `vitePluginManusRuntime()`, and two development-only plugins supplied with the template. The development-only plugins act only when the development server runs; whether they stay is part of the template-payload gap below. [`template.json`](../../AeroSwift/software/web_app/template.json) identifies the origin template (`"id": "web-static"`, "Web App (static only)"), and the web app [`README.md`](../../AeroSwift/software/web_app/README.md) is that template's guide ("Web App Template (Static Frontend)"). `package.json` declares 51 dependencies and 22 development dependencies; several (for example `axios`, `streamdown`, `nanoid`) are imported nowhere in `client/src` or `server/` (checked with `rg`).
- **Dependencies:** see [DEPENDENCY-GRAPH.md](DEPENDENCY-GRAPH.md).
- **Tests:** `pnpm check` and `pnpm build` in CI job `web`.
- **Design placement:** none; the template scaffolding has no owner or recorded purpose (gap below).

```mermaid
flowchart LR
  pkg["package.json scripts"] -->|"pnpm dev"| devsrv["Vite dev server :3000"]
  pkg -->|"pnpm build"| vb["vite build"]
  pkg -->|"pnpm build"| esb["esbuild server/index.ts"]
  vb --> pub["dist/public"]
  esb --> idx["dist/index.js"]
  pkg -->|"pnpm start"| idx
  idx -->|"serves"| pub
  devsrv --> p1["react, tailwindcss, jsxLoc, manus-runtime"]
  devsrv --> p2["two development-only template plugins"]
```

### 4. Mobile companion app

- **Path:** [`AeroSwift/software/mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx).
- **Responsibility:** owner-companion screen for AS-1/2 ("Aegis One").
- **Public interface:** `export default function App()`; touch handlers for lock (`setIsLocked`), arm (`handleArmToggle`, refused with an `Alert` while locked), sentry mode and cabin temperature in 0.5 degree steps.
- **Internal structure:** six `useState` values (`isLocked`, `isArmed`, `soc`, `solar`, `cabinTemp`, `sentryActive`); while armed, a 1 s interval lowers SoC by 0.01 and varies solar power around 2800 W. One `StyleSheet.create` block. The hero image is loaded from a remote URL.
- **Dependencies:** `react`, `react-native`, `lucide-react-native` imports; no `package.json`, Expo configuration or lockfile, so versions are undeclared.
- **Tests:** none; not built by CI.

### 5 and 6. Energy optimizer models (Personal and Transit)

- **Paths:** [`AeroSwift-Personal/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Personal/software/aeros_ai/energy_optimizer.py) and [`AeroSwift-Transit/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py). The two files differ only in the docstring vehicle name, the airframe constants, the number of lift motors and the cruise-RPM interpolation end point (`diff` at c4df0d5).
- **Responsibility:** an offline energy model: wind forecast, thermal detection, best-range speed and a cruise RPM target.
- **Public interface:**
  - Dataclasses `AircraftState` (latitude, longitude, altitude, airspeed, heading, roll, pitch, wind speed and direction), `EnergyState` (SoC, voltage, solar, motor and regen power, estimated range) and `OptimizationCommand` (`vtol_rpm_targets`, `cruise_rpm_target`, `regen_mode`, `glide_mode`, `recommended_altitude_m`, `recommended_speed_ms`); enum `FlightMode` (`VTOL_HOVER`, `CRUISE`, `THERMAL_GLIDE`, `DESCENT`).
  - `WindPredictor(alpha=0.3, beta=0.1).update(wind_speed_ms) -> float` and property `forecast_ms` (double exponential smoothing, one-step-ahead forecast).
  - `ThermalDetector.update(vertical_speed_ms, motors_active) -> bool` (`THERMAL_THRESHOLD_MS = 0.5`, `CONFIRMATION_SECS = 3.0`, measured with `time.monotonic()`).
  - `EnergyOptimizer.compute_best_range_speed(altitude_m) -> float` (density `1.225 * exp(-h / 8500)`, Carson factor 1.316, clipped to 30 m/s and `MAX_CRUISE_SPEED_MS`) and `EnergyOptimizer.optimize(state, energy, vertical_speed_ms, motors_active) -> OptimizationCommand`.
  - Constants: Personal `MTOW_KG = 850.0`, `WINGSPAN_M = 8.2`, `WING_AREA_M2 = 12.0`, `MAX_CRUISE_SPEED_MS = 180 / 3.6`, eight lift-motor targets; Transit `MTOW_KG = 4200.0`, `WING_AREA_M2 = 48.0`, aspect ratio from an 18.5 m span, `NUM_VTOL_MOTORS = 12`, `MAX_CRUISE_SPEED_MS = 240 / 3.6`.
- **Internal structure:** `optimize()` updates the wind predictor and thermal detector, computes the best-range speed, picks a recommended altitude (1500 m above 30 % SoC, else 800 m), sets all lift-motor targets to 0, interpolates the cruise RPM between 800 and 2800, and sets `regen_mode` when descending faster than 0.5 m/s. `FlightMode` and the `_mode` attribute are set but not read. A `__main__` block runs a 10-step demo.
- **Dependencies:** NumPy (unpinned) and the standard library.
- **Tests:** [`test_personal_energy_optimizer.py`](../../AeroSwift-Personal/software/aeros_ai/test_personal_energy_optimizer.py) (4 functions, 8 test cases, loads the module by path with `importlib.util`) and [`test_energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/test_energy_optimizer.py) (7 functions, 11 test cases, imports via `sys.path`); 19 cases in total, matching the root README "Last local check". CI job `python` runs both. Open issues on these modules: eos-aero#16, #17, #18, #28, #34, #35.
- **Design placement:** the module docstrings call this "AeroOS AI" running "on the Rockchip RK3588S NPU at 10 Hz". In the catalog, estimators belong to "Fusion/world model" (eos control/eAI, output "estimate/proposal", "no direct output") and admitted models to eAI (EC11). ADR-207 decision 2 lets AI "propose observations or mode requests" only. The output type `OptimizationCommand` carries motor RPM targets and mode flags, with no model version, quality or status field (gap below).

```mermaid
classDiagram
  class EnergyOptimizer {
    +MTOW_KG
    +WING_AREA_M2
    +MAX_CRUISE_SPEED_MS
    +compute_best_range_speed(altitude_m) float
    +optimize(state, energy, vertical_speed_ms, motors_active) OptimizationCommand
  }
  class WindPredictor {
    +alpha
    +beta
    +update(wind_speed_ms) float
    +forecast_ms float
  }
  class ThermalDetector {
    +THERMAL_THRESHOLD_MS
    +CONFIRMATION_SECS
    +update(vertical_speed_ms, motors_active) bool
  }
  class AircraftState
  class EnergyState
  class OptimizationCommand {
    +vtol_rpm_targets
    +cruise_rpm_target
    +regen_mode
    +glide_mode
    +recommended_altitude_m
    +recommended_speed_ms
  }
  EnergyOptimizer --> WindPredictor
  EnergyOptimizer --> ThermalDetector
  EnergyOptimizer ..> AircraftState
  EnergyOptimizer ..> EnergyState
  EnergyOptimizer ..> OptimizationCommand
```

### 7. Flight-control loop sketch

- **Path:** [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) (copy in `AeroSwift-Personal/firmware/aeros_core/main.cpp`, identical by `cmp`).
- **Responsibility:** illustrate the intended flight-control kernel ("AeroOS Core — Real-Time Flight Control Kernel").
- **Public interface:** `int main()` in `namespace aeros`; constants `GNC_LOOP_HZ = 1000`, `AI_OPTIMIZER_HZ = 10`, `TELEMETRY_HZ = 50`, `NUM_VTOL_MOTORS = 8`, `NUM_CRUISE_MOTORS = 2`, `MAX_TILT_ANGLE_DEG = 30.0f`; `enum class FlightPhase : uint8_t` with the same nine phases as the dashboard.
- **Internal structure:** constructs `ImuDriver` (`/dev/spi0`), `GpsDriver` (`/dev/uart2`, 460800 baud, RTK), `LidarDriver` (`/dev/uart3`), `MotorController` (8 lift and 2 cruise motors), `NavigationFilter`, `GuidanceController`, `EnergyManager`, `FaultDetector`, `SafetyMonitor` and a ROS 2 `AerosNode`; runs `safety.run_preflight_checks(...)`; then loops: read sensors, `nav_filter.update`, `fdr.check`, phase `switch` over `guidance.compute_*`, `motors.apply(cmds)`, `ros_node.publish_telemetry(...)`. The header comment names an RK3588S SoC, an STM32H7B3 co-processor with FreeRTOS and ROS 2 Humble.
- **Dependencies:** eleven project headers (`aeros_core/`, `gnc/`, `ems/`, `fdr/`, `drivers/`, `ros2/`), none of which is in the repository; no build file.
- **Tests:** none; cannot be compiled.
- **Design placement:** in the design, control and protection live in eos (catalog "Protection/control"), HAL and drivers in `eos/hal` and `eos/drivers` (ADR-206 decision 3), and device messaging on MQTT through `eos/net` (ADR-207 decision 6). The sketch's two-processor shape matches the baseline hardware diagram (application CPU with NPU, restricted mailbox bridge, control MCU).

```mermaid
flowchart TD
  init["Construct drivers and subsystems"] --> pre{"run_preflight_checks"}
  pre -->|"fail"| alert["publish_alert PREFLIGHT_FAIL, return -1"]
  pre -->|"pass"| read["Read IMU, GPS, lidar"]
  read --> nav["NavigationFilter update"]
  nav --> fdr{"FaultDetector check: critical?"}
  fdr -->|"yes"| emerg["phase EMERGENCY, deploy_emergency_parachute"]
  fdr -->|"no"| guid["GuidanceController per phase"]
  emerg --> guid
  guid --> apply["MotorController apply"]
  apply --> pub["AerosNode publish_telemetry"]
  pub --> read
```

### 8. TMR voter sketch

- **Path:** [`AeroSwift/firmware/fdr/tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) (copy in `AeroSwift-Transit/firmware/fdr/tmr_voter.cpp`, identical by `cmp`).
- **Responsibility:** illustrate voting across three flight-control computers (FCC-A, FCC-B, FCC-C) for AS-10.
- **Public interface:** `aeros::fdr::TmrVoter(FaultLogger&, ParachuteDriver&, AerosNode&)`; `TmrResult vote(const FlightCommand&, const FlightCommand&, const FlightCommand&)`; private `commands_agree(a, b)`. Tolerances `POSITION_TOLERANCE_M = 0.10f`, `ATTITUDE_TOLERANCE_DEG = 0.50f`, `THRUST_TOLERANCE_PCT = 2.00f`, `MAX_SINGLE_FAULTS = 3`.
- **Internal structure:** counts agreeing pairs and returns `TmrStatus::NOMINAL`, `SINGLE_FAULT`, `EMERGENCY_LAND` or `PARACHUTE_DEPLOYED`, logging `FaultCode::FCC_DISAGREEMENT` or `FaultCode::TOTAL_FCC_FAILURE` and publishing alerts (see [ERROR-HANDLING.md](ERROR-HANDLING.md)).
- **Dependencies:** `fdr/tmr_voter.hpp`, `fdr/fault_logger.hpp`, `drivers/parachute_driver.hpp`, `ros2/aeros_node.hpp`; none is in the repository.
- **Tests:** none; cannot be compiled.
- **Design placement:** register entry H10 (eRedundancy, "Failover, voting and health supervision") names the owner "domain safety; hardware and controller design", not a repository, and no backlog item allocates it (gap below). The matching hardware note is the AS-10 stack-up's "Triple Modular Redundancy (TMR) Architecture" section.

### 9. Firmware and software placeholders

- **Paths:** `AeroSwift-Personal/firmware/{ems,fdr,gnc}/.gitkeep`, `AeroSwift-Transit/firmware/{aeros_core,ems,gnc}/.gitkeep`, `AeroSwift-Personal/software/{ground_station,mobile_app}/.gitkeep`, `AeroSwift-Transit/software/{fleet_manager,ground_station}/.gitkeep`, and the hardware placeholders `AeroSwift-Personal/hardware/{antenna,cad}/.gitkeep` and `AeroSwift-Transit/hardware/{antenna,cad}/.gitkeep`.
- **Responsibility:** reserve directories named in the variant READMEs' "Repository Structure" sections. They hold no code, interface or test. The AS-10 fleet manager would sit in the catalog's "Fleet/cloud" cluster, whose home eFleet is deferred.

### 10. Bills of materials

- **Paths:** [`AeroSwift/hardware/bom/bom_personal.csv`](../../AeroSwift/hardware/bom/bom_personal.csv), [`bom_transit.csv`](../../AeroSwift/hardware/bom/bom_transit.csv), [`AeroSwift-Personal/hardware/bom/bom_master.csv`](../../AeroSwift-Personal/hardware/bom/bom_master.csv), [`AeroSwift-Transit/hardware/bom/bom_master.csv`](../../AeroSwift-Transit/hardware/bom/bom_master.csv), [`AeroSwift-Transit/hardware/bom/bom_pcb.csv`](../../AeroSwift-Transit/hardware/bom/bom_pcb.csv).
- **Responsibility:** draft part lists with unit and total cost. Format in [DATA-FLOW.md](DATA-FLOW.md).
- **Internal structure:** the Transit BOM has 23 part rows in the categories Flight Computer, Sensors, Safety, Structure, Communications, Energy, Motor Driver, Propulsion and Power (for example `U1A/B/C`, three RK3588S "TMR Triple Set"), followed by a `TOTAL` row. The `AeroSwift/` copies are byte-identical to the variant `bom_master.csv` files, and `AeroSwift-Transit/hardware/bom/bom_pcb.csv` is byte-identical to the Personal `bom_master.csv` (`cmp` at c4df0d5).
- **Tests:** none; [`AGENTS.md`](../../AGENTS.md) states no automated validation exists for BOM files.
- **Design placement:** register entry HW01 (hardware identity, BOM, errata) belongs to ePhysicalAI-PCB-Hardware-Designs (ADR-206 decision 1).

### 11. Flight-computer PCB stack-ups

- **Paths:** [`AeroSwift-Personal/hardware/pcb/flight_computer/stackup.md`](../../AeroSwift-Personal/hardware/pcb/flight_computer/stackup.md) (board "AS-FC-001", 8 layers, 120 mm by 80 mm), [`AeroSwift-Transit/hardware/pcb/flight_computer/stackup.md`](../../AeroSwift-Transit/hardware/pcb/flight_computer/stackup.md) (board "AS-T-FC-001", 12 layers, 160 mm by 120 mm, one power and ground pair per FCC) and byte-identical copies under `AeroSwift/hardware/pcb/flight_computer/`.
- **Responsibility:** design notes: layer stack, critical design rules, key ICs and placement, connector summary (Personal) or TMR architecture (Transit). No schematic, layout or CAD file exists; `cad/` and `antenna/` directories hold `.gitkeep` only.
- **Design placement:** board facts and board IDs belong to ePhysicalAI-PCB-Hardware-Designs (ADR-206, EI34); the local board names are not hardware-repository board IDs.

### 12. Vehicle concept READMEs

- **Paths:** [`AeroSwift/README.md`](../../AeroSwift/README.md) ("AeroSwift Platform Monorepo"), [`AeroSwift/vehicles/personal/README.md`](../../AeroSwift/vehicles/personal/README.md), [`AeroSwift/vehicles/transit/README.md`](../../AeroSwift/vehicles/transit/README.md), [`AeroSwift-Personal/README.md`](../../AeroSwift-Personal/README.md), [`AeroSwift-Transit/README.md`](../../AeroSwift-Transit/README.md). The `vehicles/` copies differ from the variant READMEs (`diff -q`).
- **Responsibility:** design targets: key specifications, repository structure, technology stack, flight phases, energy system (Personal), "Safety Architecture" and "Fleet Operations" (Transit), "Regulatory Compliance", roadmap and licence.
- **Design placement:** the intended-use input of the "Domain packages" cluster and of register entry H11. Present-tense capability statements are reconciled in [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md).

### 13. White papers and document placeholders

- **Paths:** [`AeroSwift/docs/academic/whitepaper_personal.md`](../../AeroSwift/docs/academic/whitepaper_personal.md) and [`whitepaper_transit.md`](../../AeroSwift/docs/academic/whitepaper_transit.md), byte-identical to `AeroSwift-Personal/docs/academic/whitepaper_draft.md` and `AeroSwift-Transit/docs/academic/whitepaper_transit_draft.md`; `AeroSwift-*/docs/regulatory/.gitkeep` and `AeroSwift-*/docs/specs/.gitkeep`.
- **Responsibility:** research drafts (77 lines each). The regulatory and specification folders are empty.

### 14. App design specification

- **Path:** [`AeroSwift/docs/specs/app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md).
- **Responsibility:** target design for the web "Fleet & Personal Control Center" (section 2), the mobile "Owner Companion App" on React Native and Expo (section 3) and the "API & Communication Architecture" (section 4: WebSocket telemetry and REST control commands through an "AGL API Gateway" over "5G / V2X Sidelink").
- **Reconciliation:** the DISARM interlock in section 2.1 agrees with `sendControlCommand` and `TelemetryDisarm.test.ts`. The map (Mapbox GL or Leaflet), flight planner, fleet view and section 4 have no implementation. Section 4 conflicts with ADR-207 decision 2 and the flow matrix ([DATA-FLOW.md](DATA-FLOW.md#flow-matrix-participation)).

### 15. Renders

- **Paths:** `AeroSwift/assets/{personal_concept,transit_concept,system_architecture}.png`, `AeroSwift-Personal/assets/{concept_render,system_architecture}.png`, `AeroSwift-Transit/assets/{concept_render,system_architecture}.png`: seven files, 30,335,513 bytes, three distinct sizes (`ls -l` at c4df0d5). Referenced from the READMEs; no code reads them.

### 16. Knowledge-base seeds

- **Paths:** [`docs/functional-safety.md`](../functional-safety.md), [`docs/silicon-targets.md`](../silicon-targets.md), [`llms.txt`](../../llms.txt), [`llms-full.txt`](../../llms-full.txt).
- **Responsibility:** `functional-safety.md` fixes the hazard-log format (columns ID, Hazard, Cause, Severity, Mitigation, Verification; local IDs `H-001`, `SR-`, `SWR-`), the traceability chain and the "HIL-via-EoSim story", and states "What is explicitly not claimed". `silicon-targets.md` keeps a shortlist and watchlist and points to the hardware repository's catalog entry `parts/silicon/amd_xqrvc1902.json`. `llms.txt` indexes the two seeds; `llms-full.txt` concatenates them.
- **Design placement:** inputs to register entries H09, H11 and V1029 and to the "Simulation/HIL" cluster (EoSim). The local hazard IDs `H-001` are distinct from the register IDs H01 to H12.

### 17. Wiki pages

- **Path:** [`docs/wiki/`](../wiki) (`Home.md`, `Getting-Started.md`, `Development.md`, `FAQ.md`, `Security.md`, `_Sidebar.md`).
- **Responsibility:** generated navigation; `Home.md` records the inspected commit `14bdc06a8326` and says the source tree is authoritative. Reconciled in [README.md](README.md#in-repository-design-documents).

### 18. Agent and contributor rules

- **Paths:** [`AGENTS.md`](../../AGENTS.md) (scope, the three trees as distinct sources, validation commands) and the files marked `<!-- generated: eos-ai-scaffold -->`: [`CLAUDE.md`](../../CLAUDE.md), [`HANDOFF.md`](../../HANDOFF.md), [`MEMORY.md`](../../MEMORY.md), [`MODES.md`](../../MODES.md), [`ORCHESTRATION.md`](../../ORCHESTRATION.md), [`QUALITY.md`](../../QUALITY.md), [`SECURITY-STANDARDS.md`](../../SECURITY-STANDARDS.md), [`TASKS.md`](../../TASKS.md), [`TESTING.md`](../../TESTING.md), [`VERIFY.md`](../../VERIFY.md) and ten role files in [`.ai/`](../../.ai).
- **Responsibility:** process rules: roles, modes, hand-off, verification states (`PASS`, `FAIL`, `NOT RUN`, `UNKNOWN` in `VERIFY.md`). They describe no runtime component.

### 19. CI and pull-request policy

- **Path:** [`.github/workflows/build.yml`](../../.github/workflows/build.yml), [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml), [`.github/PULL_REQUEST_TEMPLATE.md`](../../.github/PULL_REQUEST_TEMPLATE.md).
- **Responsibility:** host build and tests; linked-issue policy; review checklist. Jobs and steps are in [EXECUTION-FLOW.md](EXECUTION-FLOW.md).

## Public interfaces

| Interface | Defined in | Shape | Crosses a repository boundary |
| --- | --- | --- | --- |
| `useTelemetry()` React hook | `TelemetryContext.tsx` | `vehicles`, `selectedModel`, `setSelectedModel`, `activeVehicle`, `sendControlCommand(command, params?)`, `logMessages` (newest first, 50 kept) | No |
| Control command vocabulary | `TelemetryContext.tsx`, `switch (command)` | `LOCK`, `UNLOCK`, `ARM`, `DISARM`, `TAKEOFF`, `RTH`, `EMERGENCY_LAND`, `CLIMATE` | No (planned to in the app spec, section 4.2) |
| Vehicle state type | `TelemetryContext.tsx` | `VehicleState`, `FlightPhase`, `VehicleModel` | No (planned telemetry JSON in the app spec, section 4.1) |
| HTTP | `server/index.ts` | Static files from `dist/public`; `index.html` for any other GET; port `PORT` or 3000 | No |
| Python optimizer | `energy_optimizer.py` | `EnergyOptimizer.optimize(...) -> OptimizationCommand`; `compute_best_range_speed(altitude_m) -> float` | No |
| C++ voter (sketch) | `tmr_voter.cpp` | `TmrVoter::vote(cmd_a, cmd_b, cmd_c) -> TmrResult` | No |
| C++ main loop (sketch) | `main.cpp` | `int main()`; `FlightPhase`; driver and subsystem classes from absent headers | No |

None of these interfaces is registered as an organisation contract (EC01 to EC19); "domain-package outputs" are listed under EI29 as interfaces with no contract row.

## Component diagram

```mermaid
flowchart TB
  subgraph webapp["AeroSwift/software/web_app"]
    main["main.tsx"] --> app["App.tsx"]
    app --> eb["ErrorBoundary"]
    app --> theme["ThemeContext (dark, fixed)"]
    app --> tel["TelemetryProvider (1 s tick)"]
    app --> router["wouter: / and NotFound"]
    router --> home["pages/Home.tsx"]
    home -->|"useTelemetry()"| tel
    home --> map["components/AeroMap.tsx (canvas)"]
    home --> ui["components/ui: button, card, sonner, tooltip"]
    srv["server/index.ts (Express static)"] -->|"serves dist/public"| app
    vtests["contexts/*.test.ts (12 vitest tests)"] --> tel
    vite["vite.config.ts (6 plugins)"] -.->|"builds"| app
  end
  subgraph mobile["AeroSwift/software/mobile_app"]
    mapp["App.tsx (local state only)"]
  end
  subgraph aeros_ai["aeros_ai, Personal and Transit"]
    opt["EnergyOptimizer"] --> wind["WindPredictor"]
    opt --> therm["ThermalDetector"]
    pyt["pytest: 19 cases"] --> opt
  end
  subgraph firmware["firmware sketches, not buildable"]
    loop["aeros_core main loop"]
    tmr["fdr TmrVoter"]
  end
  subgraph hwdocs["hardware notes"]
    bom["BOM CSVs"]
    stk["Stack-ups AS-FC-001, AS-T-FC-001"]
  end
  subgraph kb["docs"]
    fs["functional-safety.md"]
    si["silicon-targets.md"]
    spec["app_design_spec.md"]
  end
  loop -. "same FlightPhase names" .- tel
  spec -. "target design" .- home
  stk -. "TMR boards" .- tmr
```

## Extension points

- **Vehicle models and phases.** `VehicleModel` and `FlightPhase` are TypeScript union types; a new model needs an entry in the initial state and in the tick in `TelemetryContext.tsx`.
- **Commands.** New commands are new `case` branches in `sendControlCommand`.
- **Airframe constants.** Each `EnergyOptimizer` keeps its constants as class attributes; the tests pin them to the variant README figures.
- **UI.** shadcn/ui components are added under `components/ui/` through [`components.json`](../../AeroSwift/software/web_app/components.json).
- **Dependency patches.** `pnpm.patchedDependencies` applies [`patches/wouter@3.7.1.patch`](../../AeroSwift/software/web_app/patches/wouter@3.7.1.patch); `pnpm.overrides` pins `tailwindcss>nanoid` to 3.3.7.

## Current state

- Only the web dashboard and the two Python models are executable and tested; CI runs both ([`.github/workflows/build.yml`](../../.github/workflows/build.yml)). Of 19 subsystems, five hold executable code (1 to 3, 5, 6); the rest are sketches, placeholders, hardware notes or documents.
- The firmware sketches include headers that are not in the repository and describe an RK3588S plus STM32H7B3 architecture with FreeRTOS and ROS 2 ([`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp)).
- The optimizer docstrings claim NPU execution at 10 Hz, solar forecasting and route optimization; the code contains none of these, so the statements are **not verified**.
- Several files exist twice or three times across `AeroSwift/` and the variant trees (firmware sketches, BOMs, stack-ups, white papers, renders); the README copies differ. [`AGENTS.md`](../../AGENTS.md) asks contributors to treat the three trees as distinct sources.

## Target state (v10.2.1)

- **HAL and drivers in eos (ADR-206, decision 3).** Flight software extends `eos/hal` and `eos/drivers`; no local driver tree.
- **Control path (ADR-207, decision 2).** Sensor, qualified acquisition, deterministic controller, validated output limits and protection, actuator. The energy optimizer may only propose observations or mode requests; the controller checks bounds independently.
- **Device messaging (ADR-207, decision 6).** MQTT 3.1.1 through `eos/net` with the EC10 envelope; status and error with EC17. Whether domain devices must use EC10, EC17 and EC18 is an EI31 acceptance criterion.
- **Scoped domain function (register H11, gate G9).** One specific intended function with hazards, simulation and hardware evidence, and no flight qualification inferred.
- **Interfaces with an owner.** Each component has a named owner (OD-7) and, where it crosses a repository boundary, a contract row (EI29).

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Optimizer docstrings claim NPU execution at 10 Hz, solar forecasting and route optimization that the code does not contain | Module docstrings in both `energy_optimizer.py` files | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) (adoption action "remove unsupported claims") |
| The dashboard shows "TMR VOTING (3/3)" and "NOMINAL (2/2)" as fixed strings, not derived from any voter | [`pages/Home.tsx`](../../AeroSwift/software/web_app/client/src/pages/Home.tsx), "Flight computer" row | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| Firmware sketches assume local drivers, FreeRTOS and ROS 2 telemetry; the design does not say how a domain package's flight software maps onto `eos/hal`, `eos/drivers` and `eos/net` | [`main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) header comment and `#include` list; ADR-206 decision 3; ADR-207 decision 6 | EI31; [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The energy optimizer's output type `OptimizationCommand` carries motor RPM targets and mode flags with no model version, quality or status; ADR-207 decision 2, flow F15 and the catalog's "Fusion/world model" cluster require AI output to be a typed observation or proposal with no authority | `energy_optimizer.py` dataclass `OptimizationCommand` and docstring "Output commands from the AI optimizer"; flow-matrix row F15 | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| Register entry H10 (eRedundancy) names a role ("domain safety; hardware and controller design"), not a repository, and no backlog item allocates it; the TMR voter sketch and the AS-10 triple flight-computer stack-up have no home in the design | `capability-register.md` row H10; [`tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp); [`AeroSwift-Transit/hardware/pcb/flight_computer/stackup.md`](../../AeroSwift-Transit/hardware/pcb/flight_computer/stackup.md) | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The catalog places "Operator UX" in "gateway UI/eApps"; the design does not say whether a domain package may carry its own operator web and mobile apps or must deliver them through eApps or `eos-apid` | `component-catalog.md` rows "Operator UX" and "Domain packages"; [`AeroSwift/software/web_app/`](../../AeroSwift/software/web_app); [`AeroSwift/software/mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx) | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The web app carries template scaffolding with no owner or recorded purpose: `template.json` ("web-static"), the template guide as `web_app/README.md`, template-supplied Vite plugins, `client/public/__manus__/`, unimported `Map.tsx`, `ManusDialog.tsx` and `getLoginUrl()`, 49 of 53 shadcn/ui files unused and declared but unimported packages | [`template.json`](../../AeroSwift/software/web_app/template.json); [`vite.config.ts`](../../AeroSwift/software/web_app/vite.config.ts) `plugins`; `rg` of imports at c4df0d5 | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| Duplicated and diverging copies across `AeroSwift/` and the variant trees, with no marked source; `AeroSwift-Transit/hardware/bom/bom_pcb.csv` is a byte copy of the Personal BOM | `cmp` and `diff -q` at c4df0d5 | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No named component owners | No `CODEOWNERS`; OD-7 | EI01 (OD-7 is recorded at G0 under EI01) |
