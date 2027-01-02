# dsh-warranty-calc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)
<!-- /automd:compat -->

## Überblick

`dsh-warranty-calc` ist ein lokales, schreibgeschütztes Offline-Plugin für DeepSeek Harness zur Prüfung von Garantieanspruchsregistern. Über das Werkzeug `warranty_calc` überprüft es Anspruchsnummern, im Register angegebene Garantie-Ablauffristen, Kilometerbegrenzungen, Teilebetrags-Arithmetik, die Datumsfolge von Verkauf und Anspruch sowie die Eindeutigkeit pro Bauteil anhand eines versionierten YAML-Regelwerks.

![dsh-warranty-calc Werkzeugkarte](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **Hinweis zu Garantieumfang und Geschäftsgrenzen**: Garantiebedingungen werden je Hersteller individuell festgelegt ohne einheitlichen nationalen Schwellenwert; daher sind alle mitgelieferten Regeln auf `warn` oder `info` begrenzt. Dieses Plugin **berechnet niemals das Garantie-Enddatum** (Monatslängen, Rechnungs- vs. Übergabedatum sowie gesetzliche vs. Herstellergarantie unterscheiden sich; `warrantyEndAt` muss im Register angegeben sein). `WC-004` enthält keine feste Kilometergrenze; Zeit und Laufleistung werden unabhängig geprüft (was zuerst eintritt). `WC-005` deckt nur Teilebeträge (`quantity × unitPrice`) ab; bei Abrechnungen mit Arbeitszeit und Selbstbehalt `resultField` umleiten oder `WC-005` deaktivieren. Daten werden nur als `YYYY-MM-DD` und `YYYY-MM-DD HH:mm` erkannt.

## Schnellstart

1. Plugin installieren:

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### Nach der Installation zuerst testen

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Mitgeliefertes Beispiel: `samples/quickstart/input/WC-001-unsafe.json`)*

2. Das minimale Beispielskript im Repository-Stammverzeichnis ausführen:

```bash
node samples/quickstart/run.mjs
```

3. Für `samples/quickstart/input/WC-001-unsafe.json` lautet die erwartete Ausgabe:

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Schnellstart-Ausgabe](docs/assets/quickstart.png)

## Kernfunktionen

- **Anspruchsnummer & Eindeutigkeit pro Teil (`WC-001`, `WC-007`)**: Prüft, ob jede Zeile eine Anspruchsnummer oder Teilebezeichnung enthält (Bezug auf SAMR-Verordnung Nr. 43) und verhindert doppelte Anspruchsnummern je Teil.
- **Garantiezeit- & Kilometerfenster (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: Prüft, ob das Verkaufsdatum vor dem Anspruchsdatum liegt, der Kilometerstand numerisch parsbar ist und die im Register angegebenen Grenzen `warrantyEndAt` und `warrantyMiles` eingehalten werden.
- **Teilebetrags-Arithmetik (`WC-005`)**: Berechnet `quantity × unitPrice` mit Toleranz `0.01` neu (Bezug auf Artikel 19 der SAMR-Verordnung Nr. 43).

## Funktionsweise

![dsh-warranty-calc Ablauf](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. Nimmt ein JSON-Anspruchsregister per `file`-Pfad oder inline als `material` entgegen und lädt die Standard- oder eigene YAML-Regeldatei.
2. Wertet alle 7 Regeln zeilenweise aus und erfasst Zeilenpositionen, Felder, Abweichungen und Regelverweise; fehlende optionale Felder wie `warrantyEndAt` werden explizit unter `skipped` vermerkt.
3. Gibt strukturierte Zähler (`issueCount`, `summary`, `skippedCount`) und einzelne Befunde zurück.

## Befehle, Werkzeuge & Oberfläche

Dieses Plugin registriert ein schreibgeschütztes Werkzeug in DeepSeek Harness und bietet keine CLI-Unterbefehle oder Weboberfläche:

| Werkzeug | Zweck | Wichtige Parameter |
| :--- | :--- | :--- |
| `warranty_calc` | Prüft Garantieanspruchsregister auf Fristen, Kilometerstand und Teilebetrags-Arithmetik | `file` oder `material` (eines erforderlich); optional `rulesFile`, `only` |

## Konfiguration

Passen Sie Regelpfade, Regelfilter, Übersprung-Hinweise und Zeitlimits über `plugin.config` mit `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` und `timeoutMs` (Standard `120000`) an.

Die vollständige Optionsmatrix und alle 7 Regeldefinitionen finden Sie in der [Konfigurations- und Regelreferenz](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & schreibgeschützt**: `network: false`, `writes: []`, `external: []`. Alle Prüfungen laufen lokal im Speicher ohne Netzwerkzugriff oder Dateiänderungen.
- **Keine abgeleiteten Fristen oder Herstellerregeln**: `WC-002` und `WC-004` vergleichen ausschließlich gegen `warrantyEndAt` und `warrantyMiles` aus dem Register und treffen keine Bewilligungs- oder Ablehnungsentscheidungen.
- **Betrags- & Datumsformatgrenzen**: `WC-005` prüft nur Teile `quantity × unitPrice`; Daten akzeptieren ausschließlich `YYYY-MM-DD` und `YYYY-MM-DD HH:mm`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (angepasst an den PTC-Standardmodus `0.4.1-alpha.1`)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Paketmanager**: `pnpm@11.28.5`

## Erweiterungen & fortgeschrittene Nutzung

- **Abrechnungen mit Arbeitszeit & Selbstbehalt**: Fügen Sie `"WC-005"` zu `plugin.config.disabledRules` hinzu oder kopieren Sie `rules/warranty-calc.yaml` und setzen `resultField` von `WC-005` auf die Teile-Zwischensumme.
- **Gezielte Betrags- & Duplikatprüfung**: Übergeben Sie `only: ["WC-005", "WC-007"]` in Batch-Läufen.

## FAQ

**Warum berechnet das Plugin `warrantyEndAt` nicht automatisch aus Verkaufsdatum plus Garantiemonaten?**
Hersteller unterscheiden zwischen Kalendermonaten und 30-Tage-Monaten, Rechnungs- vs. Übergabedatum sowie gesetzlicher und freiwilliger Garantie; der Abgleich gegen das explizite `warrantyEndAt` vermeidet Grenztag-Streitigkeiten.

**Wie werden Doppellimits wie „3 Jahre oder 100.000 km“ behandelt?**
`WC-002` (Datumsfenster) und `WC-004` (Kilometergrenze) laufen als unabhängige Regeln und melden jede Überschreitung separat nach dem Prinzip „was zuerst eintritt“.

## Ökosystem & Interoperabilität

`dsh-warranty-calc` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness und lässt sich mit After-Sales-Qualitätsplugins wie `dsh-repair-order-qc` kombinieren. Alle 99 Plugins finden Sie im [Plugin-Familienkatalog](docs/family.md).

## Entwicklung & Lizenz

Vollständige lokale Prüfreihe ausführen (Typecheck, Tests, Zitatprüfung, README-Synchronisation, Self-Contained-Prüfung und Lockfile-Prüfung):

```bash
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
