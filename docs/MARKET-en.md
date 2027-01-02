# Warranty claim check (`dsh-warranty-calc`)

An offline, read-only DeepSeek Harness plugin for checking warranty claim registers. Through `warranty_calc`, it audits claim identifiers, ledger-stated warranty expiration windows, mileage limits, parts amount arithmetic (`quantity × unitPrice`), sale-vs-claim date ordering, and per-part claim uniqueness against a versioned YAML rule set.

![dsh-warranty-calc tool card](assets/dsh-warranty-calc-tool-card-2026-12-13.png)

## When to Use

- **Claim ID & per-part uniqueness (`WC-001`, `WC-007`)**: Verifies every row declares a claim number or part name (referencing SAMR Order No. 43) and checks unique claim numbers per part.
- **Warranty date & mileage windows (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: Checks sale dates precede claim dates, claim mileage parses cleanly, and claims fall within ledger-entered `warrantyEndAt` and `warrantyMiles` ceilings.
- **Parts amount arithmetic (`WC-005`)**: Recomputes `quantity × unitPrice` within a `0.01` tolerance (referencing Article 19 of SAMR Order No. 43).

## Try This First After Install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/WC-001-unsafe.json`)*

![Quickstart output](assets/quickstart.png)

## Tools Included

| Tool | Permission Level | Purpose |
| :--- | :--- | :--- |
| `warranty_calc` | Read-only (`fs:read`) | Reads a JSON claim ledger via `file` or `material` and returns row-level findings, `issueCount`, `summary`, and `skippedCount` |

## Permissions & Scope Boundaries

- **Offline & read-only**: `network: false`, `writes: []`, `external: []`; never transmits claim data or modifies source ledgers.
- **No inferred expiration dates or manufacturer policies**: All bundled rules cap at `warn` or `info`. The plugin never calculates `warrantyEndAt` and ships no built-in mileage cap; time and mileage are checked independently (whichever comes first) and outputs never constitute claim approval or denial.
- **Amount & date parsing boundaries**: `WC-005` covers parts `quantity × unitPrice` only (remap `resultField` or disable for labor/deductible settlements); dates accept `YYYY-MM-DD` and `YYYY-MM-DD HH:mm` only.
