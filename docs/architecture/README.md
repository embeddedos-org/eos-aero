# eos-aero: Architecture document set

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

This directory is the architecture document set for eos-aero, written to the organisation [architecture template](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/architecture-template.md). The [adoption map](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/adoption-map.md) assigns eos-aero the **standard set**: all eight files, each with every required heading, written from the repository's own code and sized to what it holds.

## Role in the ecosystem

eos-aero is an **aerospace domain package** on runtime layer **L10** (domain applications), research only (adoption map row "Aerospace domain package (L10), research"). The organisation architecture (`architecture.md`, repository ownership table) gives it this target responsibility:

| Field | Value (target, from `architecture.md`) |
| --- | --- |
| Authoritative responsibility | Aerospace research and domain-specific evidence |
| Explicitly not owned | Inherited flight qualification |
| Current state recorded by the design | "Same actions as eos-health" |
| Key adoption actions (adoption map) | Remove unsupported claims, register hardware, OTA through eFirmware and eBoot |

In the [component catalog](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/baseline/component-catalog.md), eos-aero is an implementation home of the "Domain packages" cluster ("specific intended use -> scoped product", acceptance "independent safety/regulatory/eval/support gates"). The baseline capability register assigns two entries to it: H11 (eFlight, "Flight-control integration framework", gate G9, acceptance "Define specific intended function, hazards, simulation and hardware evidence; no flight qualification inferred") and V1029 (clinical and domain separation, shared with eos-health). Backlog item EI31 requires both to be allocated to backlog items or marked deferred.

