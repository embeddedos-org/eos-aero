# AeroSwift web dashboard

A React dashboard for the AeroSwift concept vehicles, AS-1/2 (Personal) and
AS-10 (Transit). **All telemetry is simulated in the browser.** There is no
vehicle link, backend API or login.

## Commands

Requires Node.js and pnpm (the version is pinned in `package.json`).

```bash
pnpm install --frozen-lockfile
pnpm dev      # dev server on port 3000, or the next free port
pnpm check    # TypeScript type-check
pnpm test     # vitest suites
pnpm build    # client into dist/public, server into dist/index.js
pnpm start    # serve the build on port 3000 (override with PORT)
```

`pnpm dev` listens on all network interfaces (`vite --host`). Use it only on a
network you trust.

## Layout

| Path | Contents |
|------|----------|
| `client/src/contexts/TelemetryContext.tsx` | Flight simulation and command handling |
| `client/src/pages/Home.tsx` | The dashboard page |
| `client/src/components/AeroMap.tsx` | Canvas map |
| `client/src/components/ui/` | shadcn/ui components; the dashboard uses only some of them |
| `client/src/index.css` | Theme tokens |
| `server/index.ts` | Express server for the built files |

## Simulation

`TelemetryProvider` steps both vehicles once per second. AS-1/2 starts shut
down at SF. AS-10 starts in cruise and shuttles between SF and SFO.
Unlock, arm and take off to fly AS-1/2:

`SHUTDOWN` → `PREFLIGHT` → `VTOL_TAKEOFF` → `TRANSITION_UP` → `CRUISE` →
`TRANSITION_DOWN` → `VTOL_LAND` → `SHUTDOWN`

`THERMAL_GLIDE` and `EMERGENCY` exist in the type, but the simulation never
enters them.

## Tests

Tests sit next to the code as `*.test.ts`. There is no DOM test environment:
the telemetry suites replace React's hooks with a small stand-in and drive the
simulation with fake timers.
