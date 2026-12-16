# eos-aero: Security architecture

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

Open security findings are tracked through private security advisories (backlog item EI15); this document does not describe them.

## Assets

| Asset | Where | Why it matters |
| --- | --- | --- |
| AeroSwift design material (concept documents, BOMs with cost data, stack-ups, renders) | `AeroSwift*/` trees | Marked "All Rights Reserved. Patents Pending." in the READMEs and source headers; rights status governs reuse (ADR-205 decision 5, register entry V1033) |
| Source code of the dashboard and optimizer models | [`AeroSwift/software/web_app/`](../../AeroSwift/software/web_app), `AeroSwift-*/software/aeros_ai/` | Integrity of what CI builds and tests |
| CI definitions and the pinned policy reference | [`.github/workflows/`](../../.github/workflows) | Integrity of the pass and fail record |
| Dependency lock | [`pnpm-lock.yaml`](../../AeroSwift/software/web_app/pnpm-lock.yaml), `packageManager` hash in [`package.json`](../../AeroSwift/software/web_app/package.json) | Reproducible, known dependency set |
| Built dashboard bundle | `dist/` (not committed; excluded by [`AeroSwift/.gitignore`](../../AeroSwift/.gitignore)) | Only produced locally or in CI; not published |

No component of the repository is designed to hold signing keys, device identities or flight data, and the repository produces no signed artifact. The dashboard and the mobile app handle only simulated data generated on the client.

## Trust boundaries and zones (ADR-207)

The seven trust zones Z0 to Z6 are defined in ADR-207 and the glossary. The design gives L10 domain packages no zone yet; placing them is EI30 (whose acceptance criteria name "L10 domain packages and their cloud web services"). The table below states where each eos-aero subsystem runs today and the zone the design's runtime diagram (`diagrams/06-runtime.mmd`) would give the equivalent role.

| Subsystem | Runs today | Equivalent role in diagram 06 | Target zone |
| --- | --- | --- | --- |
| CI, contributor workstations, agent rules | GitHub Actions (`build.yml`, `linked-issue.yml`) and local machines | Engineering plane | Z5 engineering, CI, simulation and offline signing |
| Web dashboard and mobile app | Browser tab; a React Native screen that is not built | "eos-apid: operator API Z2" consumer, or an operator UI on eApps | Z3 apps, behind Z2 services; never direct to Z0 (ADR-207 decision 2) |
| Static web server | Local Node process (`pnpm start`) | Website or portal role | Unplaced (EI30) |
| Energy optimizer | Python interpreter, offline | "eAI or eLLM optional bounded inference Z3" | Z3 model worker, output a typed observation (flow F15) |
| Flight-control loop sketch | Nothing (does not build) | "Deterministic controller Z0" with "Sensor + HAL and driver" | Z0 device controller and protection |
| TMR voter sketch and parachute logic | Nothing (does not build) | "Function-specific protection" | Z0 protection, independent path where required (flow F03) |
| AS-10 fleet manager | Placeholder directory | "Z6 optional site fleet" | Z6, with no physical authority (flow F22) |
| OTA path | None | "eos-updated: maintenance Z4" | Z4 maintenance updater through eFirmware and eBoot (EC09, EC16) |
| BOMs and stack-ups | Git files | Hardware authorization diagram (`diagrams/04-hardware-authorization.mmd`) node "Untrusted draft or existing source" | Hardware-owner validation workspace in ePhysicalAI-PCB-Hardware-Designs (ADR-206) |

```mermaid
flowchart LR
  subgraph z5["Z5 engineering and CI"]
    dev["Contributor workstation"]
    gha["GitHub Actions: build.yml, linked-issue.yml"]
  end
  subgraph ghorg["embeddedos-org/.github"]
    pol["linked-issue-policy.yml at pinned SHA"]
  end
  subgraph z3["Z3 apps (browser)"]
    web["Dashboard, simulated telemetry only"]
  end
  subgraph target["Target only, no code today"]
    z2["Z2 operator API and deviced"]
    z1["Z1 trustd"]
    z0["Z0 flight controller on eos"]
    z4["Z4 updater via eBoot and eFirmware"]
    z6["Z6 AS-10 fleet manager"]
  end
  dev -->|"pull request"| gha
  gha -->|"read-only permissions"| pol
  gha -->|"build"| web
  web -.->|"target: request"| z2
  z2 -.->|"target: flow F06"| z1
  z2 -.->|"target: flow F09"| z0
  z4 -.->|"target: flow F20"| z0
  z6 -.->|"target: flow F22, desired state only"| z2
  z6 -. "flow F32 denied" .-x z0
```