The [end-to-end flow](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md) names eos-aero in no stage; its break item 29 records that domain packages are outside the flow (EI31). [EXECUTION-FLOW.md](EXECUTION-FLOW.md#place-in-the-end-to-end-flow) maps where its work would sit.

What the repository holds today (details in [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) and [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md)):

- the AeroSwift aircraft concept in three trees: [`AeroSwift/`](../../AeroSwift), [`AeroSwift-Personal/`](../../AeroSwift-Personal) and [`AeroSwift-Transit/`](../../AeroSwift-Transit);
- a browser dashboard on simulated telemetry, [`AeroSwift/software/web_app/`](../../AeroSwift/software/web_app), with 12 vitest tests;
- two Python energy-optimizer models with 19 pytest cases, [`AeroSwift-Personal/software/aeros_ai/`](../../AeroSwift-Personal/software/aeros_ai) and [`AeroSwift-Transit/software/aeros_ai/`](../../AeroSwift-Transit/software/aeros_ai);
- C++ firmware sketches that do not compile, a React Native screen with no project file, BOM CSVs, PCB stack-up notes, white-paper drafts, an app design spec and knowledge-base seeds ([`docs/`](../)).

```mermaid
flowchart LR
  hw["ePhysicalAI-PCB-Hardware-Designs (board facts, ADR-206)"] -.->|"target: register AeroSwift boards"| aero["eos-aero (L10, research)"]
  aero --> web["Web dashboard (simulated telemetry)"]
  aero --> py["aeros_ai energy models"]
  aero --> fw["Firmware sketches (not buildable)"]
  aero --> docs["Concept docs, BOMs, stack-ups"]
  aero -.->|"target: OTA via EC09 and EC16"| ota["eFirmware and eBoot"]
  aero -.->|"target: typed evidence (ADR-208)"| sim["EoSim"]
  aero -.->|"target: runtime base (EI31)"| eos["eos HAL, drivers, net"]
```

## Audited maturity

**Experimental** (Phase 1 audit, 2026-12-15, as printed in the adoption map). The adoption map prints no audit IDs for eos-aero. The repository README describes the repository as "Research / concept stage" and states that nothing has flown, been built as hardware or been tested on hardware ([`README.md`](../../README.md), section "Status").

## Document index

| File | Content |
| --- | --- |
| [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) | Purpose, scope, context, build targets |
| [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md) | Component table, one subsection per subsystem, public interfaces, extension points |
| [DATA-FLOW.md](DATA-FLOW.md) | Data objects and formats, flow-matrix participation, persistence, evidence |
| [DEPENDENCY-GRAPH.md](DEPENDENCY-GRAPH.md) | Pinned dependencies, vendored components, organisation repositories, licence notes |
| [EXECUTION-FLOW.md](EXECUTION-FLOW.md) | Entry points, sequences, CI, stages, build DAG, update loop, qualification lanes |
| [ERROR-HANDLING.md](ERROR-HANDLING.md) | Error model and codes, pass, fail and not-run semantics, recovery |
| [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md) | Assets, zones, forbidden flows, controls present and required |

### Subsystem coverage

Subsystems found with `git ls-files` at c4df0d5, one level below the top-level directories. The first pass described 12 of them in a component table and none in its own subsection; this pass gives all 19 a subsection.

| # | Subsystem | Path | Where described | Status |
| --- | --- | --- | --- | --- |
| 1 | Web dashboard client | `AeroSwift/software/web_app/client/` | [COMPONENT-DESIGN.md §1](COMPONENT-DESIGN.md#1-web-dashboard-client), DATA-FLOW, EXECUTION-FLOW, ERROR-HANDLING | described; executable, 12 vitest tests in CI |
| 2 | Static web server | `AeroSwift/software/web_app/server/`, `shared/` | [COMPONENT-DESIGN.md §2](COMPONENT-DESIGN.md#2-static-web-server), EXECUTION-FLOW | described; built in CI, no tests |
| 3 | Web build and template configuration | `AeroSwift/software/web_app/` (config files, `patches/`, `client/public/__manus__/`) | [COMPONENT-DESIGN.md §3](COMPONENT-DESIGN.md#3-web-build-and-template-configuration), DEPENDENCY-GRAPH | described; template payload unowned (gap) |
| 4 | Mobile companion app | `AeroSwift/software/mobile_app/` | [COMPONENT-DESIGN.md §4](COMPONENT-DESIGN.md#4-mobile-companion-app) | described; not buildable |
| 5 | Energy optimizer, Personal | `AeroSwift-Personal/software/aeros_ai/` | [COMPONENT-DESIGN.md §5 and 6](COMPONENT-DESIGN.md#5-and-6-energy-optimizer-models-personal-and-transit), DATA-FLOW | described; 8 pytest cases in CI |
| 6 | Energy optimizer, Transit | `AeroSwift-Transit/software/aeros_ai/` | same | described; 11 pytest cases in CI |
| 7 | Flight-control loop sketch | `AeroSwift/firmware/aeros_core/`, `AeroSwift-Personal/firmware/aeros_core/` | [COMPONENT-DESIGN.md §7](COMPONENT-DESIGN.md#7-flight-control-loop-sketch), ERROR-HANDLING | described; does not compile |
| 8 | TMR voter sketch | `AeroSwift/firmware/fdr/`, `AeroSwift-Transit/firmware/fdr/` | [COMPONENT-DESIGN.md §8](COMPONENT-DESIGN.md#8-tmr-voter-sketch), ERROR-HANDLING | described; does not compile; no design home (gap) |
| 9 | Firmware and software placeholders | `AeroSwift-*/firmware/*/.gitkeep`, `AeroSwift-*/software/*/.gitkeep`, `AeroSwift-*/hardware/{antenna,cad}/.gitkeep` | [COMPONENT-DESIGN.md §9](COMPONENT-DESIGN.md#9-firmware-and-software-placeholders) | described; empty |
| 10 | Bills of materials | `AeroSwift*/hardware/bom/` | [COMPONENT-DESIGN.md §10](COMPONENT-DESIGN.md#10-bills-of-materials), DATA-FLOW | described; design notes only |
| 11 | Flight-computer PCB stack-ups | `AeroSwift*/hardware/pcb/flight_computer/` | [COMPONENT-DESIGN.md §11](COMPONENT-DESIGN.md#11-flight-computer-pcb-stack-ups), DATA-FLOW | described; design notes only |
| 12 | Vehicle concept READMEs | `AeroSwift/README.md`, `AeroSwift/vehicles/`, `AeroSwift-*/README.md` | [COMPONENT-DESIGN.md §12](COMPONENT-DESIGN.md#12-vehicle-concept-readmes), SYSTEM-OVERVIEW | described; claims under cleanup (eos-aero#40) |
| 13 | White papers and document placeholders | `AeroSwift*/docs/academic/`, `AeroSwift-*/docs/{regulatory,specs}/` | [COMPONENT-DESIGN.md §13](COMPONENT-DESIGN.md#13-white-papers-and-document-placeholders) | described |
| 14 | App design specification | `AeroSwift/docs/specs/` | [COMPONENT-DESIGN.md §14](COMPONENT-DESIGN.md#14-app-design-specification), DATA-FLOW | described; conflicts with ADR-207 (gap) |
| 15 | Renders | `AeroSwift*/assets/` | [COMPONENT-DESIGN.md §15](COMPONENT-DESIGN.md#15-renders), DATA-FLOW | described |
| 16 | Knowledge-base seeds | `docs/functional-safety.md`, `docs/silicon-targets.md`, `llms.txt`, `llms-full.txt` | [COMPONENT-DESIGN.md §16](COMPONENT-DESIGN.md#16-knowledge-base-seeds) | described; reconciled below |
| 17 | Wiki pages | `docs/wiki/` | [COMPONENT-DESIGN.md §17](COMPONENT-DESIGN.md#17-wiki-pages) | described; stale (gap) |
| 18 | Agent and contributor rules | `AGENTS.md`, generated scaffold files, `.ai/` | [COMPONENT-DESIGN.md §18](COMPONENT-DESIGN.md#18-agent-and-contributor-rules), SECURITY-ARCHITECTURE, ERROR-HANDLING | described |
| 19 | CI and pull-request policy | `.github/` | [COMPONENT-DESIGN.md §19](COMPONENT-DESIGN.md#19-ci-and-pull-request-policy), EXECUTION-FLOW | described |

## Design-flow traceability

Traced against the organisation design package: component catalog clusters, capability register entries, the baseline flow matrix, the ecosystem diagrams (`diagrams/00` to `09`, `baseline/diagrams/01` to `08`), the end-to-end flow stages and the contract index. Status values: implemented, partial, not implemented, not applicable. No row is "implemented": the design places responsibilities on eos-aero (Domain packages, H11, V1029, EI27, EI31, EI35) that have no implementation yet.

| Kind | Design item | eos-aero role | Status | Evidence or reason |
| --- | --- | --- | --- | --- |
| Catalog cluster | Domain packages ("specific intended use -> scoped product") | Implementation home | not implemented | No intended-use statement for a selected function and none of the cluster's gates; [`docs/functional-safety.md`](../functional-safety.md) says "eos-aero has no safety case yet" |
| Catalog cluster | Operator UX (home "gateway UI/eApps") | Holds operator UIs the design does not place | partial (prototype) | [`web_app/`](../../AeroSwift/software/web_app) and [`mobile_app/App.tsx`](../../AeroSwift/software/mobile_app/App.tsx) on simulated data; placement gap below |
| Catalog cluster | Fusion/world model (eos control/eAI, "estimate/proposal", "no direct output") | Holds estimators | partial | `WindPredictor`, `ThermalDetector` in `energy_optimizer.py`; output type is a command (gap below) |
| Catalog cluster | Model management and Accelerator worker (eAI) | Claimed consumer | not implemented | Docstring "runs on the Rockchip RK3588S NPU"; no model bundle or EC11 use |
| Catalog cluster | Protection/control, BSP/HAL, Drivers (eos) | Consumer | not implemented | [`main.cpp`](../../AeroSwift/firmware/aeros_core/main.cpp) includes local `drivers/*.hpp` that are absent; ADR-206 decision 3 (EI31) |
| Catalog cluster | Board, memory, storage (ePhysicalAI-PCB-Hardware-Designs + eos) | Supplier of draft board notes | not implemented | Local BOMs and stack-ups (`AS-FC-001`, `AS-T-FC-001`) not registered (eos-aero#40) |
| Catalog cluster | Firmware/OTA/flashing (eFirmware/eBoot) | Consumer | not implemented | No image (eos-aero#40) |
| Catalog cluster | Simulation/HIL (EoSim/ePhysicalAI-PCB-Hardware-Designs) | Consumer | not implemented | "HIL-via-EoSim story" in `docs/functional-safety.md`, no descriptor, fixture or job (EI31) |
| Catalog cluster | Build/SDK/CI (ebuild/.github/EoStudio) | Consumer | partial | Pinned `.github` policy in [`linked-issue.yml`](../../.github/workflows/linked-issue.yml); [`build.yml`](../../.github/workflows/build.yml) outside the allowlist (eos-aero#38) |
| Catalog cluster | Specifications/composer (embeddedos-stack) | Listed component | partial | embeddedos-stack `ecosystem.json` lists eos-aero with commands that do not apply (eos-aero#42) |
| Catalog cluster | Fleet/cloud (eFleet, deferred) | AS-10 fleet manager planned | not implemented | [`fleet_manager/.gitkeep`](../../AeroSwift-Transit/software/fleet_manager/.gitkeep) |
| Register | H11 eFlight (owner "eos-aero domain", G9) | Owner | not implemented | No intended function, hazard log, simulation or hardware evidence; sketches only (EI31) |
| Register | V1029 Clinical and domain separation (G9, HC0 to HC4) | Co-owner | partial | No-claim statements in [`README.md`](../../README.md) "Status" and `docs/functional-safety.md` "What is explicitly not claimed"; no separate intended use, approvals or evidence record (EI31) |
| Register | H10 eRedundancy (owner "domain safety; hardware and controller design") | Holds the only redundancy design in the repository | not implemented | [`tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp), AS-10 stack-up; no repository owner (gap below) |
| Register | H09 eSafety (eos control/protection + domain safety owner) | Domain safety owner role | not implemented | Hazard-log format only, no entries (`docs/functional-safety.md`) |
| Register | H07 eFusion (eos sensor pipeline; eAI/domain adapter) | Domain adapter role | not implemented | `NavigationFilter` named in `main.cpp`, header absent |
| Register | V1021 Independent protection and common-cause analysis (domain lead) | Domain lead role | not implemented | No analysis; AS-10 stack-up describes separate power and ground pairs per FCC as a design note |
| Register | V1033 Standards applicability, licensing and data rights (domain) | Domain role | not implemented | Conflicting licence notices (eos-aero#41, EI35); frameworks listed in `docs/functional-safety.md` without applicability decision |
| Register | HW01 Hardware identity, BOM, errata (ePhysicalAI-PCB-Hardware-Designs) | Supplier of BOM drafts | not implemented | BOMs held locally (eos-aero#40) |
| Flow | flow F01, F02, F03 (Z0 capture, control, protection) | Device controller would produce | not implemented | Sketch only; see [DATA-FLOW.md](DATA-FLOW.md#flow-matrix-participation) |
| Flow | flow F04, F14, F15 (inference) | Energy model would be a Z3 worker | not implemented | Offline model; output type conflicts with flow F15 (gap below) |
| Flow | flow F05 (device publisher to broker) | Device would produce | not implemented | Sketch publishes over ROS 2, not MQTT through `eos/net` |
| Flow | flow F06, F08, F09, F10 (operator request to controller and result) | Apps would originate requests | not implemented | Dashboard acts on a browser simulation; app spec section 4 conflicts (gap below) |
| Flow | flow F18 to F21 (update) | Device would consume | not implemented | No image (eos-aero#40) |
| Flow | flow F22, F23 (fleet) | AS-10 fleet manager would carry | not implemented | Placeholder directory |
| Flow | flow F24, F25 (release) | Producer | not implemented | No release lane (EI27) |
| Flow | flow F27 (factory enrolment) | none today | not applicable | No hardware is built |
| Flow | flow F07, F11, F12, F13, F16, F17, F26 | none | not applicable | Gateway, state, agent, media, audit and enterprise flows owned by other repositories |
| Flow | flow F28 to F34 (forbidden) | Must deny | not implemented (no device path exists to deny) | Required controls in [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md#controls-the-design-requires) |
| Diagram | `diagrams/00-end-to-end-flow.mmd`: `S1`, `S4`, `S5`, `S6`, `S12`; runtime plane "L1-L10" | No named node | partial | Concept docs, host builds and tests, composer listing, linked issues |
| Diagram | `diagrams/01-ecosystem.mmd`: `USER` "Idea: developer, researcher or product team" | Research entry | partial | Concept READMEs and white papers |
| Diagram | `diagrams/02-ownership-and-dependencies.mmd` | No node for domain packages | not implemented | Domain packages absent from the ownership graph (EI31) |
| Diagram | `diagrams/03-adoption-journeys.mmd`: `REMIX`, `DRAFT` | Hardware drafts would enter here | not implemented | No rights label or validation (eos-aero#41, #40) |
| Diagram | `diagrams/04-hardware-authorization.mmd`: `DRAFT` "Untrusted draft or existing source" | BOMs and stack-ups | partial | Drafts exist; never reach `CHECK` |
| Diagram | `diagrams/05-build-dag.mmd`: `RES`, `ENV`, `FW`, `VERIFY` | Build inputs | partial | See [EXECUTION-FLOW.md](EXECUTION-FLOW.md#build-dag-diagram-05) |
| Diagram | `diagrams/06-runtime.mmd`: device subgraph (`S`, `C`, `LIM`, `ACT`), `API`, `INF`, `FLEET` | Equivalent roles in sketches and apps | not implemented | See [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md#trust-boundaries-and-zones-adr-207) |
| Diagram | `diagrams/07-update-feedback.mmd`: `ISSUE`, `TEST` | Change loop | partial | See [EXECUTION-FLOW.md](EXECUTION-FLOW.md#update-and-feedback-loop-diagram-07) |
| Diagram | `diagrams/08-qualification-lanes.mmd`: `E0`, `E5` | Claims at G0; H11 and V1029 at G9 | partial (`E0`), not implemented (`E5`) | See [EXECUTION-FLOW.md](EXECUTION-FLOW.md#qualification-lanes-diagram-08) |
| Diagram | `diagrams/09-storage-and-silicon.mmd`: `BSP` "BSP + HAL + drivers in eos/hal and eos/drivers" | Consumer | not implemented | Sketch names local drivers |
| Diagram | `baseline/diagrams/01-system.mmd`, `06-control-authority.mmd` | Device control target | not implemented | Sketch preflight check and `EMERGENCY` phase are the nearest counterparts of `SELF_TEST` and `PROTECTIVE` |
| Diagram | `baseline/diagrams/02-hardware.mmd`: `CPU`, `NPU`, `BR` mailbox bridge, `MCU` | Concept hardware shape | not implemented | RK3588S plus STM32H7B3 co-processor in [`bom_master.csv`](../../AeroSwift-Personal/hardware/bom/bom_master.csv) rows U1, U2 and the `main.cpp` header |
| Diagram | `baseline/diagrams/05-update.mmd` | Device would consume | not implemented | No image |
| Diagram | `baseline/diagrams/07-engineering.mmd`: `Q`, `V`, `H` | Requirements and hazards, review and CI, HIL | partial (`Q` format only, `V` host CI), not implemented (`H`) | `docs/functional-safety.md`; `build.yml` |
| Diagram | `baseline/diagrams/08-gates.mmd`: `G0`, `G9` | Claims; H11, V1029 | partial (`G0`), not implemented (`G9`) | eos-aero#40; EI31 |
| Diagram | `baseline/diagrams/03-storage.mmd`, `04-daemon-readiness.mmd` | none | not applicable | Storage stacks and gateway daemons owned by eos, eBoot and eFirmware |
| Stage | 1 Intent, 4 Native build, 5 Verification, 6 Composition, 12 Feedback | Participant | partial | See [EXECUTION-FLOW.md](EXECUTION-FLOW.md#place-in-the-end-to-end-flow) |
| Stage | 2 Engineering plan, 3 Hardware, 7 Release, 11 Update | Participant | not implemented | Same |
| Stage | 8 Factory, 9 Deploy, 10 Operate | none today | not applicable | No hardware or device software |
| Contract | EC01 Product intent envelope | Producer ("product team") | not implemented | No `build.yaml`, `eos.yaml` or `project.yaml` |
| Contract | EC06 Test receipt | Producer ("domain owners") | not implemented | CI conclusions only (eos-aero#42) |
| Contract | EC07 Component release | Producer | not implemented | No tags or releases (EI27) |
| Contract | EC08 Stack lock | Consumed by embeddedos-stack listing | partial | `ecosystem.json` entry (eos-aero#42) |
| Contract | EC03, EC04 Hardware validation, HSI | Consumer | not implemented | Hardware not registered |
| Contract | EC09, EC16 Programming, image format | Consumer | not implemented | No image (eos-aero#40) |
| Contract | EC10, EC17, EC18 Envelope, status and error, time | Consumer if devices are built | not implemented | Decided by EI31 |
| Contract | EC11 Model bundle | Consumer if the energy model became an admitted model | not implemented | Plain Python module |
| Contract | Domain-package outputs (no row) | Producer | not implemented | Command vocabulary, `VehicleState`, planned telemetry JSON; EI29 |

## Organisation ADRs

| ADR | Relation | Ratification status in this repository |
| --- | --- | --- |
| [ADR-206](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-206-hardware-silicon-and-low-level-homes.md) Hardware, silicon and low-level homes | Reference (ref), per the adoption map | Not started: there is no `decisions/` directory at c4df0d5, so `decisions/RATIFY-ADR-206.md` does not exist. Repository consequence in ADR-206: "Register domain hardware in the hardware repository" |
| [ADR-208](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md) Typed evidence per exact target, operation and artifact | Reference (ref), per the adoption map | Not started: `decisions/RATIFY-ADR-208.md` does not exist. Repository consequence in ADR-208: "Remove unsupported compliance and readiness claims" |

Other organisation ADRs are cited in the target-state sections for the constraints they place on eos-aero but are not ratified here: [ADR-204](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-204-two-entry-journeys-and-three-release-scopes.md) (release scopes, through EI31), [ADR-205](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md) (separate drafting, evidence, signing and field authority; rights as a hard gate) and [ADR-207](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-207-runtime-domains-trust-zones-and-local-control-authority.md) (trust zones and local control authority).

## Contracts produced and consumed

The [contract index](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv) (EC01 to EC19) names eos-aero as neither producer nor consumer in any row. These rows apply indirectly:

| Contract | How it applies | Status in eos-aero |
| --- | --- | --- |
| EC01 Product intent envelope | Producer is "product team (project author)"; a domain product would author one | No `build.yaml`, `eos.yaml` or `project.yaml` exists in the repository |
| EC06 Test receipt | Producer is "EoSim + domain owners" | CI runs tests but produces no typed receipt (see [DATA-FLOW.md](DATA-FLOW.md)) |
| EC07 Component release | Producer is "each producer repository"; EI27 lists eos-aero | No tags, no GitHub releases and no release workflow (see [EXECUTION-FLOW.md](EXECUTION-FLOW.md)) |
| EC09 and EC16 Programming and image format | The adoption action "OTA through eFirmware and eBoot" | No firmware image is built |
| EC10, EC17 and EC18 | EI31 decides whether domain devices must use them | No device software |

## Backlog items owned

The [ecosystem backlog](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/backlog/ecosystem-backlog.yaml) lists eos-aero in `owner_repo` for three items, as co-owner; the adoption issue [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) lists the same three. The adoption map's eos-aero row still prints "none" in its backlog column (gap below).

| Item | Title | Priority and gate | GitHub issue |
| --- | --- | --- | --- |
| EI27 | Component release-lane conformance | P1, G4 | [.github#60](https://github.com/embeddedos-org/.github/issues/60) |
| EI31 | Domain-package (L10) integration path | P2, G9 | [eos-health#114](https://github.com/embeddedos-org/eos-health/issues/114) |
| EI35 | Licence and version metadata consistency | P1, G0 | [eOffice#142](https://github.com/embeddedos-org/eOffice/issues/142) |

Related open issues in this repository that the gaps tables cite:

- [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40): adoption issue (ADR records, architecture set, claims, hardware registration, OTA path).
- [eos-aero#41](https://github.com/embeddedos-org/eos-aero/issues/41): conflicting licence and rights notices and no `LICENSE` file.
- [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42): checklist of design-flow gaps from the first pass.
- [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38): consolidate CI workflows and run PR CI/CD only after approval.

## Repository-local ADRs

None. There is no `docs/adr/`, `adr/` or `decisions/` directory at c4df0d5.

### In-repository design documents

Every design-bearing document in the tree, reconciled with this set and the organisation ADRs.

| Document | What it is | Verdict | Notes |
| --- | --- | --- | --- |
| [`docs/functional-safety.md`](../functional-safety.md) | Safety-case seed: hazard-log format, traceability chain, HIL-via-EoSim plan, "What is explicitly not claimed" | agrees | Read under ADR-208 decision 1: EoSim reports would be simulation-dimension evidence, not hardware or qualification evidence. The plan has no implementation (EI31, eos-aero#42). The dated conference digests in the same file are notes, not design |
| [`docs/silicon-targets.md`](../silicon-targets.md) | Silicon shortlist and watchlist | agrees | Points to the hardware repository's parts catalog, consistent with ADR-206. Its statement "eos-aero has no flight hardware selected" is consistent with the BOMs being concept drafts |
| [`AeroSwift/docs/specs/app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md) | Target UI and API design | conflict | Section 4 routes control commands through a remote vendor API gateway to the flight computer, against ADR-207 decision 2 and flows F08, F09, F32 (gap below). Section 2.1's DISARM interlock agrees with the code |
| [`AeroSwift/README.md`](../../AeroSwift/README.md), [`AeroSwift/vehicles/`](../../AeroSwift/vehicles), [`AeroSwift-Personal/README.md`](../../AeroSwift-Personal/README.md), [`AeroSwift-Transit/README.md`](../../AeroSwift-Transit/README.md) | Vehicle concept and specifications | conflict | Present-tense capability and compliance statements against ADR-208 decision 6 (eos-aero#40); details in [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md#current-state) |
| `AeroSwift*/docs/academic/*.md` | White-paper drafts | agrees | Research drafts; any capability claim falls under ADR-208 decision 6 (eos-aero#40) |
| `AeroSwift*/hardware/pcb/flight_computer/*.md` | Board design notes | superseded (target) | Board facts move to ePhysicalAI-PCB-Hardware-Designs under ADR-206 (eos-aero#40) |
| [`AeroSwift/software/web_app/README.md`](../../AeroSwift/software/web_app/README.md) | The origin template's guide ("Web App Template (Static Frontend)") | superseded | Not a design of this repository; [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#3-web-build-and-template-configuration) describes the actual app (template gap below) |
| [`AeroSwift/software/web_app/ideas.md`](../../AeroSwift/software/web_app/ideas.md) | UI style options; "Idea 1: Tesla-Minimalism (The chosen approach)" | agrees | Visual design only |
| [`AGENTS.md`](../../AGENTS.md) | Agent scope and validation rules | agrees | "No root build or test command" matches [EXECUTION-FLOW.md](EXECUTION-FLOW.md) |
| [`VERIFY.md`](../../VERIFY.md), [`TESTING.md`](../../TESTING.md), other generated scaffold files, [`.ai/`](../../.ai) | Process rules | agrees | Result states map onto ADR-208 ([ERROR-HANDLING.md](ERROR-HANDLING.md#pass-fail-and-not-run)) |
| [`llms.txt`](../../llms.txt), [`llms-full.txt`](../../llms-full.txt) | Machine-readable index of the two seeds | agrees | Describes scope, not evidence |
| [`docs/wiki/`](../wiki) | Generated wiki at commit `14bdc06a8326` | superseded | `Development.md` lists `app_design_spec.md` and two `.gitkeep` files as tests and quotes no test command; this set and the root README replace it (gap below) |

## Organisation design

- Package: <https://github.com/embeddedos-org/.github/tree/master/docs/ecosystem>
- End-to-end flow: <https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md>
- Adoption issue: <https://github.com/embeddedos-org/eos-aero/issues/40>
- Backlog issues: EI27 <https://github.com/embeddedos-org/.github/issues/60>, EI31 <https://github.com/embeddedos-org/eos-health/issues/114>, EI35 <https://github.com/embeddedos-org/eOffice/issues/142>

## How to keep the set current

1. Update the "Last verified against" line in every file when a statement is re-checked against a new commit.
2. Any change that adds, moves or removes a path cited here updates the citing file in the same pull request, including the subsystem coverage table.
3. When `decisions/RATIFY-ADR-206.md` or `decisions/RATIFY-ADR-208.md` is added, update the ADR table above.
4. When the CI workflows move into the allowlisted files (eos-aero#38), update [EXECUTION-FLOW.md](EXECUTION-FLOW.md).
5. When EI31 settles the domain-package path or EI30 gives L10 a zone, update the traceability table, [DATA-FLOW.md](DATA-FLOW.md#flow-matrix-participation) and [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md).
6. When a gap below gets an issue, replace "untracked" with its link.
7. Security findings never go into these files; they go to private advisories (EI15).

## Current state

- Executable and tested today: the web dashboard on simulated telemetry and the two Python energy-optimizer models, both run by [`.github/workflows/build.yml`](../../.github/workflows/build.yml).
- Not buildable: the firmware sketches and the mobile app; no hardware design files beyond BOM CSVs and stack-up notes.
- No ratification or reference records, no repository-local ADRs, no tags or releases.
- Every design responsibility the organisation places on eos-aero (Domain packages cluster, H11, V1029) is not implemented; the repository takes part in no flow-matrix flow.

## Target state (v10.2.1)

- `decisions/RATIFY-ADR-206.md` and `decisions/RATIFY-ADR-208.md` merged as reference records (adoption issue [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40)).
- The adoption actions in the adoption map are done: unsupported claims removed, AeroSwift hardware registered in ePhysicalAI-PCB-Hardware-Designs, and any device software updated through eFirmware and eBoot (EC09, EC16).
- EI27, EI31 and EI35 met for eos-aero; one scoped intended function with hazards, simulation and hardware evidence for register entry H11.
- This set kept current as described above.

## Gap tracking

The first-pass gaps that no existing backlog item covered are tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (one checklist; P1 gaps have their own linked issues, such as [eos-aero#41](https://github.com/embeddedos-org/eos-aero/issues/41)). Gaps found in the second pass (2026-12-16, design-flow traceability) are in the "Second pass" section of [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42); those whose fix belongs in the organisation design are tracked there by EI36 to EI40 in the [ecosystem backlog](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/backlog/ecosystem-backlog.yaml) or by open decisions OD-13 to OD-16 ([open decisions](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/open-decisions.md)). Organisation-level gaps from the first pass became backlog items EI27 to EI35 in the ecosystem backlog.

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| ADR-206 and ADR-208 reference records missing | No `decisions/` directory at c4df0d5; ADR-206 and ADR-208 ratification tables list "eos-health, eos-aero: `decisions/RATIFY-ADR-20x.md` (ref)" | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| Register entries H11 (eFlight) and V1029 name the eos-aero domain, but no backlog item allocates them, no end-to-end stage covers them, and the Domain packages cluster has no implementation | Baseline `capability-register.md` rows H11 and V1029; `component-catalog.md` row "Domain packages"; `end-to-end-flow.md` break item 29 | EI31; [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The design package disagrees with itself about eos-aero's obligations: the adoption map row prints "none" for backlog items while the backlog lists eos-aero under EI27, EI31 and EI35, and EI30's acceptance criteria cover "L10 domain packages" while its `owner_repo` omits eos-aero | `adoption-map.md` eos-aero row and its "Repositories without backlog items" note; `ecosystem-backlog.yaml` EI27, EI30, EI31, EI35 | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| Register entry H10 (eRedundancy) has no repository owner; the TMR voter sketch and AS-10 triple flight-computer design have no home in the design | `capability-register.md` row H10; [`tmr_voter.cpp`](../../AeroSwift/firmware/fdr/tmr_voter.cpp) | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| The design does not say whether a domain package may carry its own operator web and mobile apps (catalog "Operator UX" is homed in gateway UI/eApps) | `component-catalog.md`; [`web_app/`](../../AeroSwift/software/web_app), [`mobile_app/`](../../AeroSwift/software/mobile_app) | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| App design spec section 4 conflicts with ADR-207 decision 2 and the flow matrix (remote commands through a remote vendor API gateway to the flight computer) | [`app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md); flow-matrix rows F08, F09, F32, F34 | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (see [DATA-FLOW.md](DATA-FLOW.md#gaps)) |
| Energy optimizer output type is a motor command, not a flow F15 observation | `OptimizationCommand` in both `energy_optimizer.py` files | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (see [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#gaps)) |
| Web app template payload has no owner or recorded purpose | [`template.json`](../../AeroSwift/software/web_app/template.json), [`vite.config.ts`](../../AeroSwift/software/web_app/vite.config.ts) | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (see [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md#gaps)) |
| The generated wiki is stale and misidentifies tests | [`docs/wiki/Development.md`](../wiki/Development.md) ("Tests found": `app_design_spec.md` and two `.gitkeep` files), inspected commit `14bdc06a8326` | tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No named owner or CODEOWNERS file | No `CODEOWNERS` at the root or in [`.github/`](../../.github) at c4df0d5; open decision OD-7 | EI01 (OD-7 is recorded at G0 under EI01) |
