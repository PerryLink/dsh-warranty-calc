# Screenshot Storyboard — dsh-warranty-calc

> Target viewport: `1440x900` (DSH Desktop light theme, sanitized sample paths, zero personal/PII data).

## Shot 1 — Tool Card & Capability Overview
- **Existing asset**: `docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png`
- **Focus**: Plugin identity, `warranty_calc` read-only tool, 7 versioned YAML rules (`WC-001`–`WC-007`), and offline boundary.

## Shot 2 — Quickstart Sample Audit Output
- **Existing asset**: `docs/assets/quickstart.png`
- **Input sample**: `samples/quickstart/input/WC-001-unsafe.json`
- **Prompt**: "用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。"
- **Expected highlights**: `warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)` with row/field localization and explicit `skipped` accounting.

## Shot 3 — Rule Evaluation Workflow Diagram
- **Existing asset**: `docs/assets/dsh-warranty-calc-flow-v5-light.svg`
- **Focus**: JSON ledger input (`file`/`material`) → YAML rule loading → 7-rule check (claim ID, date/mileage windows, parts arithmetic, uniqueness) → structured findings & `skipped` report.
