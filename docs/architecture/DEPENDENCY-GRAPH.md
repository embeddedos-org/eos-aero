# eos-aero: Dependency graph

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Build and runtime dependencies

### Web dashboard (`AeroSwift/software/web_app/`)

Declared ranges are in [`package.json`](../../AeroSwift/software/web_app/package.json); exact resolved versions are pinned in [`pnpm-lock.yaml`](../../AeroSwift/software/web_app/pnpm-lock.yaml) (lockfile version 9.0), and CI installs with `pnpm install --frozen-lockfile`.

| Dependency | Role | Declared | Resolved (lockfile) | Pinned where |
| --- | --- | --- | --- | --- |
| Node.js | Runtime and build host | not declared in `package.json` | 24 in CI | [`.github/workflows/build.yml`](../../.github/workflows/build.yml) `setup-node` `node-version: 24` |
| pnpm | Package manager | `packageManager: pnpm@10.4.1+sha512...` | 10.4.1 | `package.json` and `build.yml` `pnpm/action-setup` `version: 10.4.1` |
| react, react-dom | UI runtime | `^19.2.1` | 19.2.1 | `pnpm-lock.yaml` |
| vite | Client build and dev server | `^7.1.7` | 7.1.9 | `pnpm-lock.yaml` |
| esbuild | Server bundle | `^0.25.0` | 0.25.10 | `pnpm-lock.yaml` |
| typescript | Type check (`pnpm check`) | `5.6.3` | 5.6.3 | `package.json` and `pnpm-lock.yaml` |
| vitest | Tests (`pnpm test`) | `^2.1.4` | 2.1.9 | `pnpm-lock.yaml` |
| express | Static server | `^4.21.2` | 4.21.2 | `pnpm-lock.yaml` |
| wouter | Client routing | `^3.3.5` | 3.7.1, patched | `pnpm-lock.yaml`; patch [`patches/wouter@3.7.1.patch`](../../AeroSwift/software/web_app/patches/wouter@3.7.1.patch) |
| tailwindcss | Styling | `^4.1.14` | 4.1.14 | `pnpm-lock.yaml` |
| vite-plugin-manus-runtime, @builder.io/vite-plugin-jsx-loc | Template-provided Vite plugins | `^0.0.57`, `^0.1.1` | 0.0.57 for the first | `pnpm-lock.yaml` |
| Radix UI, shadcn/ui helpers, recharts, framer-motion, zod and others | UI component library | see `package.json` | see lockfile | `pnpm-lock.yaml` |

`package.json` also pins one transitive override, `tailwindcss>nanoid: 3.3.7`.

### Python models (`AeroSwift-*/software/aeros_ai/`)

| Dependency | Role | Pinned where |
| --- | --- | --- |
| Python | Interpreter | 3.12 in CI (`build.yml` `setup-python` `python-version: '3.12'`); no `pyproject.toml` or `requirements.txt` in the repository |
| numpy | Numerics in `energy_optimizer.py` | Not pinned: CI runs `pip install numpy pytest` |
| pytest | Test runner | Not pinned: same step |

### Other parts

| Part | Dependencies named | State |
| --- | --- | --- |
| Firmware sketches | Headers under `aeros_core/`, `gnc/`, `ems/`, `fdr/`, `drivers/`, `ros2/`; comment names ROS 2 Humble and FreeRTOS on STM32H7B3 | None of these is in the repository or declared in a build file ([`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp)) |
| Mobile app | `react-native`, `lucide-react-native` imports | No manifest; versions undeclared ([`AeroSwift/software/mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx)) |
| CI actions | `actions/checkout@v4`, `pnpm/action-setup@v4`, `actions/setup-node@v4`, `actions/setup-python@v5` | Referenced by major-version tag in [`build.yml`](../../.github/workflows/build.yml) |

## Organisation repositories consumed and consuming

| Direction | Repository | What | Pinned where |
| --- | --- | --- | --- |
| Consumed | .github | Reusable workflow `linked-issue-policy.yml` | [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml), commit `9c70a2440f2cfca5551523fc0a18d7e77bf31ab3` for both the workflow and `policy_ref` |
| Consumed | eos, eBoot, eFirmware, EoSim, ePhysicalAI-PCB-Hardware-Designs | Nothing at c4df0d5 | No build file or import references them |
| Consuming | embeddedos-stack | Lists eos-aero in `ecosystem.json` (type "solution", `installCommand: npm ci`, `buildCommand: npm run build`, `testCommand: npm test`) and in `build-matrix.json` | embeddedos-stack master at bf799e0 (checked 2026-12-15) |
| Related | ePhysicalAI-PCB-Hardware-Designs | Holds copies of the AeroSwift stack-ups and BOMs under `ePAM_CAD_Design/AeroSwift/` (the two Transit stack-ups differ from the copies here); its product validator skips that tree because it has no product `bom.csv` (`tools/validate_products.py`, `discover_products`); no link in either direction | ePhysicalAI-PCB-Hardware-Designs master at 61efb07 (checked 2026-12-15) |

