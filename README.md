# eos-aero

Aerospace domain repository of EmbeddedOS (EoS). It holds the **AeroSwift**
solar-hybrid VTOL aircraft concept (design documents, bills of materials, PCB
stack-up notes and firmware sketches), a browser control dashboard that runs on
simulated telemetry, and a small Python energy-optimizer model with tests.

## Status

**Research / concept stage.** Nothing in this repository has flown, been built
as hardware, or been tested on hardware. There is no safety case and no
certification evidence (see [docs/functional-safety.md](docs/functional-safety.md),
which says so explicitly).

| Part | Path | State |
|------|------|-------|
| Web control dashboard | `AeroSwift/software/web_app/` | Working demo. Builds, type-checks and has vitest suites run in CI. All telemetry is simulated in the browser; there is no vehicle link or backend API. |
| Energy optimizer model | `AeroSwift-Personal/software/aeros_ai/`, `AeroSwift-Transit/software/aeros_ai/` | Small, self-contained Python models (NumPy) with pytest suites run in CI. Simplified physics; not connected to any flight software. |
| Flight-control and TMR voter firmware | `AeroSwift*/firmware/` | Illustrative C++ sketches only. The headers they include are not in the repository and there is no build system, so they do not compile. |
| Mobile companion app | `AeroSwift/software/mobile_app/App.tsx` | Single React Native source file. No `package.json` or Expo project, so it cannot be run as checked in. |
| Hardware | `AeroSwift*/hardware/` | Draft BOM CSVs and PCB stack-up notes. No schematics, PCB layouts or CAD files yet (those directories hold only `.gitkeep`). |
| Vehicle specs, white papers, regulatory roadmaps | `AeroSwift*/README.md`, `AeroSwift*/docs/` | Design targets, not measured results. |

## What is in the repository

- **AeroSwift vehicle concepts.** Two variants share one architecture:
  AeroSwift-Personal (AS-1/2, 1-2 passengers) and AeroSwift-Transit (AS-10,
  10 passengers). Their target specifications live in the variant READMEs.
- **Web control dashboard** (React 19, TypeScript, Vite, Tailwind CSS,
  shadcn/ui). A `TelemetryContext` simulates both vehicle models through
  preflight, VTOL takeoff, transition, cruise, landing and shutdown (thermal
  glide and emergency phases are defined in the type but the simulation never
  enters them) and handles commands such as lock/unlock, arm/disarm,
  takeoff, return-to-home, emergency land and cabin climate. The map is drawn
  on an HTML canvas. A minimal Express server (`server/index.ts`) serves the
  built static files.
- **Energy optimizer** (`energy_optimizer.py`, one per variant): a
  Holt-Winters wind predictor, a variometer-based thermal detector, a
  best-range cruise speed calculation clamped to each variant's maximum cruise
  speed, and a simple RPM schedule. The tests pin the airframe constants to
  figures copied from the variant READMEs (they do not read the READMEs).
- **Firmware sketches**: an `aeros_core` flight-phase main loop and a
  triple-modular-redundancy (TMR) voter for the Transit variant.
- **Knowledge-base seeds** in `docs/`: a functional-safety outline (hazard
  log format, traceability, simulator-based HIL plan) and a silicon-target
  shortlist.

## Where it fits in EoS

eos-aero is a domain and product repository (application and domain-package
layer). It builds on the EoS platform repositories and is not a dependency of
them. A flight-control integration framework for this domain is proposed in
the EoS design documents but does not exist in this repository yet.

## Quick start

### Web dashboard

Requires Node.js and pnpm (the project pins `pnpm@10.4.1` in `package.json`;
CI uses Node 24).

```bash
cd AeroSwift/software/web_app
pnpm install --frozen-lockfile
pnpm check    # TypeScript type-check (tsc --noEmit)
pnpm test     # vitest suites
pnpm build    # Vite client build + esbuild server bundle into dist/
pnpm dev      # local dev server (vite --host)
```

`pnpm start` runs the built server (`NODE_ENV=production node dist/index.js`,
port 3000 unless `PORT` is set).

### Energy optimizer tests

```bash
pip install numpy pytest
pytest AeroSwift-Personal/software/aeros_ai AeroSwift-Transit/software/aeros_ai
```

