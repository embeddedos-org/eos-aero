# eos-aero: System overview

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

## Purpose and scope

eos-aero is the aerospace domain repository of EmbeddedOS (EoS). At c4df0d5 it holds the **AeroSwift** solar-hybrid VTOL aircraft concept in two variants, AeroSwift-Personal (AS-1/2) and AeroSwift-Transit (AS-10), and these working parts ([`README.md`](../../README.md), sections "Status" and "What is in the repository"):

| Part | Path | What the repository shows |
| --- | --- | --- |
| Web control dashboard | [`AeroSwift/software/web_app/`](../../AeroSwift/software/web_app) | React and TypeScript single-page app whose telemetry is simulated in the browser by [`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx); a static file server in [`server/index.ts`](../../AeroSwift/software/web_app/server/index.ts) |
| Energy optimizer models | [`AeroSwift-Personal/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Personal/software/aeros_ai/energy_optimizer.py), [`AeroSwift-Transit/software/aeros_ai/energy_optimizer.py`](../../AeroSwift-Transit/software/aeros_ai/energy_optimizer.py) | NumPy models: wind predictor, thermal detector, best-range speed, cruise RPM |
| Firmware sketches | [`AeroSwift/firmware/aeros_core/main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp), [`AeroSwift/firmware/fdr/tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) and copies in the variant trees | Illustrative C++; the included headers are not in the repository and there is no build system |
| Mobile companion app | [`AeroSwift/software/mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx) | One React Native source file with no `package.json` |
| Hardware design notes | [`AeroSwift/hardware/`](../../AeroSwift/hardware), [`AeroSwift-Personal/hardware/`](../../AeroSwift-Personal/hardware), [`AeroSwift-Transit/hardware/`](../../AeroSwift-Transit/hardware) | BOM CSVs and PCB stack-up markdown; the variant `cad/` and `antenna/` directories hold only `.gitkeep`, and no schematic or PCB layout exists |
| Concept documents | Variant READMEs, [`AeroSwift/docs/`](../../AeroSwift/docs), `AeroSwift-*/docs/academic/` | Design targets, white-paper drafts, app design spec |
| Knowledge-base seeds | [`docs/functional-safety.md`](../functional-safety.md), [`docs/silicon-targets.md`](../silicon-targets.md) | Hazard-log format, traceability shape, silicon shortlist; no safety case |
| Renders | `AeroSwift*/assets/*.png` | Seven concept and system-architecture images, 30,335,513 bytes |
| Repository process and CI | [`.github/`](../../.github), [`AGENTS.md`](../../AGENTS.md), generated agent scaffold, [`docs/wiki/`](../wiki) | Host build and test CI, linked-issue policy, contributor and agent rules, generated wiki |

[COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#subsystem-detail) describes 19 subsystems one level below these parts; the coverage table is at the end of the [README document index](README.md#subsystem-coverage).

## Out of scope

- Flight qualification, airworthiness, certification or a safety case. The repository says so ([`docs/functional-safety.md`](../functional-safety.md), section "What is explicitly not claimed"); the organisation design marks "Inherited flight qualification" as explicitly not owned.
- Board facts, ECAD and MCAD engines and V0 to V4 validation: owned by ePhysicalAI-PCB-Hardware-Designs (ADR-206).
- HAL and drivers: extended in `eos/hal` and `eos/drivers`, not in domain repositories (ADR-206).
- Boot, image format, programming and update: eBoot and eFirmware (ADR-205, EC09, EC16).
- Simulation and HIL evidence: EoSim (ADR-208, EC06).

## Context diagram

```mermaid
flowchart TB
  subgraph aero["eos-aero (L10 domain package, research)"]
    web["web_app dashboard (simulated telemetry)"]
    mob["mobile_app (not buildable)"]
    ai["aeros_ai energy models"]
    fw["firmware sketches (not buildable)"]
    hwdocs["BOMs and stack-ups"]
    concept["Concept docs, app spec, seeds"]
  end
  dev["Developer or researcher"] --> web
  dev --> ai
  gha["GitHub Actions: build.yml, linked-issue.yml"] --> web
  gha --> ai
  policy[".github linked-issue-policy.yml (pinned SHA)"] --> gha
  stack["embeddedos-stack ecosystem.json"] -->|"lists eos-aero"| aero
  hwrepo["ePhysicalAI-PCB-Hardware-Designs"] -.-|"target: owns board facts (ADR-206, EI34)"| hwdocs
  efw["eFirmware and eBoot"] -.-|"target: OTA path (EC09, EC16)"| fw
  eosim["EoSim"] -.-|"target: simulation receipts (EC06, EI31)"| fw
  eos["eos (HAL, drivers, net)"] -.-|"target: runtime base (ADR-206, ADR-207, EI31)"| fw
  eai["eAI"] -.-|"target: model admission (EC11)"| ai
  apps["eApps or gateway operator API"] -.-|"target: Operator UX home, unplaced"| web
```

The dashed links are target relationships from the organisation design; none exists in code at c4df0d5. In the design's own diagrams eos-aero appears as no node: the closest positions are the runtime-plane layer range "L1-L10" in `diagrams/00-end-to-end-flow.mmd` and the "Idea: developer, researcher or product team" entry in `diagrams/01-ecosystem.mmd` (traceability in [README.md](README.md#design-flow-traceability)).

## Deployment or build targets

| Target | How it is produced | Evidence |
| --- | --- | --- |
| Static web bundle and Node server bundle in `dist/` | `pnpm build` (Vite client build, then esbuild of `server/index.ts`), from [`package.json`](../../AeroSwift/software/web_app/package.json) `scripts.build` | CI job `web` in [`.github/workflows/build.yml`](../../.github/workflows/build.yml); run 49007639310 on c4df0d5 concluded "success" (checked 2026-12-15) |
| Python modules (not packaged) | No packaging; files are imported by path in tests | CI job `python` in [`.github/workflows/build.yml`](../../.github/workflows/build.yml), same run |
| Firmware image | None. No build system exists for `AeroSwift*/firmware/` | [`README.md`](../../README.md) table row "Flight-control and TMR voter firmware" |
| Mobile app | None. No project file exists | [`README.md`](../../README.md) table row "Mobile companion app" |
| Hardware | None. No schematic, layout or CAD file exists | `.gitkeep` only in `AeroSwift-Personal/hardware/cad/` and `AeroSwift-Transit/hardware/cad/` |

No deployment of the dashboard is defined in the repository; `pnpm start` runs the server locally ([`README.md`](../../README.md), "Quick start").

## Current state

- The repository is a concept and research workspace. Its root README already labels the variant READMEs and white papers as design goals and states that nothing has flown or been tested on hardware ([`README.md`](../../README.md)).
- The variant READMEs still contain present-tense capability statements that the code does not show, for example "The AS-10 implements **Triple Modular Redundancy (TMR)** across all flight-critical systems, meeting the stringent requirements of FAA Part 135 commercial operations" and "Capable of fully autonomous operations" ([`AeroSwift-Transit/README.md`](../../AeroSwift-Transit/README.md), copied in [`AeroSwift/vehicles/transit/README.md`](../../AeroSwift/vehicles/transit/README.md)). The only TMR code is a sketch that does not compile ([`AeroSwift-Transit/firmware/fdr/tmr_voter.cpp`](../../AeroSwift-Transit/firmware/fdr/tmr_voter.cpp)), and the fleet manager directory holds only [`AeroSwift-Transit/software/fleet_manager/.gitkeep`](../../AeroSwift-Transit/software/fleet_manager/.gitkeep). These statements are **not verified**.
- Status lines use their own wording, not the organisation maturity scale: "Active Design & Development" ([`AeroSwift/README.md`](../../AeroSwift/README.md)) and "Version: 0.1.0-alpha", "Pre-Prototype Design Phase" ([`AeroSwift-Personal/README.md`](../../AeroSwift-Personal/README.md), [`AeroSwift-Transit/README.md`](../../AeroSwift-Transit/README.md)).
- The root README says eos-aero "builds on the EoS platform repositories". No build file, import or pinned reference to any organisation repository exists in the tree; this is **not verified**.

## Target state (v10.2.1)

- **Claims follow evidence (ADR-208, decision 6).** Public statements give target, operation, version, date, limitation and status; certification wording needs scope and an independent process, otherwise "not assessed". The adoption action is "remove unsupported claims".
- **Org maturity scale.** Every public status statement uses Experimental, Alpha, Beta, Release Candidate, Stable or Production Validated and links evidence (acceptance criterion of EI16; eos-aero is not an EI16 owner, so this is tracked in eos-aero#40).
- **Hardware home (ADR-206).** AeroSwift board facts are registered in ePhysicalAI-PCB-Hardware-Designs and referenced from here by board ID.
- **Runtime base (ADR-206, ADR-207).** Any flight or device software builds on `eos/hal`, `eos/drivers` and `eos/net`, with OTA through eFirmware and eBoot (EC09, EC16).
- **Scoped domain evidence.** Capability register entry H11 asks for a specific intended function, hazards, simulation and hardware evidence, with no flight qualification inferred (gate G9).
- **A place in the flow (EI31).** The design states how a domain package's firmware uses the eos runtime, which ADR-204 release scope it uses and whether its devices use EC10, EC17 and EC18; H11 and V1029 are allocated to backlog items or marked deferred. eos-aero co-owns EI31, EI27 and EI35.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| Variant READMEs state TMR "meeting ... FAA Part 135", autonomous operation and a fleet manager API that the code does not show | [`AeroSwift-Transit/README.md`](../../AeroSwift-Transit/README.md) sections "Safety Architecture" and "Fleet Operations"; [`AeroSwift/vehicles/transit/README.md`](../../AeroSwift/vehicles/transit/README.md); [`AeroSwift-Transit/software/fleet_manager/.gitkeep`](../../AeroSwift-Transit/software/fleet_manager/.gitkeep) | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| Status lines do not use the organisation maturity scale | [`AeroSwift/README.md`](../../AeroSwift/README.md) "Status: Active Design & Development"; variant READMEs "Version: 0.1.0-alpha" | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| Root README says eos-aero "builds on the EoS platform repositories"; no dependency on any organisation repository exists | [`README.md`](../../README.md) section "Where it fits in EoS"; no build manifest or import of eos, eBoot, eFirmware or EoSim in the tree | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) (README claims consistent with evidence) |
| The end-to-end flow names eos-aero in no stage, so the design is silent on which stages a domain package uses | `end-to-end-flow.md` stages 1 to 12 "Owning repos" rows; break item 29 | EI31; [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
