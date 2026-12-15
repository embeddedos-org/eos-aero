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

The baseline capability register assigns two entries to the "eos-aero domain": H11 (eFlight, "Flight-control integration framework", gate G9, acceptance "Define specific intended function, hazards, simulation and hardware evidence; no flight qualification inferred") and V1029 (clinical and domain separation, shared with eos-health). Neither has a backlog item in this edition.

The [end-to-end flow](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md) does not name eos-aero in any of its twelve stages; see [EXECUTION-FLOW.md](EXECUTION-FLOW.md) for where its work would sit.

What the repository holds today (details in [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md)):

- the AeroSwift aircraft concept in three trees: [`AeroSwift/`](../../AeroSwift), [`AeroSwift-Personal/`](../../AeroSwift-Personal) and [`AeroSwift-Transit/`](../../AeroSwift-Transit);
- a browser dashboard on simulated telemetry, [`AeroSwift/software/web_app/`](../../AeroSwift/software/web_app), with vitest suites;
- two Python energy-optimizer models with pytest suites, [`AeroSwift-Personal/software/aeros_ai/`](../../AeroSwift-Personal/software/aeros_ai) and [`AeroSwift-Transit/software/aeros_ai/`](../../AeroSwift-Transit/software/aeros_ai);
- C++ firmware sketches that do not compile, BOM CSVs, PCB stack-up notes, white-paper drafts and knowledge-base seeds ([`docs/`](../)).

```mermaid
flowchart LR
  hw["ePhysicalAI-PCB-Hardware-Designs (board facts, ADR-206)"] -.->|"target: register AeroSwift boards"| aero["eos-aero (L10, research)"]
  aero --> web["Web dashboard (simulated telemetry)"]
  aero --> py["aeros_ai energy models"]
  aero --> fw["Firmware sketches (not buildable)"]
  aero --> docs["Concept docs, BOMs, stack-ups"]
  aero -.->|"target: OTA via EC09 and EC16"| ota["eFirmware and eBoot"]
  aero -.->|"target: typed evidence (ADR-208)"| sim["EoSim"]
```

## Audited maturity

**Experimental** (Phase 1 audit, 2026-12-15, as printed in the adoption map). The adoption map prints no audit IDs for eos-aero. The repository README describes the repository as "Research / concept stage" and states that nothing has flown, been built as hardware or been tested on hardware ([`README.md`](../../README.md), section "Status").

## Document index

| File | Content |
| --- | --- |
| [SYSTEM-OVERVIEW.md](SYSTEM-OVERVIEW.md) | Purpose, scope, context, build targets |
| [COMPONENT-DESIGN.md](COMPONENT-DESIGN.md) | Components, public interfaces, extension points |
| [DATA-FLOW.md](DATA-FLOW.md) | Simulated telemetry, commands, optimizer data, design data, evidence |
| [DEPENDENCY-GRAPH.md](DEPENDENCY-GRAPH.md) | External and organisation dependencies, pins, licence notes |
| [EXECUTION-FLOW.md](EXECUTION-FLOW.md) | Entry points, simulation loop, CI, place in the end-to-end flow |
| [ERROR-HANDLING.md](ERROR-HANDLING.md) | Error model, pass, fail and not-run semantics, recovery |
| [SECURITY-ARCHITECTURE.md](SECURITY-ARCHITECTURE.md) | Assets, trust boundaries, controls present and required |

## Organisation ADRs

| ADR | Relation | Ratification status in this repository |
| --- | --- | --- |
| [ADR-206](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-206-hardware-silicon-and-low-level-homes.md) Hardware, silicon and low-level homes | Reference (ref), per the adoption map | Not started: there is no `decisions/` directory at c4df0d5, so `decisions/RATIFY-ADR-206.md` does not exist. Repository consequence in ADR-206: "Register domain hardware in the hardware repository" |
| [ADR-208](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-208-typed-evidence-per-target-operation-and-artifact.md) Typed evidence per exact target, operation and artifact | Reference (ref), per the adoption map | Not started: `decisions/RATIFY-ADR-208.md` does not exist. Repository consequence in ADR-208: "Remove unsupported compliance and readiness claims" |

