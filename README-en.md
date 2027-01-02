# dsh-warranty-calc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **5,418** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-warranty-calc); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-warranty-calc` is an offline, read-only DeepSeek Harness plugin for checking warranty claim ledgers. Through the `warranty_calc` tool, it validates claim identifiers, ledger-stated warranty expiration windows, mileage limits, parts amount arithmetic, sale-vs-claim date ordering, and per-part claim uniqueness against a versioned YAML rule set.

![dsh-warranty-calc tool card](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **Warranty Scope & Business Boundary Notice**: Warranty policies are set by individual manufacturers with no single uniform threshold, so all bundled rules cap at `warn` or `info`. This plugin **never calculates warranty expiration dates** (month lengths, invoice vs. delivery start dates, and statutory three-guarantees vs. repair-period rules vary by manufacturer, so users must supply `warrantyEndAt` in the ledger). `WC-004` ships no built-in mileage cap, and time and mileage are checked as independent limits (whichever comes first). `WC-005` covers parts amounts (`quantity × unitPrice`) only; for settlements combining parts, labor, and deductibles, remap `resultField` or disable `WC-005`. Dates recognize only `YYYY-MM-DD` and `YYYY-MM-DD HH:mm`.

## Quick Start

1. Install the plugin:

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/WC-001-unsafe.json`)*


2. Run the bundled minimal sample script from the repository root:

```bash
node samples/quickstart/run.mjs
```

3. Using `samples/quickstart/input/WC-001-unsafe.json`, the expected output is:

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

**First-run chat prompt:** *"Run `warranty_calc` on `samples/quickstart/input/WC-001-unsafe.json` to flag warranty date/mileage violations and parts-amount mismatches."*

![Quickstart output](docs/assets/quickstart.png)

## Core Capabilities

- **Claim ID & per-part uniqueness (`WC-001`, `WC-007`)**: Checks that each row declares a claim number or part name (referencing SAMR Order No. 43) and enforces unique claim numbers per part.
- **Warranty date & mileage windows (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: Verifies that sale dates precede claim dates, claim mileage parses cleanly as a number, and claims fall within ledger-entered `warrantyEndAt` and `warrantyMiles` ceilings.
- **Parts amount arithmetic (`WC-005`)**: Recomputes `quantity × unitPrice` within a `0.01` tolerance (referencing Article 19 of SAMR Order No. 43).

## How It Works

![dsh-warranty-calc workflow](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. Accepts a JSON claim ledger via `file` path or inline `material`, along with the default or custom YAML rule file.
2. Evaluates all 7 rules row by row, recording row locations, fields, numeric deltas, and rule references; missing optional fields such as `warrantyEndAt` are explicitly recorded under `skipped`.
3. Returns structured counts (`issueCount`, `summary`, `skippedCount`) and itemized findings.

## Commands, Tools & UI

This plugin registers one read-only tool in DeepSeek Harness and provides no CLI subcommands or web UI:

| Tool | Purpose | Key Parameters |
| :--- | :--- | :--- |
| `warranty_calc` | Audits warranty claim ledgers for window, mileage, and parts-amount consistency | `file` or `material` (one required); optional `rulesFile`, `only` |

## Configuration

Customize rule paths, rule filters, skip notes, and timeouts via `plugin.config` using `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, and `timeoutMs` (default `120000`).

See [Configuration & Rules Reference](docs/configuration.md) for the full option matrix and all 7 rule definitions.

## Security Boundaries, Permissions & Known Limitations

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`. All checks run locally in memory with no network traffic and no file mutations.
- **No inferred expiration dates or manufacturer policies**: `WC-002` and `WC-004` strictly check against ledger-provided `warrantyEndAt` and `warrantyMiles` values and never approve or deny claims.
- **Amount & date parsing boundaries**: `WC-005` checks parts `quantity × unitPrice` only; dates accept `YYYY-MM-DD` and `YYYY-MM-DD HH:mm` only.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adapted for `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Package manager**: `pnpm@11.28.5`

## Extensions & Advanced Usage

- **Handle labor & deductible settlements**: Add `"WC-005"` to `plugin.config.disabledRules`, or copy `rules/warranty-calc.yaml` and point `WC-005`'s `resultField` to your parts-subtotal column.
- **Targeted amount & duplicate checks**: Pass `only: ["WC-005", "WC-007"]` in batch workflows.

## FAQ

**Why does the plugin not compute `warrantyEndAt` from sale date plus warranty months?**
Manufacturers differ on calendar months vs. 30-day months, invoice vs. delivery start dates, and statutory three-guarantees vs. repair windows. Comparing against the ledger's explicit `warrantyEndAt` avoids boundary-day disputes.

**How are dual limits like "3 years or 100,000 km" handled?**
`WC-002` (date window) and `WC-004` (mileage cap) run as independent checks, so exceeding either limit raises its own notice, matching the standard whichever-comes-first rule.

## Ecosystem & Interoperability

`dsh-warranty-calc` belongs to the PerryLink DeepSeek Harness plugin family and pairs with after-sales quality plugins such as `dsh-repair-order-qc`. See the full 99-plugin catalog in [Plugin Family Catalog](docs/family.md).

## Development & License

Run the full local verification suite (typecheck, tests, citation checks, README checks, self-contained check, and lockfile check):

```bash
pnpm run check
```

Licensed under [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
