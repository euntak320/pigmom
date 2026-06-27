# Plan: 초기 데이터 모델 (지역 + 학원)

> 상태: 완료 (2026-06-27)
> 관련: `docs/design-docs/core-beliefs.md` (지역 계층 구조, MVP 범위)

## 목적

MVP 4개 핵심 기능(지역 검색, 목록/상세, 정렬/필터, 비교)을 지원할 최소 스키마를 만든다.

## 모델

- `Region`: 시/도 → 시/군/구 → 동 계층 구조. self-referencing FK(`parent_id`)로 3단계 표현.
  - `id`, `name`, `level` (`sido`/`sigungu`/`dong`), `parent_id`
- `Academy`: 학원정보공시 공시 데이터를 그대로 담는 테이블. 공시되지 않은 필드(추천/합격률 등)는 추가하지 않는다 (core-beliefs.md guardrail).
  - `id`, `name`, `region_id`(FK→Region), `tuition_fee`(수강료), `capacity`(정원), `instructor_count`(강사 수) — 그 외 공시 항목은 추후 실제 공시 데이터 포맷 확인 후 보강
  - 지금 단계는 비교/필터에 필요한 최소 필드만 채우고, 실제 공시 데이터 수집 파이프라인을 만들 때 스키마를 확장한다 (별도 plan).

## 비고

- 이 모델은 "스캐폴딩 검증용 최소 스키마"이며, 실제 공시 데이터 포맷을 확인하기 전까지는 필드를 더 늘리지 않는다.
- 비교/정렬 로직(어떤 필드를 어떻게 보여줄지)은 이 plan 범위 밖 — API/프론트 단계에서 별도 plan.

## 변경 이력

- 최초 작성: 2026-06-27