## Identities, keys and signing (ADR-205)

- **Present:** none. No signing step, key, certificate or release exists in the repository or its workflows.
- **Contributor identity:** GitHub accounts; every human-authored pull request must close an issue in this repository, checked by [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) ([`README.md`](../../README.md), "Contributing").
- **Required by the design:** release signing by an independent signer under the .github release rules, never by a build tool; signing identities are not available to pull-request CI; signing lanes run only in `release.yml`, `scheduled.yml` or `ci.yml` (ADR-205 decisions 1 and 8). Field installation needs an authenticated manifest, compatibility checks and a rollback floor on the device side (ADR-205 decision 1, zone Z4). No autonomous agent invokes an irreversible operation (ADR-205 decision 9).

## Supply-chain controls

Present at c4df0d5:

| Control | Path |
| --- | --- |
| Lockfile-pinned npm dependencies installed with `--frozen-lockfile` | [`pnpm-lock.yaml`](../../AeroSwift/software/web_app/pnpm-lock.yaml), [`.github/workflows/build.yml`](../../.github/workflows/build.yml) |
| Package manager pinned with an integrity hash (`packageManager: pnpm@10.4.1+sha512...`) | [`AeroSwift/software/web_app/package.json`](../../AeroSwift/software/web_app/package.json) |
| Patched dependency recorded by content hash (`wouter@3.7.1` `patch_hash`) | `pnpm-lock.yaml`, [`patches/wouter@3.7.1.patch`](../../AeroSwift/software/web_app/patches/wouter@3.7.1.patch) |
| Reusable policy workflow and its policy reference pinned to a full commit SHA | [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) |
| Read-only token permissions for the policy workflow (`contents`, `issues`, `pull-requests`: read) | [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) |
| Ignore rules for dependency directories, build output, local logs and `*.env` files | [`AeroSwift/.gitignore`](../../AeroSwift/.gitignore) |

## Controls present today

| Control | Path |
| --- | --- |
| Pull requests must close an issue in this repository | [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) |
| Pull request template with a validation and safety checklist, including "Proprietary material, credentials, logs, and generated output were excluded" | [`.github/PULL_REQUEST_TEMPLATE.md`](../../.github/PULL_REQUEST_TEMPLATE.md) |
| Contributor and agent rules: "Whoever implements does not approve"; no credentials, signing material or flight logs containing sensitive data committed | [`CLAUDE.md`](../../CLAUDE.md), [`AGENTS.md`](../../AGENTS.md), [`SECURITY-STANDARDS.md`](../../SECURITY-STANDARDS.md) |
| Private reporting guidance: do not disclose suspected vulnerabilities in public issues; use GitHub private security advisories | [`docs/wiki/Security.md`](../wiki/Security.md) |
| CI steps that fail closed on empty test collections | [`.github/workflows/build.yml`](../../.github/workflows/build.yml) comments and steps |
| Command interlocks in the simulation: `ARM` refused while locked, `TAKEOFF` refused while disarmed, `DISARM` refused above 0 m, `RTH` only in `CRUISE` or `THERMAL_GLIDE`; pinned by `TelemetryDisarm.test.ts` and `TelemetryTakeoff.test.ts` | [`TelemetryContext.tsx`](../../AeroSwift/software/web_app/client/src/contexts/TelemetryContext.tsx), [`contexts/`](../../AeroSwift/software/web_app/client/src/contexts) tests |

These are process controls and simulation behaviour. No runtime security control is claimed, because no runtime component handles real data or reaches a device.

## Controls the design requires

Stated as design requirements, not as findings.

**Forbidden flows (flow matrix F28 to F34).** Each is a DENY with a negative acceptance test. They become required controls for eos-aero as soon as any of its code reaches a device, gateway or release path; today no such path exists in the repository, so no denial mechanism is exercised.

