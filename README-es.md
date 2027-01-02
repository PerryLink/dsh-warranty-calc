# dsh-warranty-calc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Complemento local sin conexión y de solo lectura
<!-- /automd:compat -->

## Descripción general

`dsh-warranty-calc` es un complemento local de solo lectura y sin conexión para DeepSeek Harness orientado a auditar registros de reclamaciones de garantía. Mediante la herramienta `warranty_calc`, verifica identificadores de reclamación, ventanas de vencimiento declaradas en el registro, límites de kilometraje, aritmética de importes de piezas, orden cronológico entre venta y reclamación y unicidad por pieza frente a un conjunto versionado de reglas YAML.

![Tarjeta de herramienta dsh-warranty-calc](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **Aviso de alcance y límites de negocio**: Las políticas de garantía las fija cada fabricante sin un umbral nacional único, por lo que todas las reglas integradas tienen severidad máxima `warn` o `info`. Este complemento **nunca calcula fechas de vencimiento de garantía** (la duración de los meses, el inicio desde factura o entrega y la distinción entre garantía legal y comercial varían por fabricante; debe incluirse `warrantyEndAt` en el registro). `WC-004` no incorpora un tope de kilometraje fijo; tiempo y kilometraje se comprueban de forma independiente (lo que ocurra primero). `WC-005` cubre únicamente importes de piezas (`quantity × unitPrice`); para liquidaciones con mano de obra y franquicias, reasigna `resultField` o desactiva `WC-005`. Solo se reconocen fechas `YYYY-MM-DD` y `YYYY-MM-DD HH:mm`.

## Inicio rápido

1. Instala el complemento:

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### Prueba esto primero tras instalar

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Muestra incluida: `samples/quickstart/input/WC-001-unsafe.json`)*

2. Ejecuta el script mínimo de muestra desde la raíz del repositorio:

```bash
node samples/quickstart/run.mjs
```

3. Con `samples/quickstart/input/WC-001-unsafe.json`, la salida esperada es:

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Salida de inicio rápido](docs/assets/quickstart.png)

## Capacidades principales

- **ID de reclamación y unicidad por pieza (`WC-001`, `WC-007`)**: Verifica que cada fila declare un número de reclamación o nombre de pieza (con referencia a la Orden SAMR n.º 43) y que no existan números duplicados para una misma pieza.
- **Ventanas de fecha y kilometraje (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: Comprueba que la fecha de venta preceda a la de reclamación, que el kilometraje sea numérico y que la reclamación respete los límites `warrantyEndAt` y `warrantyMiles` del registro.
- **Aritmética de importes de piezas (`WC-005`)**: Recalcula `quantity × unitPrice` con tolerancia `0.01` (referencia al artículo 19 de la Orden SAMR n.º 43).

## Cómo funciona

![Flujo de trabajo de dsh-warranty-calc](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. Recibe un registro JSON de reclamaciones mediante ruta `file` o contenido `material`, junto con el archivo YAML de reglas predeterminado o personalizado.
2. Evalúa las 7 reglas fila por fila registrando ubicaciones, campos, diferencias y referencias; los campos opcionales ausentes como `warrantyEndAt` se registran explícitamente en `skipped`.
3. Devuelve recuentos estructurados (`issueCount`, `summary`, `skippedCount`) y hallazgos detallados.

## Comandos, herramientas e interfaz

Este complemento registra una herramienta de solo lectura en DeepSeek Harness y no añade subcomandos CLI ni interfaz web:

| Herramienta | Propósito | Parámetros clave |
| :--- | :--- | :--- |
| `warranty_calc` | Audita registros de reclamaciones de garantía en ventanas, kilometraje y aritmética de piezas | `file` o `material` (uno obligatorio); opcionales `rulesFile`, `only` |

## Configuración

Personaliza rutas de reglas, filtros, notas de omisión y tiempos de espera en `plugin.config` usando `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` y `timeoutMs` (predeterminado `120000`).

Consulta [Referencia de configuración y reglas](docs/configuration.md) para la matriz completa de opciones y las 7 definiciones de reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`. Todas las comprobaciones se ejecutan en memoria local sin tráfico de red ni escritura de archivos.
- **Sin fechas inferidas ni políticas de fabricante**: `WC-002` y `WC-004` comparan estrictamente frente a `warrantyEndAt` y `warrantyMiles` del registro y nunca aprueban ni rechazan reclamaciones.
- **Límites de importe y formato de fecha**: `WC-005` solo comprueba `quantity × unitPrice` de piezas; las fechas solo aceptan `YYYY-MM-DD` y `YYYY-MM-DD HH:mm`.

## Compatibilidad

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (adaptado al modo predeterminado PTC `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Gestor de paquetes**: `pnpm@11.28.5`

## Extensiones y uso avanzado

- **Liquidaciones con mano de obra y franquicia**: Añade `"WC-005"` a `plugin.config.disabledRules`, o copia `rules/warranty-calc.yaml` y apunta `resultField` de `WC-005` a la columna de subtotal de piezas.
- **Verificación focalizada de importes y duplicados**: Pasa `only: ["WC-005", "WC-007"]` en flujos por lotes.

## Preguntas frecuentes

**¿Por qué el complemento no calcula `warrantyEndAt` a partir de la fecha de venta más los meses de garantía?**
Los fabricantes difieren entre meses calendario o de 30 días, fecha de factura o entrega y garantía legal frente a comercial; comparar con el `warrantyEndAt` explícito del registro evita disputas en días límite.

**¿Cómo se gestionan límites dobles como "3 años o 100.000 km"?**
`WC-002` (ventana de fechas) y `WC-004` (límite de kilometraje) se ejecutan de forma independiente, por lo que superar cualquiera de los dos genera su propio aviso.

## Ecosistema e interoperabilidad

`dsh-warranty-calc` forma parte de la familia de complementos PerryLink para DeepSeek Harness y se integra con complementos de calidad posventa como `dsh-repair-order-qc`. Consulta los 99 complementos en [Catálogo de la familia de complementos](docs/family.md).

## Desarrollo y licencia

Ejecuta la suite completa de verificación local (typecheck, pruebas, citas, sincronización de README, comprobación autocontenida y lockfile):

```bash
pnpm run check
```

Licenciado bajo [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
