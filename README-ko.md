# dsh-warranty-calc

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원) · Node `^24.22.3 || >=26.13.1` · 오프라인 로컬 읽기 전용 플러그인
<!-- /automd:compat -->

## 개요

`dsh-warranty-calc`는 보증 클레임 대장을 점검하는 오프라인 읽기 전용 DeepSeek Harness 플러그인입니다. `warranty_calc` 도구를 통해 버전 관리된 YAML 규칙 세트에 따라 클레임 번호, 대장에 기재된 보증 만료 기간, 주행거리 상한, 부품 금액 산식, 판매일과 클레임일 선후 관계, 동일 부품 내 클레임 번호 중복 여부를 확인하고 행·필드 단위의 구조화된 차이 목록을 출력합니다.

![dsh-warranty-calc 도구 카드](docs/assets/dsh-warranty-calc-tool-card-2026-12-13.png)

> **보증 기준 및 업무 경계 안내**: 보증 정책은 제조사별로 다르며 단일 전국 통일 기준이 없으므로 기본 규칙의 심각도는 모두 `warn` 또는 `info`로 제한됩니다. 이 플러그인은 **보증 만료일을 자동 계산하지 않습니다**(월 일수, 세금계산서 발행일/인도일 기산점, 법정 보증과 무상수리 기간 구분이 제조사마다 다르므로 대장에 `warrantyEndAt`을 직접 기재해야 합니다). `WC-004`에는 내장 주행거리 상한이 없으며 기간과 주행거리는 독립적으로 확인됩니다(선도래 기준). `WC-005`는 부품 금액(`수량 × 단가`)만 검증하므로 공임·면책금이 포함된 정산서에서는 `resultField`를 변경하거나 규칙을 비활성화하세요. 날짜는 `YYYY-MM-DD`와 `YYYY-MM-DD HH:mm`만 인식합니다.

## 빠른 시작

1. 플러그인을 설치합니다.

```bash
dsh plugin --profile <name> add dsh-warranty-calc
```

### 설치 후 첫 질문 예시

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(내장 샘플: `samples/quickstart/input/WC-001-unsafe.json`)*

2. 저장소 루트에서 내장 최소 샘플 스크립트를 실행합니다.

```bash
node samples/quickstart/run.mjs
```

3. `samples/quickstart/input/WC-001-unsafe.json` 기준 예상 출력은 다음과 같습니다.

```text
warranty_calc: 1 issue(s) — error 0, warn 1, info 0 (skipped: 1)
```

![빠른 시작 출력 예시](docs/assets/quickstart.png)

## 핵심 기능

- **클레임 번호 및 부품별 중복 점검(`WC-001`, `WC-007`)**: 각 행에 클레임 번호 또는 부품명이 기재되어 있는지(시장감독관리총국령 제43호 참조)와 동일 부품 내 클레임 번호가 중복되지 않는지 검증합니다.
- **보증 기간·주행거리 창 검증(`WC-002`, `WC-003`, `WC-004`, `WC-006`)**: 판매일이 클레임일보다 늦지 않은지, 주행거리가 숫자로 파싱되는지, 대장에 기재된 `warrantyEndAt`과 `warrantyMiles` 상한을 초과하지 않는지 독립 검증합니다.
- **부품 금액 산술 검산(`WC-005`)**: 제43호령 제19조 원칙에 따라 `수량 × 단가`를 허용오차 `0.01` 내에서 재계산합니다.

## 동작 방식

![dsh-warranty-calc 워크플로](docs/assets/dsh-warranty-calc-flow-v5-light.svg)

1. `file` 경로 또는 인라인 `material`로 JSON 클레임 대장을 받고 기본 또는 사용자 지정 YAML 규칙 파일을 로드합니다.
2. 7개 규칙을 행 단위로 실행해 행 번호, 필드명, 수치 차이, 참조 근거를 기록하며 `warrantyEndAt` 등 선택 필드가 비어 있으면 명시적으로 `skipped`에 기록합니다.
3. `issueCount`, `summary`(`error`/`warn`/`info`), `skippedCount`를 집계해 반환합니다.

## 명령어, 도구 및 UI

이 플러그인은 DeepSeek Harness에 읽기 전용 도구 1개를 등록하며 별도의 CLI 하위 명령이나 웹 UI를 제공하지 않습니다.

| 도구 | 용도 | 주요 매개변수 |
| :--- | :--- | :--- |
| `warranty_calc` | 규칙 세트에 따라 보증 클레임 대장의 기간·주행거리·부품 금액 정합성 점검 | `file` 또는 `material`(택1 필수); 선택 `rulesFile`, `only` |

## 설정

`plugin.config`에서 `rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`(기본값 `120000`)를 지정해 규칙 경로, 필터, 건너뛰기 메모, 시간 초과를 조정할 수 있습니다.

전체 옵션과 7개 규칙 정의는 [설정 및 규칙 참조](docs/configuration.md)를 확인하세요.

## 보안 경계, 권한 및 알려진 제한 사항

- **오프라인 읽기 전용**: `network: false`, `writes: []`, `external: []`. 모든 계산은 로컬 메모리에서 수행되며 외부 전송이나 원본 대장 수정이 없습니다.
- **만료일 추산 및 제조사 정책 미내장**: `WC-002`와 `WC-004`는 대장에 기재된 `warrantyEndAt`·`warrantyMiles`만 기준으로 비교하며 클레임 승인 또는 거절 결정을 내리지 않습니다.
- **금액·날짜 형식 경계**: `WC-005`는 부품 `수량 × 단가`만 검사하며 날짜는 `YYYY-MM-DD`와 `YYYY-MM-DD HH:mm`만 지원합니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (`0.4.1-alpha.1` PTC 기본 모드 지원)
- **Node.js**: `^24.22.3 || >=26.13.1`
- **패키지 관리자**: `pnpm@11.28.5`

## 확장 및 고급 사용법

- **공임·면책금 포함 정산서 대응**: `plugin.config.disabledRules`에 `"WC-005"`를 추가하거나 `rules/warranty-calc.yaml`을 복사해 `WC-005`의 `resultField`를 부품 소계 열로 지정하세요.
- **금액 및 중복 집중 점검**: 배치 호출 시 `only: ["WC-005", "WC-007"]`을 전달하세요.

## FAQ

**판매일과 보증 개월 수로 `warrantyEndAt`을 자동 계산하지 않는 이유는 무엇인가요?**
브랜드마다 역월/30일 기준, 세금계산서 발행일/출고일 기산, 법정 보증과 무상수리 기간 구분이 달라 경계일 분쟁이 발생할 수 있으므로 대장에 명시된 `warrantyEndAt`을 직접 대조합니다.

**"3년 또는 10만 km" 같은 이중 상한은 어떻게 처리되나요?**
`WC-002`(날짜 창)와 `WC-004`(주행거리 상한)가 독립 규칙으로 각각 점검되어 어느 한쪽이라도 초과하면 개별 경고를 표시합니다.

## 생태계 및 상호운용성

`dsh-warranty-calc`는 PerryLink가 유지관리하는 DeepSeek Harness 플러그인 패밀리에 속하며 `dsh-repair-order-qc` 등 애프터서비스 품질 플러그인과 함께 사용할 수 있습니다. 전체 99개 플러그인 목록은 [플러그인 패밀리 카탈로그](docs/family.md)를 참고하세요.

## 개발 및 라이선스

전체 로컬 검증 스위트(타입 검사, 테스트, 인용 검사, README 동기화 검사, 자체 완결성 검사, lockfile 검사)를 실행합니다.

```bash
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.

<!-- automd:footer -->
<!-- /automd:footer -->
