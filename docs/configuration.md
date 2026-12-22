# dsh-warranty-calc 配置与规则参考

本文件收录 `dsh-warranty-calc` 的完整配置项、工具输入参数与出厂规则清单（`rules/warranty-calc.yaml`）。

## 插件配置（`plugin.config`）

| 键名 | 类型 | 默认值 | 说明 |
| :--- | :--- | :--- | :--- |
| `rulesFile` | `string` | `rules/warranty-calc.yaml` | 自定义规则文件（YAML）的相对或绝对路径，用于调整金额字段映射或容差。 |
| `disabledRules` | `string[]` | `[]` | 按规则 ID 停用指定出厂规则（例如按“配件 + 工时 - 免赔额”结算时可停用 `["WC-005"]`）。 |
| `onlyRules` | `string[]` | `[]` | 仅运行列表内的规则 ID；为空数组时运行全部未停用规则。 |
| `skipNotes` | `Record<string, string>` | `{}` | 为已跳过或停用的规则附加人工说明，原样透传到结构化报告中。 |
| `timeoutMs` | `number` | `120000` | 单次工具调用的超时上限（毫秒）。 |

## 工具参数（`warranty_calc`）

| 参数名 | 类型 | 必填 | 说明 |
| :--- | :--- | :--- | :--- |
| `file` | `string` | 与 `material` 二选一 | 待核对的质保索赔台账 JSON 文件路径。 |
| `material` | `object \| string` | 与 `file` 二选一 | 直接内联传入的索赔台账 JSON 对象或 JSON 字符串。 |
| `rulesFile` | `string` | 否 | 单次调用临时指定的规则文件路径，优先级高于 `plugin.config.rulesFile`。 |
| `only` | `string[]` | 否 | 单次调用仅执行的规则 ID 子集。 |

## 出厂规则清单（`rules/warranty-calc.yaml`）

全部 7 条出厂规则严重度封顶 `warn` 或 `info`；日期解析仅识别 `YYYY-MM-DD` 与 `YYYY-MM-DD HH:mm`。

| 规则 ID | 级别 | 规则类型 | 核对要点与关键参数 |
| :--- | :--- | :--- | :--- |
| `WC-001` | `warn` | `direct` | 核对每条记录是否填写索赔单号或配件名称（参考市场监管总局令第 43 号）。 |
| `WC-002` | `info` | `local` | 核对索赔日期是否落在台账自填的质保截止日（`warrantyEndAt`）以内；缺少该栏时进入 `skipped`，插件从不自动推算截止日。 |
| `WC-003` | `warn` | `derived-from-principle` | 核对索赔里程是否可解析为有效数值。 |
| `WC-004` | `info` | `local` | 核对索赔里程是否不超过台账自填里程上限（`warrantyMiles`）；不内置厂商里程门槛。 |
| `WC-005` | `warn` | `direct` | 核对配件索赔金额是否等于 `数量 × 单价`（参考市场监管总局令第 43 号第十九条，默认容差 `0.01`）；支持重指 `resultField`。 |
| `WC-006` | `warn` | `derived-from-principle` | 核对销售日期不晚于索赔日期。 |
| `WC-007` | `warn` | `derived-from-principle` | 核对同一配件下的索赔单号是否唯一。 |
