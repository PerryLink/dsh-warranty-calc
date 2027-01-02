# dsh-warranty-calc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local offline somente leitura
<!-- /automd:compat -->

## Visão geral

`dsh-warranty-calc` é um plugin offline e somente leitura para DeepSeek Harness voltado à auditoria de registros de reivindicações de garantia. Por meio da ferramenta `warranty_calc`, verifica números de reivindicação, janelas de vencimento declaradas no registro, limites de quilometragem, aritmética de valores de peças, ordem entre data de venda e reivindicação e unicidade por peça com base em um conjunto versionado de regras YAML.

![Cartão da ferramenta dsh-warranty-calc](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **Aviso de escopo e limites de negócio**: As políticas de garantia são definidas por cada fabricante sem um limite nacional único; por isso todas as regras integradas têm severidade máxima `warn` ou `info`. Este plugin **nunca calcula datas de vencimento da garantia** (duração de meses, início na nota fiscal ou entrega e diferenças entre garantia legal e contratual variam por fabricante; o registro deve informar `warrantyEndAt`). `WC-004` não inclui teto fixo de quilometragem; tempo e quilometragem são verificados de forma independente (o que ocorrer primeiro). `WC-005` cobre apenas valores de peças (`quantity × unitPrice`); para acertos com mão de obra e franquia, redirecione `resultField` ou desative `WC-005`. Datas aceitam apenas `YYYY-MM-DD` e `YYYY-MM-DD HH:mm`.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### Experimente primeiro após instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Amostra incluída: `samples/quickstart/input/WC-001-unsafe.json`)*

2. Execute o script mínimo de amostra na raiz do repositório:

```bash
node samples/quickstart/run.mjs
```

3. Com `samples/quickstart/input/WC-001-unsafe.json`, a saída esperada é:

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Saída de início rápido](docs/assets/quickstart.png)

## Capacidades principais

- **ID de reivindicação e unicidade por peça (`WC-001`, `WC-007`)**: Verifica se cada linha informa número de reivindicação ou nome da peça (referência à Ordem SAMR n.º 43) e impede duplicidade de números para a mesma peça.
- **Janelas de data e quilometragem (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: Confirma que a data de venda precede a de reivindicação, que a quilometragem é numérica e que a reivindicação respeita `warrantyEndAt` e `warrantyMiles` informados no registro.
- **Aritmética de valores de peças (`WC-005`)**: Recalcula `quantity × unitPrice` com tolerância `0.01` (referência ao Artigo 19 da Ordem SAMR n.º 43).

## Como funciona

![Fluxo de trabalho do dsh-warranty-calc](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. Recebe um registro JSON de reivindicações via caminho `file` ou conteúdo `material`, além do arquivo YAML de regras padrão ou personalizado.
2. Avalia todas as 7 regras linha a linha registrando posições, campos, diferenças e referências; campos opcionais ausentes como `warrantyEndAt` são listados explicitamente em `skipped`.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não oferece subcomandos CLI nem interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `warranty_calc` | Audita registros de garantia quanto a janelas, quilometragem e aritmética de peças | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempo limite via `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Referência de configuração e regras](docs/configuration.md) para a matriz completa de opções e as 7 definições de regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Todas as verificações rodam em memória local sem tráfego de rede nem alteração de arquivos.
- **Sem datas inferidas nem políticas de fabricante**: `WC-002` e `WC-004` comparam estritamente com `warrantyEndAt` e `warrantyMiles` do registro e nunca aprovam ou negam reivindicações.
- **Limites de valor e formato de data**: `WC-005` verifica apenas `quantity × unitPrice` de peças; datas aceitam somente `YYYY-MM-DD` e `YYYY-MM-DD HH:mm`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado ao modo padrão PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gerenciador de pacotes**: `pnpm@11.28.5`

## Extensões e uso avançado

- **Acertos com mão de obra e franquia**: Adicione `"WC-005"` a `plugin.config.disabledRules`, ou copie `rules/warranty-calc.yaml` e aponte `resultField` de `WC-005` para a coluna de subtotal de peças.
- **Verificação direcionada de valores e duplicados**: Passe `only: ["WC-005", "WC-007"]` em fluxos em lote.

## Perguntas frequentes

**Por que o plugin não calcula `warrantyEndAt` a partir da data de venda mais os meses de garantia?**
Os fabricantes diferem quanto a meses civis ou de 30 dias, data da nota fiscal ou entrega e garantia legal versus contratual; comparar com o `warrantyEndAt` explícito do registro evita disputas em dias limite.

**Como são tratados limites duplos como "3 anos ou 100.000 km"?**
`WC-002` (janela de datas) e `WC-004` (limite de quilometragem) rodam como regras independentes, emitindo aviso separado sempre que qualquer um deles for excedido.

## Ecossistema e interoperabilidade

`dsh-warranty-calc` integra a família de plugins PerryLink para DeepSeek Harness e combina com plugins de qualidade pós-venda como `dsh-repair-order-qc`. Veja o catálogo de 99 plugins em [Catálogo da família de plugins](docs/family.md).

## Desenvolvimento e licença

Execute a suíte completa de verificação local (typecheck, testes, citações, sincronização de README, verificação autocontida e lockfile):

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