The embeddedos-stack commands do not match this repository: there is no root `package.json` or `package-lock.json`, and the web app uses pnpm in `AeroSwift/software/web_app/`.

## Dependency diagram

```mermaid
flowchart LR
  subgraph aero["eos-aero"]
    web["web_app"]
    py["aeros_ai"]
    fw["firmware sketches"]
    ci["build.yml, linked-issue.yml"]
  end
  web -->|"pnpm-lock.yaml"| npm["npm registry: react 19.2.1, vite 7.1.9, vitest 2.1.9, express 4.21.2"]
  py -->|"unpinned pip install"| pypi["PyPI: numpy, pytest"]
  ci -->|"pinned SHA 9c70a24"| gh[".github linked-issue-policy.yml"]
  ci -->|"major tags"| actions["GitHub actions: checkout, setup-node, setup-python, pnpm"]
  fw -.->|"headers missing"| missing["aeros_core, drivers, ros2 headers"]
  stack["embeddedos-stack ecosystem.json"] -->|"lists, npm commands"| aero
  hw["ePhysicalAI-PCB-Hardware-Designs ePAM_CAD_Design/AeroSwift"] -.-|"parallel copy, no reference"| aero
```

## Licence notes

- There is no `LICENSE` file at the repository root ([`README.md`](../../README.md), section "License").
- The AeroSwift READMEs and the C++ and Python source headers state "Copyright (c) 2026 American Group LLC. All Rights Reserved. Patents Pending." and the variant READMEs say "License: Proprietary — American Group LLC" ([`AeroSwift-Personal/README.md`](../../AeroSwift-Personal/README.md)).
- [`AeroSwift/software/web_app/package.json`](../../AeroSwift/software/web_app/package.json) declares `"license": "MIT"`.
- The root README says these notices conflict and asks readers to contact the maintainers before reuse. The GitHub repository metadata reports no licence (`gh api repos/embeddedos-org/eos-aero`, field `license` is null, checked 2026-12-15).
- Third-party licences of the npm dependencies are recorded in the lockfile packages, not summarised in the repository; no SBOM is produced.

## Current state

The web dashboard has a reproducible, lockfile-pinned dependency set. The Python models have unpinned dependencies. The firmware and mobile code have no resolvable dependency set. No organisation runtime repository is consumed. embeddedos-stack lists eos-aero with npm commands that do not apply to its layout, and the hardware repository holds a parallel copy of the AeroSwift hardware notes.

## Target state (v10.2.1)

- **Hardware by reference (ADR-206).** AeroSwift board facts live in ePhysicalAI-PCB-Hardware-Designs with a board ID; eos-aero references the ID and keeps no divergent copy.
- **Runtime by reference (ADR-206, ADR-207).** Device software consumes `eos` (HAL, drivers, `eos/net`) and the eFirmware and eBoot programming and image contracts (EC09, EC16) by pinned reference.
- **Pinned tools for evidence (ADR-208, decision 2).** Receipts record tool versions and environment; that needs pinned interpreter and package versions for every evidence-producing job.
- **Rights are explicit (ADR-205, decision 5).** Remix and export are offered only for designs marked redistributable; a repository-level licence or rights record is a precondition for reuse.
- **Composer data matches the repository (ADR-203, EC08).** The composer's entry for eos-aero states commands that work on its layout.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| AeroSwift hardware is not registered in the hardware repository as a validated product; parallel copies exist in both repositories with no board ID or reference | `AeroSwift*/hardware/`; ePhysicalAI-PCB-Hardware-Designs at 61efb07 `ePAM_CAD_Design/AeroSwift/` (of nine corresponding BOM and stack-up files, seven are byte-identical and the two Transit stack-ups differ, compared with `cmp`); ADR-206 ratification row "Register domain hardware in the hardware repository" | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| Conflicting licence notices and no `LICENSE` file | [`README.md`](../../README.md) "License"; `package.json` `"license": "MIT"`; proprietary headers in source files | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| Python test dependencies unpinned | `build.yml` step `pip install numpy pytest`; no requirements file | EB:B13 (hashed lock files in all repositories, architecture.md section 6.1) |
| embeddedos-stack lists eos-aero with `npm ci`, `npm run build` and `npm test`, which do not apply (no root `package.json`; pnpm in a subdirectory) | embeddedos-stack at bf799e0 `ecosystem.json` entry "eos-aero"; no root `package.json` in eos-aero | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