Run both directories from the repository root as shown. Both modules are
named `energy_optimizer.py`; the Personal test file loads its module by path
under a different name so the two can share one pytest session.

### Last local check

Run on 2026-12-11 on macOS (Apple silicon), Node v26.12.1, Python 3.12:

| Command | Result |
|---------|--------|
| `pnpm install --frozen-lockfile` | OK (from the local pnpm store) |
| `pnpm check` | Exit 0 |
| `pnpm test` | 4 files, 12 tests passed |
| `pnpm build` | Exit 0 |
| `python -m py_compile` on both `energy_optimizer.py` files | Exit 0 |
| `pytest` on both `aeros_ai` directories | 19 passed |

`pnpm dev` was not run as part of that check. CI
([.github/workflows/build.yml](.github/workflows/build.yml)) runs the same
web and Python steps on every push to `master` and on pull requests.

## Repository layout

```
eos-aero/
├── AeroSwift/                # Combined platform tree
│   ├── software/web_app/     # React dashboard (simulated telemetry) + tests
│   ├── software/mobile_app/  # React Native App.tsx (source only)
│   ├── firmware/             # aeros_core main loop and TMR voter sketches
│   ├── hardware/             # BOMs (personal, transit) and PCB stack-ups
│   ├── docs/                 # White papers and app design spec
│   └── vehicles/             # Per-variant READMEs
├── AeroSwift-Personal/       # AS-1/2 tree: README, aeros_ai + tests, BOM, stack-up
├── AeroSwift-Transit/        # AS-10 tree: README, aeros_ai + tests, TMR voter, BOMs
├── docs/                     # Functional-safety and silicon-target seeds, wiki pages
├── .github/                  # Build CI, linked-issue policy, PR template
└── CLAUDE.md, AGENTS.md, …   # Contributor and AI-agent working rules
```

Some files are duplicated between `AeroSwift/` and the per-variant trees (for
example the firmware sketches and the master BOMs). The directory trees shown
in the variant READMEs include planned directories (KiCad projects, CAD
assemblies, EMS and motor-driver boards, fleet manager) that do not exist yet.

## Documentation

- [AeroSwift platform overview](AeroSwift/README.md)
- [AeroSwift-Personal (AS-1/2)](AeroSwift-Personal/README.md) and
  [AeroSwift-Transit (AS-10)](AeroSwift-Transit/README.md): target specs and roadmaps
- [App architecture and UI design spec](AeroSwift/docs/specs/app_design_spec.md)
- White paper drafts: [personal](AeroSwift/docs/academic/whitepaper_personal.md),
  [transit](AeroSwift/docs/academic/whitepaper_transit.md)
- [Functional safety seed](docs/functional-safety.md) and
  [silicon targets seed](docs/silicon-targets.md)
- [Wiki source pages](docs/wiki/Home.md)
- [llms.txt](llms.txt) and [llms-full.txt](llms-full.txt) for tools

Note: the variant READMEs and white papers describe performance figures,
prices and certification paths as design goals. None of them has been
demonstrated or approved.

## Contributing

- Every human-authored pull request must close an issue in this repository
  (`Fixes #<n>`). This is checked by the
  [linked-issue workflow](.github/workflows/linked-issue.yml).
- Fill in the [pull request template](.github/PULL_REQUEST_TEMPLATE.md),
  including the validation and safety checklist. List only checks you
  actually ran, and do not describe planned controls as tested or certified.
- Contributor and AI-agent working rules are in [CLAUDE.md](CLAUDE.md),
  [AGENTS.md](AGENTS.md), [TESTING.md](TESTING.md) and [VERIFY.md](VERIFY.md).
- There is no `CONTRIBUTING.md` or `SECURITY.md` at the repository root.
  Do not report suspected vulnerabilities in public issues; follow the
  [organisation security policy](https://github.com/embeddedos-org/.github/blob/master/SECURITY.md).

## License

There is no `LICENSE` file at the repository root, so the repository as a
whole has no declared license. Existing notices in the tree:

- The AeroSwift READMEs and the C++/Python source headers state
  "Copyright (c) 2026 American Group LLC. All Rights Reserved. Patents Pending."
  and describe the AeroSwift material as proprietary.
- `AeroSwift/software/web_app/package.json` declares `"license": "MIT"`.

These notices conflict. Ask the maintainers before reusing any part of this
repository.
