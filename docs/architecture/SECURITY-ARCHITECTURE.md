# eos-aero: Security architecture

- Status: Proposed
- Last verified against: master at c4df0d5
- Organisation design: EoS v10.2.1 (`.github/docs/ecosystem/`)

Open security findings are tracked through private security advisories (backlog item EI15); this document does not describe them.

## Assets

| Asset | Where | Why it matters |
| --- | --- | --- |
| AeroSwift design material (concept documents, BOMs with cost data, stack-ups, renders) | `AeroSwift*/` trees | Marked "All Rights Reserved. Patents Pending." in the READMEs and source headers; rights status governs reuse |
| Source code of the dashboard and optimizer models | [`AeroSwift/software/web_app/`](../../AeroSwift/software/web_app), `AeroSwift-*/software/aeros_ai/` | Integrity of what CI builds and tests |
| CI definitions and the pinned policy reference | [`.github/workflows/`](../../.github/workflows) | Integrity of the pass and fail record |
| Dependency lock | [`pnpm-lock.yaml`](../../AeroSwift/software/web_app/pnpm-lock.yaml), `packageManager` hash in [`package.json`](../../AeroSwift/software/web_app/package.json) | Reproducible, known dependency set |
| Built dashboard bundle | `dist/` (not committed; excluded by [`AeroSwift/.gitignore`](../../AeroSwift/.gitignore)) | Only produced locally or in CI; not published |

No component of the repository is designed to hold signing keys, device identities, credentials or flight data, and the repository produces no signed artifact. The dashboard handles only simulated data generated in the browser.

## Trust boundaries and zones (ADR-207)

Trust zones are defined in the glossary (Z0 to Z6). Today only engineering-side zones exist for this repository:

| Zone | eos-aero content today | Target content |
| --- | --- | --- |
| Z5 engineering, CI, simulation and offline signing | Contributor workstations, GitHub Actions runs of `build.yml` and `linked-issue.yml` | Same, plus EoSim simulation lanes; signing only under the .github release rules (ADR-205) |
| Z3 model workers, apps, agents and parsers | The dashboard runs in a browser with simulated data; no device link | Any operator application that talks to a device does so through authenticated, policy-checked services, never directly to a HAL or actuator (ADR-207 decision 2) |
| Z0 device controller and protection | None; firmware sketches do not build | Flight control and protection on `eos` with local control authority (ADR-207 decision 1) |
| Z4 maintenance updater and factory provisioning | None | OTA and programming through eBoot and eFirmware (EC09, EC16) |
| Z1, Z2, Z6 | None | Not planned for this repository by the design |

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
  subgraph target["Target only (no code today)"]
    z0["Z0 flight controller on eos"]
    z4["Z4 updater via eBoot and eFirmware"]
  end
  dev -->|"pull request"| gha
  gha -->|"read-only permissions"| pol
  gha -->|"build"| web
  web -.-|"no link today"| z0
  z4 -.->|"target: authenticated update (EC09, EC16)"| z0
