# dsh-warranty-calc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local offline somente leitura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **5,418** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-warranty-calc); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-warranty-calc` é um plugin offline e somente leitura para DeepSeek Harness voltado à verificação de registros de acionamento de garantia. Por meio da ferramenta `warranty_calc`, valida identificadores de solicitação, janelas de vencimento de garantia informadas no registro, limites de quilometragem, aritmética de valores de peças, ordem entre data de venda e solicitação e unicidade por peça contra um conjunto YAML versionado.

![dsh-warranty-calc tool card](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **Aviso de escopo de garantia e limite comercial**: As políticas de garantia são definidas por cada fabricante sem limite uniforme, portanto todas as regras integradas são limitadas a `warn` ou `info`. Este plugin **nunca calcula datas de vencimento de garantia** (`warrantyEndAt` deve ser informado no registro). `WC-004` não traz limite de quilometragem embutido, e tempo/quilometragem são verificados de forma independente. `WC-005` cobre apenas valores de peças (`quantity × unitPrice`). Datas aceitam apenas `YYYY-MM-DD` e `YYYY-MM-DD HH:mm`.

## Início rápido

1. Instale o plugin:

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

2. Execute a amostra mínima a partir da raiz do repositório:

```bash
node samples/quickstart/run.mjs
```

3. Com `samples/quickstart/input/WC-001-unsafe.json`, a saída esperada é:

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Quickstart output](docs/assets/quickstart.png)

## Recursos principais

- **ID de solicitação e unicidade por peça (`WC-001`, `WC-007`)**: Confere se cada linha declara número de solicitação ou nome da peça (referenciando SAMR Order No. 43) e exige números únicos por peça.
- **Janelas de data e quilometragem (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: Verifica se a data de venda antecede a solicitação, se a quilometragem é numérica e se as solicitações respeitam `warrantyEndAt` e `warrantyMiles`.
- **Aritmética de peças (`WC-005`)**: Recalcula `quantity × unitPrice` com tolerância `0.01` (referenciando o artigo 19 de SAMR Order No. 43).

## Como funciona

![dsh-warranty-calc workflow](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. Aceita registro JSON via `file` ou `material` embutido, junto ao arquivo YAML de regras.
2. Avalia as 7 regras linha por linha, registrando localizações, campos, deltas numéricos e referências; campos opcionais ausentes como `warrantyEndAt` aparecem em `skipped`.
3. Retorna contagens estruturadas (`issueCount`, `summary`, `skippedCount`) e achados detalhados.

## Comandos, ferramentas e interface

Este plugin registra uma ferramenta somente leitura no DeepSeek Harness e não fornece subcomandos CLI ou interface web:

| Ferramenta | Finalidade | Parâmetros principais |
| :--- | :--- | :--- |
| `warranty_calc` | Audita registros de garantia quanto à consistência de janela, quilometragem e valor de peças | `file` ou `material` (um obrigatório); opcionais `rulesFile`, `only` |

## Configuração

Personalize caminhos de regras, filtros, notas de omissão e tempos limite via `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` e `timeoutMs` (padrão `120000`).

Consulte [Configuration & Rules Reference](docs/configuration.md) para a matriz completa de opções e as 7 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`. Tudo roda localmente em memória sem rede ou gravações.
- **Sem datas inferidas nem políticas de fabricante**: `WC-002` e `WC-004` verificam estritamente `warrantyEndAt` e `warrantyMiles` do registro e nunca aprovam ou negam solicitações.
- **Limites de análise de valor e data**: `WC-005` verifica apenas `quantity × unitPrice`; datas aceitam somente `YYYY-MM-DD` e `YYYY-MM-DD HH:mm`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gerenciador de pacotes**: `pnpm@11.7.0`

## Extensões e uso avançado

- **Tratar mão de obra e franquias**: Adicione `"WC-005"` a `plugin.config.disabledRules`, ou copie `rules/warranty-calc.yaml` e aponte `resultField` de `WC-005` para a coluna de subtotal de peças.
- **Verificações direcionadas**: Passe `only: ["WC-005", "WC-007"]` em fluxos em lote.

## Perguntas frequentes

**Por que o plugin não calcula `warrantyEndAt` a partir da data de venda mais os meses de garantia?**  
Fabricantes divergem entre meses corridos e de 30 dias, início por nota fiscal ou entrega, e prazos legais ou de reparo. Comparar com `warrantyEndAt` explícito evita disputas de data limite.

**Como limites duplos como "3 anos ou 100.000 km" são tratados?**  
`WC-002` (janela de data) e `WC-004` (teto de quilometragem) rodam de forma independente, seguindo o critério do que ocorrer primeiro.

## Ecossistema e interoperabilidade

`dsh-warranty-calc` pertence à família PerryLink e combina com plugins de pós-venda como `dsh-repair-order-qc`. Veja o catálogo de 99 plugins em [Plugin Family Catalog](docs/family.md).

## Desenvolvimento e licença

Execute a suíte local completa de verificação:

```bash
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).

<!-- automd:footer -->
