# dsh-warranty-calc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Português](README-pt.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Plugin local sin conexión de solo lectura
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **5,418** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-warranty-calc); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Descripción general

`dsh-warranty-calc` es un plugin local sin conexión y de solo lectura para DeepSeek Harness orientado a comprobar registros de reclamaciones de garantía. A través de la herramienta `warranty_calc`, valida identificadores de reclamación, ventanas de vencimiento de garantía declaradas en el registro, límites de kilometraje, aritmética de importes de piezas, orden entre fecha de venta y reclamación y unicidad de reclamación por pieza frente a un conjunto de reglas YAML versionado.

![dsh-warranty-calc tool card](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **Aviso de alcance de garantía y límite comercial**: Las políticas de garantía las fija cada fabricante sin un umbral uniforme, por lo que todas las reglas integradas se limitan a `warn` o `info`. Este plugin **nunca calcula fechas de vencimiento de garantía** (`warrantyEndAt` debe indicarse en el registro). `WC-004` no incluye límite de kilometraje integrado y el tiempo/kilometraje se comprueban de forma independiente. `WC-005` cubre solo importes de piezas (`quantity × unitPrice`). Las fechas solo admiten `YYYY-MM-DD` y `YYYY-MM-DD HH:mm`.

## Inicio rápido

1. Instala el plugin:

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

2. Ejecuta la muestra mínima integrada desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs
```

3. Con `samples/quickstart/input/WC-001-unsafe.json`, la salida esperada es:

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Quickstart output](docs/assets/quickstart.png)

## Capacidades principales

- **ID de reclamación y unicidad por pieza (`WC-001`, `WC-007`)**: Comprueba que cada fila declare número de reclamación o nombre de pieza (referenciando SAMR Order No. 43) y exige números únicos por pieza.
- **Ventanas de fecha y kilometraje (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: Verifica que la fecha de venta preceda a la de reclamación, que el kilometraje sea numérico y que las reclamaciones respeten `warrantyEndAt` y `warrantyMiles`.
- **Aritmética de piezas (`WC-005`)**: Recalcula `quantity × unitPrice` con tolerancia `0.01` (referenciando el artículo 19 de SAMR Order No. 43).

## Cómo funciona

![dsh-warranty-calc workflow](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. Acepta un registro JSON de reclamaciones mediante ruta `file` o `material` en línea junto con el archivo YAML de reglas.
2. Evalúa las 7 reglas fila por fila, registrando ubicaciones, campos, deltas numéricos y referencias; los campos opcionales faltantes como `warrantyEndAt` se registran en `skipped`.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este plugin registra una herramienta de solo lectura en DeepSeek Harness y no proporciona subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `warranty_calc` | Audita registros de reclamaciones de garantía para coherencia de ventana, kilometraje e importes de piezas | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos límite mediante `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Configuration & Rules Reference](docs/configuration.md) para ver la matriz completa de opciones y las 7 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todo se ejecuta localmente en memoria sin red ni escritura de archivos.
- **Sin fechas de vencimiento inferidas ni políticas de fabricante**: `WC-002` y `WC-004` comprueban estrictamente `warrantyEndAt` y `warrantyMiles` del registro y nunca aprueban ni rechazan reclamaciones.
- **Límites de análisis de importes y fechas**: `WC-005` solo comprueba `quantity × unitPrice`; las fechas aceptan solo `YYYY-MM-DD` y `YYYY-MM-DD HH:mm`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **Gestor de paquetes**: `pnpm@11.7.0`

## Extensiones y uso avanzado

- **Manejar mano de obra y deducibles**: Añade `"WC-005"` a `plugin.config.disabledRules`, o copia `rules/warranty-calc.yaml` y apunta `resultField` de `WC-005` a tu columna de subtotal de piezas.
- **Comprobaciones dirigidas de importe y duplicados**: Pasa `only: ["WC-005", "WC-007"]` en flujos por lotes.

## Preguntas frecuentes

**¿Por qué el plugin no calcula `warrantyEndAt` a partir de la fecha de venta más meses de garantía?**  
Los fabricantes difieren en meses naturales frente a meses de 30 días, inicio por factura frente a entrega y garantías legales frente a reparaciones. Comparar contra `warrantyEndAt` explícito evita disputas de días límite.

**¿Cómo se gestionan los límites dobles como "3 años o 100 000 km"?**  
`WC-002` (ventana de fecha) y `WC-004` (tope de kilometraje) se ejecutan de forma independiente, aplicando el criterio estándar de lo que ocurra primero.

## Ecosistema e interoperabilidad

`dsh-warranty-calc` pertenece a la familia PerryLink y se combina con plugins de calidad posventa como `dsh-repair-order-qc`. Consulta el catálogo de 99 plugins en [Plugin Family Catalog](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite local de verificación completa:

```bash
pnpm run check
```

Bajo licencia [Apache-2.0](LICENSE).

<!-- automd:footer -->