```

## Identities, keys and signing (ADR-205)

- **Present:** none. No signing step, key, certificate or release exists in the repository or its workflows.
- **Contributor identity:** GitHub accounts; every human-authored pull request must close an issue in this repository, checked by [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) ([`README.md`](../../README.md), "Contributing").
- **Required by the design:** release signing by an independent signer under the .github release rules, never by a build tool; signing identities are not available to pull-request CI; signing lanes run only in `release.yml`, `scheduled.yml` or `ci.yml` (ADR-205 decisions 1 and 8). Field installation needs an authenticated manifest, compatibility checks and a rollback floor on the device side (ADR-205 decision 1, Z4).

## Supply-chain controls

Present at c4df0d5:

| Control | Path |
| --- | --- |
| Lockfile-pinned npm dependencies installed with `--frozen-lockfile` | [`pnpm-lock.yaml`](../../AeroSwift/software/web_app/pnpm-lock.yaml), [`.github/workflows/build.yml`](../../.github/workflows/build.yml) |
| Package manager pinned with an integrity hash (`packageManager: pnpm@10.4.1+sha512...`) | [`AeroSwift/software/web_app/package.json`](../../AeroSwift/software/web_app/package.json) |
| Reusable policy workflow and its policy reference pinned to a full commit SHA | [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) |
| Read-only token permissions for the policy workflow (`contents`, `issues`, `pull-requests`: read) | [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) |
| Ignore rules for dependency directories, build output, logs and `*.env` files | [`AeroSwift/.gitignore`](../../AeroSwift/.gitignore) |

## Controls present today

| Control | Path |
| --- | --- |
| Pull requests must close an issue in this repository | [`.github/workflows/linked-issue.yml`](../../.github/workflows/linked-issue.yml) |
| Pull request template with a validation and safety checklist, including "Proprietary material, credentials, logs, and generated output were excluded" | [`.github/PULL_REQUEST_TEMPLATE.md`](../../.github/PULL_REQUEST_TEMPLATE.md) |
| Contributor and agent rules: implementer does not approve; no credentials, signing material or sensitive flight logs committed | [`AGENTS.md`](../../AGENTS.md), [`CLAUDE.md`](../../CLAUDE.md), [`SECURITY-STANDARDS.md`](../../SECURITY-STANDARDS.md) |
| Private reporting guidance: do not disclose suspected vulnerabilities in public issues; use GitHub private security advisories | [`docs/wiki/Security.md`](../wiki/Security.md) |
| CI steps that fail closed on empty test collections | [`.github/workflows/build.yml`](../../.github/workflows/build.yml) comments and steps |

These are process controls. No runtime security control is claimed, because no runtime component handles real data.

## Controls the design requires

Stated as design requirements, not as findings:

- **Allowlisted, gated CI.** Lanes only in the allowlisted workflow files, with the .github workflow guard and the approval gate before pull-request CI/CD (end-to-end flow conventions; ADR-208 decision 5).
- **Pinned third-party actions and tools** by immutable reference for every evidence-producing job (ADR-208 decision 2, tool versions in receipts).
- **Release integrity (EC07, ADR-205).** Checksums, SBOM, provenance and an independent signature on any release.
- **Admission rule (ADR-207 decision 9, EI15).** A component with open private P0 or P1 security findings enters no profile until they are fixed or owner-accepted.
- **Local control authority (ADR-207 decisions 1 and 2).** No direct route from an operator application, model, workflow or network message to a HAL or actuator; the controller validates every request.
- **Isolation evidence (ADR-207 decision 10).** Isolation claims need enforcement (MPU, MMU, IOMMU, ACL or equivalent) plus tests.
- **Rights (ADR-205 decision 5).** Design material is offered for remix or export only when marked redistributable.
- **Named security owner (OD-7).** A named owner and backup per repository.

## Current state

eos-aero is a research repository with no runtime security surface beyond a static demo server and a browser simulation. Its security posture consists of process controls (linked-issue policy, PR checklist, contributor rules, private reporting guidance) and a lockfile-pinned web dependency set. There are no keys, identities or signed artifacts.

## Target state (v10.2.1)

Any device software that eos-aero adds runs on `eos` in zone Z0 with local control authority, receives updates only through eBoot and eFirmware in zone Z4, and is released only through an independently signed release path. The dashboard, if connected to a device, sits in zone Z3 and goes through policy-checked services. CI runs only in allowlisted, approval-gated workflow files.

## Gaps that are not security findings

| Gap | Evidence | Tracked by |
| --- | --- | --- |
| CI workflow files are outside the organisation allowlist and do not call the workflow guard or approval gate | [`build.yml`](../../.github/workflows/build.yml), [`linked-issue.yml`](../../.github/workflows/linked-issue.yml) | [eos-aero#38](https://github.com/embeddedos-org/eos-aero/issues/38) |
| No named owner or security owner (no `CODEOWNERS`) | No `CODEOWNERS` at c4df0d5; OD-7 | EI01 (OD-7 is recorded at G0 under EI01) |
| Rights status of the design material is unresolved (proprietary notices versus an MIT declaration, no `LICENSE`) | [`README.md`](../../README.md) "License" | [eos-aero#42](https://github.com/embeddedos-org/eos-aero/issues/42) |