| Flow | Source to destination | Required control and negative acceptance | eos-aero parts it binds | State at c4df0d5 |
| --- | --- | --- | --- | --- |
| flow F28 | Z3 any to Z0 output or driver | DENY; direct access negative test | Dashboard, mobile app, energy optimizer | No device link exists in the repository |
| flow F29 | Z3 any to Z1 key export or audit delete | DENY; no raw keys or audit deletion | Dashboard, mobile app | No keys or audit store exist |
| flow F30 | Z2 ordinary or Z3 any to Z4 activation or slot write | DENY; no maintenance access without a separate role | Dashboard, mobile app, optimizer | No update path exists |
| flow F31 | Z5 coding agent or CI identity to Z5 production signing key | DENY; self-sign or self-approve attempt rejected | `build.yml`, agent-driven work under [`AGENTS.md`](../../AGENTS.md) and [`CLAUDE.md`](../../CLAUDE.md) | No signing key or release lane exists; the rule "Whoever implements does not approve" is process only |
| flow F32 | Z6 cloud or fleet to Z0 actuator | DENY; remote command bypass fails | AS-10 fleet manager (placeholder); gateway path in the app design spec section 4 | Not implemented; the spec's path must be revised (gap in [DATA-FLOW.md](DATA-FLOW.md#gaps)) |
| flow F33 | Z3 model worker to arbitrary network or device node | DENY unless an explicit provider or accelerator contract exists; sandbox negative test | Energy optimizer | The module imports only `numpy`, `time`, `dataclasses`, `typing` and `enum` |
| flow F34 | MQTT any topic to Z0 raw actuation | DENY without authenticated ingress checks; a broker ACK or retained command is not permission | Flight-control sketch telemetry and command path | Not implemented; the sketch names ROS 2, not MQTT |

**Other required controls:**

- **Local control authority (ADR-207 decisions 1 and 2).** No direct route from an operator application, model, workflow, cloud service or network message to a HAL or actuator; the controller checks mode, sensor state, local bounds, epoch and deadline (baseline diagram `06-control-authority.mmd`: `SELF_TEST`, `READY`, `AUTHORIZED_SESSION`, `PROTECTIVE`).
- **Allowlisted, gated CI.** Lanes only in the allowlisted workflow files, with the .github workflow guard and the approval gate before pull-request CI/CD (end-to-end flow conventions; ADR-208 decision 5).
- **Pinned third-party actions and tools** by immutable reference for every evidence-producing job (ADR-208 decision 2).
- **Release integrity (EC07, ADR-205, EI27).** Checksums, SBOM, provenance and an independent signature on any release (flows F24, F25).
- **Admission rule (ADR-207 decision 9).** Every component enters a profile under the same profile and security admission rules.
- **Identity (ADR-207 decision 8).** No repository-local identity authority; any operator login for the apps is delegated to eSec.
- **Isolation evidence (ADR-207 decision 10).** Isolation claims, including any separation between the planned RK3588S and STM32H7B3 processors, need enforcement plus tests.
- **Rights (ADR-205 decision 5, V1033).** Design material is offered for remix or export only when marked redistributable.
- **Named security owner (OD-7).** A named owner and backup per repository.

## Current state

eos-aero is a research repository with no runtime service beyond a static demo server and client-side simulations. Its security posture consists of process controls (linked-issue policy, PR checklist, contributor rules, private reporting guidance) and a lockfile-pinned web dependency set. There are no keys, identities, device links or signed artifacts, and the design gives L10 domain packages no zone yet.

## Target state (v10.2.1)

Any device software that eos-aero adds runs on `eos` in zone Z0 with local control authority, receives updates only through eBoot and eFirmware in zone Z4, and is released only through an independently signed release path. The dashboard and mobile app, if connected to a vehicle, sit in zone Z3 and reach the controller only through Z2 services with a Z1 decision (flows F06, F08, F09). The forbidden flows F28 to F34 have negative tests in the lanes that cover the components concerned. CI runs only in allowlisted, approval-gated workflow files.

## Gaps that are not security findings

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| L10 domain packages have no trust zone in ADR-207 or architecture.md section 5.3, and EI30's owner list names eos-health but not eos-aero | `ecosystem-backlog.yaml` EI30 `owner_repo` and acceptance criteria; `end-to-end-flow.md` break 28 | EI30 ([.github#62](https://github.com/embeddedos-org/.github/issues/62)); owner-list mismatch tracked in [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) (see [README.md](README.md#gaps)) |
| CI workflow files are outside the organisation allowlist and do not call the workflow guard or approval gate | [`build.yml`](../../.github/workflows/build.yml), [`linked-issue.yml`](../../.github/workflows/linked-issue.yml) | [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38) |
| No named owner or security owner (no `CODEOWNERS`) | No `CODEOWNERS` at c4df0d5; OD-7 | EI01 (OD-7 is recorded at G0 under EI01) |
| Rights status of the design material is unresolved (proprietary notices versus an MIT declaration, no `LICENSE`) | [`README.md`](../../README.md) "License" | [eos-aero#41](https://github.com/embeddedos-org/eos-aero/issues/41); EI35 |
