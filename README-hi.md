# dsh-warranty-calc

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[中文](README.md) | [English](README-en.md) | [Español](README-es.md) | [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · ऑफ़लाइन स्थानीय केवल-पठन प्लगइन
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> npm कुल डाउनलोड: **5,418** (2026-10-07 से 2026-12-21, [आधिकारिक API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-warranty-calc); npm आधिकारिक गणना, CI/मिरर/बॉट सहित)
<!-- /automd:npm-downloads -->

## अवलोकन

`dsh-warranty-calc` वारंटी दावा रजिस्टरों की जांच के लिए ऑफ़लाइन, केवल-पठन DeepSeek Harness प्लगइन है। `warranty_calc` टूल के माध्यम से यह दावा ID, रजिस्टर में दर्ज वारंटी समाप्ति अवधि, माइलेज सीमा, पुर्ज़ों की राशि गणना, बिक्री बनाम दावा तिथि क्रम और प्रति-पुर्ज़ा दावा विशिष्टता सत्यापित करता है।

![dsh-warranty-calc tool card](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **वारंटी दायरा और व्यावसायिक सीमा सूचना**: वारंटी नीतियां प्रत्येक निर्माता द्वारा तय की जाती हैं, इसलिए सभी नियम `warn`/`info` तक सीमित हैं। यह प्लगइन **वारंटी समाप्ति तिथि की गणना नहीं करता** (रजिस्टर में `warrantyEndAt` प्रदान करना आवश्यक है)। `WC-004` में कोई अंतर्निहित माइलेज सीमा नहीं है, और समय/माइलेज स्वतंत्र रूप से जांचे जाते हैं। `WC-005` केवल पुर्ज़ों की राशि (`quantity × unitPrice`) जांचता है।

## त्वरित शुरुआत

1. प्लगइन इंस्टॉल करें:

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

2. रिपॉजिटरी रूट से अंतर्निहित नमूना चलाएं:

```bash
node samples/quickstart/run.mjs
```

3. `samples/quickstart/input/WC-001-unsafe.json` पर अपेक्षित आउटपुट है:

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![Quickstart output](docs/assets/quickstart.png)

## मुख्य क्षमताएं

- **दावा ID और प्रति-पुर्ज़ा विशिष्टता (`WC-001`, `WC-007`)**: प्रत्येक पंक्ति में दावा संख्या या पुर्ज़े का नाम (SAMR Order No. 43 के संदर्भ में) और अद्वितीय दावा संख्या जांचता है।
- **वारंटी तिथि और माइलेज सीमाएं (`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: बिक्री तिथि का दावा तिथि से पहले होना, संख्यात्मक माइलेज और `warrantyEndAt`/`warrantyMiles` सीमा जांचता है।
- **पुर्ज़ा राशि अंकगणित (`WC-005`)**: `0.01` सहिष्णुता के भीतर `quantity × unitPrice` की पुनर्गणना करता है (SAMR Order No. 43 अनुच्छेद 19)।

## यह कैसे काम करता है

![dsh-warranty-calc workflow](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. `file` पथ या इनलाइन `material` JSON के साथ YAML नियम फ़ाइल स्वीकार करता है।
2. सभी 7 नियमों का मूल्यांकन कर स्थान, फ़ील्ड, संख्यात्मक अंतर और नियम संदर्भ दर्ज करता है; अनुपस्थित वैकल्पिक फ़ील्ड (`warrantyEndAt`) `skipped` में दिखते हैं।
3. संरचित गणना (`issueCount`, `summary`, `skippedCount`) और विस्तृत निष्कर्ष लौटाता है।

## कमांड, टूल और UI

यह प्लगइन DeepSeek Harness में एक केवल-पठन टूल पंजीकृत करता है और कोई CLI उपकमांड या वेब UI नहीं देता:

| टूल | उद्देश्य | मुख्य पैरामीटर |
| :--- | :--- | :--- |
| `warranty_calc` | अवधि, माइलेज और पुर्ज़ा राशि संगति हेतु वारंटी दावा रजिस्टरों का ऑडिट करता है | `file` या `material` (एक अनिवार्य); वैकल्पिक `rulesFile`, `only` |

## कॉन्फ़िगरेशन

`plugin.config` में `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes` और `timeoutMs` (डिफ़ॉल्ट `120000`) द्वारा नियम पथ, फ़िल्टर, स्किप नोट्स और टाइमआउट अनुकूलित करें।

पूर्ण विकल्प मैट्रिक्स और सभी 7 नियमों के लिए [Configuration & Rules Reference](docs/configuration.md) देखें।

## सुरक्षा सीमाएं, अनुमतियां और ज्ञात सीमाएं

- **ऑफ़लाइन और केवल-पठन**: `network: false`, `writes: []`, `external: []`। सभी जांच स्थानीय रूप से मेमोरी में चलती हैं।
- **कोई अनुमानित समाप्ति तिथि नहीं**: `WC-002` और `WC-004` केवल रजिस्टर में दिए गए `warrantyEndAt` और `warrantyMiles` की जांच करते हैं।
- **राशि और तिथि पार्सिंग सीमाएं**: `WC-005` केवल `quantity × unitPrice` जांचता है; तिथियां केवल `YYYY-MM-DD` और `YYYY-MM-DD HH:mm` स्वीकार करती हैं।

## संगतता

- **DeepSeek Harness**: `>=0.4.0-alpha.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25`
- **पैकेज मैनेजर**: `pnpm@11.7.0`

## एक्सटेंशन और उन्नत उपयोग

- **श्रम और कटौती निपटान**: `plugin.config.disabledRules` में `"WC-005"` जोड़ें या `rules/warranty-calc.yaml` कॉपी कर `resultField` को अपने पुर्ज़ा-उपयोग कॉलम पर सेट करें।
- **लक्षित जांच**: बैच वर्कफ़्लो में `only: ["WC-005", "WC-007"]` पास करें।

## अक्सर पूछे जाने वाले प्रश्न

**प्लगइन बिक्री तिथि से `warrantyEndAt` की गणना क्यों नहीं करता?**  
कैलेंडर माह बनाम 30-दिन माह और चालान बनाम डिलीवरी प्रारंभ तिथि निर्माताओं में भिन्न होती हैं। स्पष्ट `warrantyEndAt` की तुलना सीमा-तिथि विवाद रोकती है।

**"3 वर्ष या 100,000 किमी" जैसी दोहरी सीमाएं कैसे जांची जाती हैं?**  
`WC-002` और `WC-004` स्वतंत्र रूप से चलकर पहले पूरी होने वाली सीमा पर सूचना देते हैं।

## पारिस्थितिकी तंत्र और अंतर-संचालन

`dsh-warranty-calc` PerryLink परिवार का हिस्सा है और `dsh-repair-order-qc` जैसे गुणवत्ता प्लगइनों के साथ काम करता है। [Plugin Family Catalog](docs/family.md) में 99 प्लगइनों की सूची देखें।

## विकास और लाइसेंस

संपूर्ण स्थानीय सत्यापन सुइट चलाएं:

```bash
pnpm run check
```

[Apache-2.0](LICENSE) के तहत लाइसेंस प्राप्त।

<!-- automd:footer -->