Other organisation ADRs are cited in the target-state sections for the constraints they place on eos-aero but are not ratified here: [ADR-205](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-205-separate-draft-evidence-generation-signing-and-field-authority.md) (separate drafting, evidence, signing and field authority; rights as a hard gate) and [ADR-207](https://github.com/embeddedos-org/.github/blob/master/decisions/ADR-207-runtime-domains-trust-zones-and-local-control-authority.md) (trust zones and local control authority).

## Contracts produced and consumed

The [contract index](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/contracts/contract-index.csv) (EC01 to EC19) names eos-aero as neither producer nor consumer in any row. These rows apply indirectly:

| Contract | How it applies | Status in eos-aero |
| --- | --- | --- |
| EC01 Product intent envelope | Producer is "product team (project author)"; a domain product would author one | No `build.yaml`, `eos.yaml` or `project.yaml` exists in the repository |
| EC06 Test receipt | Producer is "EoSim + domain owners" | CI runs tests but produces no typed receipt (see [DATA-FLOW.md](DATA-FLOW.md)) |
| EC07 Component release | Producer is "each producer repository" | No tags, no GitHub releases and no release workflow (see [EXECUTION-FLOW.md](EXECUTION-FLOW.md)) |
| EC09 and EC16 Programming and image format | The adoption action "OTA through eFirmware and eBoot" | No firmware image is built (see [EXECUTION-FLOW.md](EXECUTION-FLOW.md)) |

## Backlog items owned

None. The adoption map lists "none" for eos-aero, and no item in `backlog/ecosystem-backlog.yaml` names eos-aero in `owner_repo`. The adoption map notes say that repositories without backlog items track their adoption actions through issues in their own repository until an item is allocated.

Related open issues in this repository that the gaps tables cite:

- [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40): adoption issue (ADR records, architecture set, claims, hardware registration, OTA path).
- [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38): consolidate CI workflows and run PR CI/CD only after approval.

## Repository-local ADRs

None. There is no `docs/adr/` or `decisions/` directory at c4df0d5. Design notes live in [`docs/functional-safety.md`](../functional-safety.md), [`docs/silicon-targets.md`](../silicon-targets.md) and [`AeroSwift/docs/specs/app_design_spec.md`](../../AeroSwift/docs/specs/app_design_spec.md); they are not ADRs and carry no ratification status.

## Organisation design

- Package: <https://github.com/embeddedos-org/.github/tree/master/docs/ecosystem>
- End-to-end flow: <https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/end-to-end-flow.md>
- Adoption issue: <https://github.com/embeddedos-org/eos-aero/issues/40>
- Backlog issues: none owned (adoption map: "none")

## How to keep the set current

1. Update the "Last verified against" line in every file when a statement is re-checked against a new commit.
2. Any change that adds, moves or removes a path cited here updates the citing file in the same pull request.
3. When `decisions/RATIFY-ADR-206.md` or `decisions/RATIFY-ADR-208.md` is added, update the ADR table above.
4. When the CI workflows move into the allowlisted files (eos-aero#38), update [EXECUTION-FLOW.md](EXECUTION-FLOW.md).
5. When a backlog item is allocated to eos-aero, add it to "Backlog items owned" and to the link-back section.
6. Security findings never go into these files; they go to private advisories (EI15).

## Current state

- Executable and tested today: the web dashboard on simulated telemetry and the two Python energy-optimizer models, both run by [`.github/workflows/build.yml`](../../.github/workflows/build.yml).
- Not buildable: the firmware sketches and the mobile app; no hardware design files beyond BOM CSVs and stack-up notes.
- No ratification or reference records, no repository-local ADRs, no tags or releases.

## Target state (v10.2.1)

- `decisions/RATIFY-ADR-206.md` and `decisions/RATIFY-ADR-208.md` merged as reference records (adoption issue [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40)).
- The adoption actions in the adoption map are done: unsupported claims removed, AeroSwift hardware registered in ePhysicalAI-PCB-Hardware-Designs, and any device software updated through eFirmware and eBoot (EC09, EC16).
- This set kept current as described above.

## Gap tracking

The gaps in this set that no existing backlog item covered are tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (one checklist; P1 gaps have their own linked issues). Organisation-level gaps found in the same pass became backlog items EI27 to EI35 in the [ecosystem backlog](https://github.com/embeddedos-org/.github/blob/master/docs/ecosystem/backlog/ecosystem-backlog.yaml).

## Gaps

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| ADR-206 and ADR-208 reference records missing | No `decisions/` directory at c4df0d5; ADR-206 and ADR-208 ratification tables list "eos-health, eos-aero: `decisions/RATIFY-ADR-20x.md` (ref)" | [eos-aero#40](https://github.com/embeddedos-org/eos-aero/issues/40) |
| Capability register entries H11 (eFlight) and V1029 name the eos-aero domain, but no backlog item or end-to-end stage covers them | Baseline `capability-register.md` rows H11 and V1029; adoption map "Backlog items owned: none"; `end-to-end-flow.md` names eos-aero in no stage | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
| No named owner or CODEOWNERS file | No `CODEOWNERS` at the root or in [`.github/`](../../.github) at c4df0d5; open decision OD-7 | EI01 (OD-7 is recorded at G0 under EI01) |
