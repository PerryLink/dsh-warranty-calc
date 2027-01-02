# dsh-warranty-calc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 純離線本機唯讀外掛
<!-- /automd:compat -->

## 簡介

`dsh-warranty-calc` 是面向質保索賠台帳的 DeepSeek Harness 純離線核對外掛，透過 `warranty_calc` 工具依版本化 YAML 規則庫核對索賠單號、台帳自填質保截止日視窗、里程上限、配件金額算式、銷售與索賠日期先後及同配件單號唯一性，並輸出可定位的結構化差異清單。

![dsh-warranty-calc 工具卡片](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **質保口徑與業務邊界聲明**：質保政策由各廠商自行制定，不存在全國統一的單一質保門檻，因此本外掛全部出廠規則嚴重度封頂 `warn`/`info`。外掛**從不推算質保截止日**（不同廠商對月份天數、開票日/交付日起算點以及三包有效期與包修期的界定各不相同，須由使用方在台帳中明確填入 `warrantyEndAt`）；`WC-004` 不內建里程上限，時間與里程為兩個獨立限制並以先到者為準；`WC-005` 僅覆蓋配件金額（`數量 × 單價`），按「配件 + 工時 - 免賠額」結算的台帳請重指 `resultField` 或停用該規則；日期僅識別 `YYYY-MM-DD` 與 `YYYY-MM-DD HH:mm`。

## 快速上手

1. 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### 裝完後第一句試試

> 用自帶樣例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*（內建樣例路徑：`samples/quickstart/input/WC-001-unsafe.json`）*

2. 在專案根目錄執行內建最小樣例腳本：

```bash
node samples/quickstart/run.mjs
```

3. 預設樣例讀取 `samples/quickstart/input/WC-001-unsafe.json`，預期輸出：

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![快速上手運行效果](docs/assets/quickstart.png)

## 核心能力

- **索賠單號與同配件去重（`WC-001`、`WC-007`）**：核對每筆記錄是否填寫索賠單號或配件名稱（參考市場監管總局令第 43 號），並校驗同一配件下索賠單號無重複。
- **質保時間與里程視窗核對（`WC-002`、`WC-003`、`WC-004`、`WC-006`）**：校驗銷售日期不晚於索賠日期、索賠里程可解析為數值，並依台帳自填的 `warrantyEndAt` 與 `warrantyMiles` 獨立比對時間視窗與里程上限。
- **配件金額算式覆核（`WC-005`）**：依市場監管總局令第 43 號第十九條原則核對配件金額 `數量 × 單價`（預設容差 `0.01`）。

## 工作原理

![dsh-warranty-calc 工作流程圖](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. 接收 `file` 路徑或內嵌 `material` JSON 索賠台帳，並載入預設或自訂 YAML 規則檔。
2. 逐筆執行 7 項規則，記錄列號、欄位名、算術差值與規則依據；缺少自填截止日等選填欄位時顯式記入 `skipped`。
3. 彙總 `issueCount`、`summary`（`error`/`warn`/`info`）及 `skippedCount` 回傳呼叫方。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具，無 CLI 子命令或 Web UI：

| 工具名 | 用途 | 核心參數 |
| :--- | :--- | :--- |
| `warranty_calc` | 依規則庫核對質保索賠台帳的視窗、里程與配件金額自洽性 | `file` 或 `material`（二選一），選填 `rulesFile`、`only` |

## 配置

透過 `plugin.config` 可自訂規則檔案路徑、停用或限定規則子集及逾時時間。常用配置鍵：`rulesFile`、`disabledRules`、`onlyRules`、`skipNotes`、`timeoutMs`（預設 `120000`）。

完整配置項與全部 7 條規則參數見 [配置與規則參考](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **零外聯與唯讀執行**：`network: false`、`writes: []`、`external: []`，全程在本機記憶體完成核對，不外傳客戶與索賠資料，不修改源台帳。
- **不推算截止日、不內建廠商政策**：`WC-002` 與 `WC-004` 嚴格依據台帳自填的 `warrantyEndAt` 和 `warrantyMiles` 比對，不構成拒賠或賠付審批決定。
- **金額與日期格式邊界**：`WC-005` 僅核對配件 `數量 × 單價`；日期僅支援 `YYYY-MM-DD` 與 `YYYY-MM-DD HH:mm`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **套件管理器**：`pnpm@11.28.5`

## 擴充與進階

- **適配含工時與免賠額的結算單**：在 `plugin.config.disabledRules` 中停用 `"WC-005"`，或複製 `rules/warranty-calc.yaml` 將 `WC-005` 的 `resultField` 重指至純配件小計欄。
- **定向核對金額與去重**：批次呼叫時傳入 `only: ["WC-005", "WC-007"]`。

## FAQ

**為什麼外掛不根據銷售日期加上質保月數自動算出截止日？**
各品牌對「按自然月/按 30 天」「從開票日還是交車日起算」以及「三包有效期與包修期區別」口徑不同，自動推算極易在邊界日產生爭議，因此強制要求核對台帳自填的 `warrantyEndAt`。

**如果同時約定了 3 年或 10 萬公里質保，外掛怎麼處理？**
`WC-002`（日期視窗）與 `WC-004`（里程上限）作為兩條獨立規則分別校驗，任一超限均會單獨提示，對應產業「時間與里程以先到者為準」的慣例。

## 生態與互操作

`dsh-warranty-calc` 屬於 PerryLink 維護的 DeepSeek Harness 產業核對外掛家族，可與 `dsh-repair-order-qc` 等售後品質核對外掛搭配使用。完整 99 個外掛列表見 [外掛家族目錄](docs/family.md)。

## 開發與授權

本機全量驗證（型別檢查、單元測試、引文校驗、README 校驗、自包含校驗與鎖檔案校驗）：

```bash
pnpm run check
```

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。

<!-- automd:footer -->
<!-- /automd:footer -->
