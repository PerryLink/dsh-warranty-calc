# dsh-warranty-calc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule
<!-- /automd:compat -->

## Présentation

`dsh-warranty-calc` est un plugin DeepSeek Harness hors ligne et en lecture seule dédié à l'audit des registres de réclamations sous garantie. Via l'outil `warranty_calc`, il contrôle les numéros de réclamation, les fenêtres d'expiration déclarées dans le registre, les plafonds kilométriques, l'arithmétique des montants de pièces, l'ordre chronologique vente/réclamation et l'unicité par pièce à partir d'un jeu de règles YAML versionné.

![Carte d'outil dsh-warranty-calc](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **Avis sur le périmètre et les limites métier** : Les politiques de garantie varient selon chaque constructeur sans seuil national unique ; toutes les règles intégrées sont donc plafonnées à `warn` ou `info`. Ce plugin **ne calcule jamais la date d'expiration de garantie** (durée des mois, point de départ facture vs livraison et distinction entre garantie légale et commerciale varient par constructeur ; `warrantyEndAt` doit figurer dans le registre). `WC-004` n'intègre aucun plafond kilométrique fixe ; durée et kilométrage sont vérifiés séparément (au premier terme échu). `WC-005` couvre uniquement le montant des pièces (`quantity × unitPrice`) ; pour les règlements incluant main-d'œuvre et franchise, redirigez `resultField` ou désactivez `WC-005`. Seuls les formats `YYYY-MM-DD` et `YYYY-MM-DD HH:mm` sont reconnus.

## Démarrage rapide

1. Installez le plugin :

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### À essayer juste après l'installation

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Exemple inclus : `samples/quickstart/input/WC-001-unsafe.json`)*

2. Exécutez le script minimal d'exemple depuis la racine du dépôt :

```bash
node samples/quickstart/run.mjs
```

3. Avec `samples/quickstart/input/WC-001-unsafe.json`, la sortie attendue est :

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Sortie de démarrage rapide](docs/assets/quickstart.png)

## Fonctionnalités clés

- **Identifiant de réclamation et unicité par pièce (`WC-001`, `WC-007`)** : Vérifie que chaque ligne comporte un numéro de réclamation ou un nom de pièce (référence à l'arrêté SAMR n° 43) et empêche les doublons par pièce.
- **Fenêtres de date et de kilométrage (`WC-002`, `WC-003`, `WC-004`, `WC-006`)** : Vérifie que la date de vente précède celle de réclamation, que le kilométrage est numérique et que la réclamation respecte `warrantyEndAt` et `warrantyMiles` indiqués dans le registre.
- **Arithmétique des montants de pièces (`WC-005`)** : Recalcule `quantity × unitPrice` avec une tolérance de `0.01` (référence à l'article 19 de l'arrêté SAMR n° 43).

## Fonctionnement

![Flux de travail dsh-warranty-calc](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. Accepte un registre JSON via un chemin `file` ou un contenu `material`, ainsi que le fichier YAML de règles par défaut ou personnalisé.
2. Évalue les 7 règles ligne par ligne en consignant positions, champs, écarts et références ; les champs optionnels absents comme `warrantyEndAt` sont explicitement reportés dans `skipped`.
3. Retourne des compteurs structurés (`issueCount`, `summary`, `skippedCount`) et les constats détaillés.

## Commandes, outils et interface

Ce plugin enregistre un outil en lecture seule dans DeepSeek Harness, sans sous-commande CLI ni interface web :

| Outil | Rôle | Paramètres clés |
| :--- | :--- | :--- |
| `warranty_calc` | Audite les registres de garantie sur les fenêtres, le kilométrage et l'arithmétique des pièces | `file` ou `material` (un requis) ; `rulesFile`, `only` en option |

## Configuration

Personnalisez les chemins de règles, filtres, notes d'exclusion et délais d'expiration dans `plugin.config` avec `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` et `timeoutMs` (par défaut `120000`).

Consultez [Référence de configuration et règles](docs/configuration.md) pour la matrice complète et les 7 définitions de règles.

## Limites de sécurité, permissions et restrictions connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []`. Tous les contrôles s'exécutent en mémoire locale sans accès réseau ni modification de fichier.
- **Aucune date déduite ni politique constructeur** : `WC-002` et `WC-004` comparent strictement avec `warrantyEndAt` et `warrantyMiles` du registre et ne valent ni accord ni refus de prise en charge.
- **Limites de montant et de format de date** : `WC-005` vérifie uniquement `quantity × unitPrice` des pièces ; les dates n'acceptent que `YYYY-MM-DD` et `YYYY-MM-DD HH:mm`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0` (adapté au mode par défaut PTC `0.4.1-alpha.1`)
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Gestionnaire de paquets** : `pnpm@11.28.5`

## Extensions et usage avancé

- **Règlements avec main-d'œuvre et franchise** : Ajoutez `"WC-005"` à `plugin.config.disabledRules`, ou copiez `rules/warranty-calc.yaml` pour pointer `resultField` de `WC-005` sur le sous-total pièces.
- **Contrôle ciblé des montants et doublons** : Passez `only: ["WC-005", "WC-007"]` lors des traitements par lots.

## FAQ

**Pourquoi le plugin ne calcule-t-il pas `warrantyEndAt` à partir de la date de vente plus les mois de garantie ?**
Les constructeurs diffèrent sur les mois civils vs 30 jours, la date de facture vs livraison et les garanties légales vs commerciales ; s'appuyer sur le champ `warrantyEndAt` explicite évite les litiges aux dates limites.

**Comment sont gérées les doubles limites telles que « 3 ans ou 100 000 km » ?**
`WC-002` (fenêtre de date) et `WC-004` (plafond kilométrique) fonctionnent indépendamment et signalent séparément tout dépassement, conformément au principe du premier terme échu.

## Écosystème et interopérabilité

`dsh-warranty-calc` appartient à la famille de plugins PerryLink pour DeepSeek Harness et s'associe aux plugins qualité après-vente tels que `dsh-repair-order-qc`. Consultez les 99 plugins dans [Catalogue de la famille de plugins](docs/family.md).

## Développement et licence

Exécutez la suite complète de vérification locale (typecheck, tests, citations, synchronisation README, vérification autonome et lockfile) :

```bash
pnpm run check
```

Distribué sous licence [Apache-2.0](LICENSE).

<!-- automd:footer -->
<!-- /automd:footer -->
