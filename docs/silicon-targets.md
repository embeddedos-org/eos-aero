# Silicon targets — knowledge-base seed

> Status: seed document. eos-aero has no flight hardware selected; this
> doc records the silicon worth tracking for long-mission aerospace use —
> what it is, what it's qualified for, and what it would unlock — so
> board and compute choices grow from evidence, not brochures.

## Headline: AMD XQRVC1902 (space-grade Versal AI Core)

A flight-rated AI accelerator exists now — verified 2026-10-05.

- **What:** Versal AI Core adaptive SoC in an enhanced space-grade
  package (lidless organic, 2197-ball BGA), sampling with early-access
  customers.
- **Qualification:** under test toward MIL-PRF-38535 **Class Y** (the top
  spaceflight tier); flight-qualified units expected **H2 2027**.
- **Mission envelope:** package designed for missions of up to **15 years**.
- **Compatibility:** pin-compatible with the VC1902 commercial and
  defense-grade parts in the same 2197 BGA — one board design spans dev,
  defense, and flight units. This de-risks early development: prototype
  on VC1902, fly XQRVC1902.
- **Why it matters for eos-aero:** in-orbit vector/payload compute —
  on-board AI (sensor fusion, anomaly detection, autonomy) without the
  downlink bottleneck. Pairs with the Track 1 accelerator-HAL work
  (`eos` `docs/track1/accelerator-hal-profiles.md`, "large" tier).
- **Sources:** AMD newsroom (sampling announcement);
  AMD DS946 Versal ACAP overview (package/mechanical).
- **Catalog:** `ePhysicalAI-PCB-Hardware-Designs` `parts/silicon/amd_xqrvc1902.json`.

## Shortlist (track, don't commit)

| Part | Role | Status | Note |
|---|---|---|---|
| AMD XQRVC1902 | In-orbit AI compute | Sampling; Class Y in progress; flight H2 2027 | Headline target above |
| TI / Infineon space-grade MCUs | Flight computer, power | Vendors are Zephyr Summit Platinum sponsors (see below) | Evaluate at the summit |
| Upbeat Bluemag Pi | COTS dual-brain reference | Announced Oct 2026; CEATEC demo Oct 13–16 | SiFive E3 (flight-critical) + E2 (AI/system): the dual-brain pattern in silicon. COTS reference for the deterministic/AI split, not a flight part |
| D-Robotics S100P | COTS safety-compute reference | Announced Oct 2026 | 6×Cortex-A78AE (safety-capable) + 4×Cortex-R52+ in DCLS (dual-core lockstep): the dual-brain *safety* split in silicon — performance cores plus lockstep safety cores on one part. Second COTS reference for the safety architecture, alongside Bluemag Pi |
| NXP i.MX RT1186 (FRDM-IMXRT1186) | Deterministic networking reference | Board launched Sept 2026 | Crossover MCU (800 MHz M7 + 300 MHz M33) with dual GbE TSN switching + dual Fast Ethernet EtherCAT/TSN — the affordable TSN endpoint/bridge reference for deterministic avionics-adjacent networking; pairs with the eNet TSN lane |
| NXP Ara240 DNPU | COTS edge-AI compute reference | Shipping (Mouser, Oct 2026) | 40 eTOPS discrete NPU, PCIe Gen4/USB, ~6.6 W, secure boot + HW RoT — the affordable COTS reference for on-board AI compute; pairs with Track-1 accelerator-HAL large tier |
| Nordic nRF54LC10A | Low-power connectivity / telemetry reference | Announced Oct 2026 | 128 MHz Cortex-M33 + RISC-V coprocessor, 1 MB NVM / 192 KB RAM, BLE 6.x with Channel Sounding, 802.15.4 (Thread/Zigbee/Matter), sub-50 nA hibernate — the connectivity reference the shortlist lacked; a telemetry/beacon-class part, not a flight-compute target |
| Amlogic A311Y3 + HPMicro HPM5E3Y | Motion-control reference (EtherCAT master + real-time MCU) | Demonstrated at CIIF 2026 (Oct 13) | A311Y3 (8 TOPS NPU) as EtherCAT master with HPM5E3Y motor-control MCUs closing real-time position feedback on an eight-axis humanoid platform — the master / real-time-MCU split in shipped form. Aerospace-adjacent motion-control reference, not a flight-compute target. Source: https://www.einpresswire.com/article/949216481/accelerating-humanoid-robot-development-amlogic-and-hpmicro-demonstrate-ethercat-based-joint-motor-control-at-ciif-2026 |
| Qualcomm Dragonwing FWA Gen 6 Elite | Comms + inference reference (5G Advanced / NR-NTN) | Unveiled at Network X 2026 (Oct 2026) | 5G Advanced (Rel-19) with NR-NTN satellite fallback, tri-band Wi-Fi 8, 10 TOPS NPU, quad-frequency GNSS, CNSA 2.0-aligned quantum-resistant security — the NTN satellite fallback for UAV/aero telemetry links plus on-board inference in one platform. A comms+inference reference for beyond-line-of-sight links, not a flight-compute target |

Keep this table short: a target earns a row when it has a verified
qualification path or a sampling program, not a press release.

## Zephyr Summit 2026 — session-mining plan (Oct 7–9, Prague)

The summit is two days out. Mine it for the two decisions this doc and
`docs/functional-safety.md` feed:

1. **CRA readiness** — the CRA's reporting duties are live (since
   11 Sept 2026); aerospace products are in scope. Look for sessions on
   SBOM practice, vulnerability disclosure for embedded, and ENISA
   reporting workflows. Compare against `eSec`
   `docs/cra-incident-reporting-runbook.md`.
2. **Functional safety** — Zephyr's safety story (the benchmark eos is
   measured against) and any safety-case tooling. Compare against
   `docs/functional-safety.md`.
3. **TI / Infineon Platinum presence** — both are relevant silicon
   vendors for the shortlist above; note any space-grade or
   long-lifecycle announcements.

Output: a dated summit-notes file under `docs/` within a week of the
event, with concrete follow-ups (not a trip report).

## Watchlist — not yet rows (added 2026-10-15)

Named here so the shortlist above stays honest about what is a
tracked target and what is only a reference point:

- **MediaTek Genio 720** — comms/inference reference silicon, not
  an aero target row. Its canonical roster entry lives in eAI's
  silicon roster (Genio family section), and the board-level
  watchlist entry (a Genio 720 eval board) lives in
  ePhysicalAI-PCB-Hardware-Designs' Incoming list. eos-aero cites it only
  where a comms or inference comparison needs the reference; it
  gets a row here only if an aero program actually selects it.
