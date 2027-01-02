# dsh-warranty-calc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 纯离线本地只读插件
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**5,418**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-warranty-calc)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-warranty-calc` 是面向质保索赔台账的 DeepSeek Harness 纯离线核对插件，通过 `warranty_calc` 工具按版本化 YAML 规则库核对索赔单号、台账自填质保截止日窗口、里程上限、配件金额算式、销售与索赔日期先后及同配件单号唯一性，并输出可定位的结构化差异清单。

![dsh-warranty-calc 工具卡片](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **质保口径与业务边界声明**：质保政策由各厂商自行制定，不存在全国统一的单一质保门槛，因此本插件全部出厂规则严重度封顶 `warn`/`info`。插件**从不推算质保截止日**（不同厂商对月份天数、发票日/交付日起算点以及三包有效期与包修期的界定各不相同，须由使用方在台账中明确填入 `warrantyEndAt`）；`WC-004` 不内置里程上限，时间与里程为两个独立限制并以先到者为准；`WC-005` 仅覆盖配件金额（`数量 × 单价`），按“配件 + 工时 - 免赔额”结算的台账请重指 `resultField` 或停用该规则；日期仅识别 `YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm`。

## 快速上手

1. 安装插件：

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/WC-001-unsafe.json`，零准备直接可测)*


2. 在仓库根目录运行自带的最小样例脚本：

```bash
node samples/quickstart/run.mjs
```

3. 默认样例读取 `samples/quickstart/input/WC-001-unsafe.json`，预期输出：

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

**首跑对话示例**：*「用 `warranty_calc` 核验 `samples/quickstart/input/WC-001-unsafe.json`，检查质保截止日、里程上限与配件金额勾稽异常。」*

![快速上手运行效果](docs/assets/quickstart.png)


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **索赔单号与同配件去重（`WC-001`、`WC-007`）**：核对每条记录是否填写索赔单号或配件名称（参考市场监管总局令第 43 号），并校验同一配件下索赔单号无重复。
- **质保时间与里程窗口核对（`WC-002`、`WC-003`、`WC-004`、`WC-006`）**：校验销售日期不晚于索赔日期、索赔里程可解析为数值，并按台账自填的 `warrantyEndAt` 与 `warrantyMiles` 独立比对时间窗口与里程上限。
- **配件金额算式复核（`WC-005`）**：按市场监管总局令第 43 号第十九条原则核对配件金额 `数量 × 单价`（默认容差 `0.01`）。

## 工作原理

![dsh-warranty-calc 工作流程图](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. 接收 `file` 路径或内联 `material` JSON 索赔台账，并加载默认或自定义 YAML 规则文件。
2. 逐条执行 7 项规则，记录行号、字段名、算术差值与规则依据；缺少自填截止日等可选字段时显式记入 `skipped`。
3. 汇总 `issueCount`、`summary`（`error`/`warn`/`info`）及 `skippedCount` 返回调用方。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具，无 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心参数 |
| :--- | :--- | :--- |
| `warranty_calc` | 按规则库核对质保索赔台账的窗口、里程与配件金额自洽性 | `file` 或 `material`（二选一），可选 `rulesFile`、`only` |

## 配置

通过 `plugin.config` 可自定义规则文件路径、停用或限定规则子集及超时时间。常用配置键：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（默认 `120000`）。

完整配置项与全部 7 条规则参数见 [配置与规则参考](docs/configuration.md)。

## 安全边界、权限与已知限制

- **零外联与只读执行**：`network: false`、`writes: []`、`external: []`，全程在本地内存完成核对，不外传客户与索赔数据，不修改源台账。
- **不推算截止日、不内置厂商政策**：`WC-002` 与 `WC-004` 严格依据台账自填的 `warrantyEndAt` 和 `warrantyMiles` 比对，不构成拒赔或赔付审批决定。
- **金额与日期格式边界**：`WC-005` 仅核对配件 `数量 × 单价`；日期仅支持 `YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **包管理器**：`pnpm@11.28.5`

## 扩展与进阶

- **适配含工时与免赔额的结算单**：在 `plugin.config.disabledRules` 中停用 `"WC-005"`，或复制 `rules/warranty-calc.yaml` 将 `WC-005` 的 `resultField` 重指至纯配件小计栏。
- **定向核对金额与去重**：批处理调用时传入 `only: ["WC-005", "WC-007"]`。

## FAQ

**为什么插件不根据销售日期加上质保月数自动算出截止日？**
各品牌对“按自然月/按 30 天”“从开票日还是交车日起算”以及“三包有效期与包修期区别”口径不同，自动推算极易在边界日产生争议，因此强制要求核对台账自填的 `warrantyEndAt`。

**如果同时约定了 3 年或 10 万公里质保，插件怎么处理？**
`WC-002`（日期窗口）与 `WC-004`（里程上限）作为两条独立规则分别校验，任一超限均会单独提示，对应行业“时间与里程以先到者为准”的惯例。

## 生态与互操作

`dsh-warranty-calc` 属于 PerryLink 维护的 DeepSeek Harness 行业核对插件家族，可与 `dsh-repair-order-qc` 等售后质量核对插件配合使用。完整 99 个插件列表见 [插件家族目录](docs/family.md)。

## 开发与许可证

本地全量验证（类型检查、单元测试、引文校验、README 校验、自包含校验与锁文件校验）：

```bash
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
