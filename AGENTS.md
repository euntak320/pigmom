# AGENTS.md

> 이 문서는 AI 에이전트(Claude 등)가 이 코드베이스에서 작업할 때 따라야 할 규칙을 정의합니다.
> **이 문서는 초안입니다.** 아래 TODO 항목들이 결정되면 채워 넣어야 합니다.

## 0. 프로젝트 개요

- 프로젝트: 돼지엄마 — 동 단위 동네 학부모 커뮤니티 서비스 (게시글/댓글/그룹). 기존 학원정보공시 기반 학원 비교/탐색 기능은 보조 기능으로 유지.
- 제품 컨셉 상세: [`docs/design-docs/core-beliefs.md`](docs/design-docs/core-beliefs.md) 참고
- 이 문서를 읽기 전에 위 core-beliefs.md를 먼저 읽을 것
- 피벗 배경 및 구현 계획: [`docs/exec-plans/active/community-pivot.md`](docs/exec-plans/active/community-pivot.md) 참고

## 1. 작업 시작 전 체크리스트

에이전트는 새로운 작업을 시작하기 전 다음을 확인해야 합니다.

1. `docs/design-docs/core-beliefs.md` — 제품 전제 확인
2. `docs/exec-plans/active/` — 현재 진행 중인 작업이 있는지 확인 (중복 작업 방지)
3. `docs/exec-plans/tech-debt-tracker.md` — 알려진 기술 부채 확인

## 2. 에이전트 자율성 수준

**확정: (B)** 간단한 작업은 plan 없이 바로 진행, 구조적으로 영향이 큰 변경(DB 스키마, 외부 데이터 연동 방식, 인증/결제 등)은 `docs/exec-plans/active/`에 plan 문서를 먼저 작성하고 사람 승인 후 진행합니다.

- "간단한 작업"과 "큰 작업"의 경계가 애매하면 plan 쪽으로 기운다 (plan 문서를 쓰는 비용은 작고, 잘못된 구조적 변경을 되돌리는 비용은 크다).
- plan 문서 템플릿은 별도 결정 예정 (`docs/exec-plans/`).
- **기본적인 패키지/런타임 설치(Python, Node 패키지, Docker, DB 엔진 등 개발에 필요한 표준 도구)는 사람에게 묻지 않고 바로 진행한다.** (예: winget/npm/pip install 등) 단, 시크릿/자격증명이 필요하거나 시스템 전역 설정을 바꾸는 설치는 7장 guardrails를 따른다.

## 3. 기술 스택

**확정:**

| 영역 | 선택 |
|---|---|
| 프론트엔드 | TypeScript / Next.js |
| 백엔드 | Python / FastAPI |
| DB | PostgreSQL |

- 지역 계층 구조(시/도 → 시/군/구 → 동)는 PostgreSQL에서 FK/인덱스 기반으로 모델링. 필요 시 PostGIS 확장 도입은 별도 plan 문서로 사람 승인 후 진행.
- 세부 아키텍처(폴더 구조, API 설계, 배포 등)는 별도 ARCHITECTURE.md 문서에서 확정.

## 4. 코드 스타일 / 컨벤션

**확정:**

| 영역 | 도구 |
|---|---|
| 프론트엔드 (Next.js/TS) | ESLint + Prettier (기본 설정) |
| 백엔드 (FastAPI/Python) | ruff + black (기본 설정) |

- 둘 다 커뮤니티 기본값을 그대로 사용하고, 별도 커스텀 규칙은 필요성이 생길 때 합의 후 추가합니다 (지금은 추가 그뉴얼 없음).
- 커밋 전 린트/포맷이 통과해야 합니다.

## 4.5 프론트엔드 퍼블리싱 규칙

**확정 (2026-07-02):** 프론트엔드 UI 구현 시 아래 규칙을 따른다.

- **캐러셀/슬라이드**: 캐러셀·슬라이드 UI가 필요하면 직접 구현하지 말고 **Swiper**(`swiper` 패키지, React 컴포넌트)를 사용한다.
- **차트/그래프**: 데이터 시각화(비교 차트 등)는 **Chart.js**(`chart.js` + `react-chartjs-2`)를 사용한다.
- **반응형 레이아웃**:
  - 브레이크포인트는 전역 공통으로 사용한다: 모바일 `< 768px`, 태블릿 `768px ~ 1023px`, 데스크톱 `>= 1024px`.
  - 반응형으로 크기가 변할 때 **간단한 트랜지션**을 적용한다 (`font-size`, `padding`, `margin`, `gap` 등에 0.2s ease 수준 — 과한 애니메이션 금지).
  - 글자 크기·여백 등 기본 설정값은 `globals.css`의 CSS 변수(디자인 토큰)로 정의하고, 컴포넌트에서는 하드코딩 대신 토큰(`var(--fs-*)`, `var(--sp-*)`)을 사용한다. 브레이크포인트별 값 변경도 토큰 레벨에서 처리한다.

## 5. 테스트 정책

**확정:** 프론트엔드·백엔드 동일한 기준 적용 — 새로운 비즈니스 로직/API 엔드포인트는 테스트를 동반해야 합니다.

- 백엔드: FastAPI 엔드포인트, 데이터 파싱/비교 로직은 pytest로 테스트 작성 (필수).
- 프론트엔드: 핵심 사용자 흐름에 대한 컴포넌트/통합 테스트 작성 (필수). 단순 표시용 컴포넌트는 생략 가능.
- 커버리지 % 같은 정량 기준은 아직 정하지 않음 — 필요해지면 별도 논의.
- 버그 수정 시 회귀 테스트를 같이 추가합니다.

## 6. 커밋 / PR 규칙

**확정:**

- 커밋 메시지는 [Conventional Commits](https://www.conventionalcommits.org/) 형식 (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`, `test:` 등) 사용.
- 하나의 커밋/PR은 논리적으로 한 가지 변경만 담습니다 (기능 추가와 무관한 리팩토링을 같은 커밋에 섞지 않음).
- PR은 작업 단위로 작게 나눠서 올립니다. 큰 작업이라 plan 문서가 있는 경우, PR 본문에 해당 plan 문서 링크를 남깁니다.
- 머지 전 린트(4장)·테스트(5장) 통과 필수.

## 7. 금지사항 (Guardrails)

확정된 항목:

- **(2026-07-02 범위 한정)** "학원정보공시 데이터 외 출처 임의 추가 금지" 규칙은 **`Academy`/`Region`(공식 학원 디렉터리) 테이블에만 적용**된다. `User`/`Post`/`Comment`/`Group` 등 UGC(사용자 생성 콘텐츠) 데이터 영역은 `docs/exec-plans/active/community-pivot.md`로 승인된 별도 영역이며 이 규칙의 적용 대상이 아니다. 다만 그 외 임의의 제3자 출처(비공식 크롤링 등)를 추가하는 것은 여전히 금지 — 데이터 소스 확장은 `docs/design-docs/core-beliefs.md` 업데이트 + 사람 승인을 거친다.
- **(2026-07-02 범위 한정)** "비교/정렬 시 주관적 판단 노출 금지" 규칙은 **학원 검색·비교(보조 기능)의 랭킹/정렬/필터 로직에만 적용**된다. 공시된 정량적 수치(수강료, 정원, 강사 수, 수강과정 등)만 정렬·필터 기준으로 쓰고 "추천"·"합격률"·"만족도" 등을 점수화하여 정렬·필터·배지·추천 마크로 쓰지 않는다. **예외(2026-07-02, 사람 확인 완료)**: 학원 상세페이지에서는 사용자가 남긴 평점(별점 1~5, 0.5점 단위)·리뷰를 **표시 전용**으로 노출할 수 있다 — 목록 정렬·필터 기준으로는 여전히 사용 금지. 리뷰 작성은 로그인 없이 닉네임 입력만으로 가능(익명, 돼지엄마 커뮤니티 계정과 무관). **게시글/댓글(핵심 기능)에는 이 규칙이 처음부터 적용되지 않는다** — 부모들의 의견/추천은 UGC의 본질이므로 자유롭게 표현 가능 (core-beliefs.md 3장 참고).
- **(신규, 2026-07-02)** OAuth 클라이언트 시크릿·JWT 서명 키는 `backend/.env`에만 두고 커밋하지 않는다 (기존 `.env` gitignore 규칙과 동일 원칙). 세션 쿠키는 httpOnly + SameSite 필수, 프로덕션에서는 Secure 플래그 필수.
- **(신규, 2026-07-02)** 컨텐츠 모더레이션/신고 기능은 MVP 범위 밖 — 별도 논의 전까지 임의로 구현하지 않는다 (`docs/exec-plans/tech-debt-tracker.md` 참고).
- 프로덕션 DB 직접 수정 금지 (마이그레이션을 통해서만 변경)
- 시크릿/API 키를 코드나 커밋에 포함하지 않는다.
- `.env` 등 시크릿 파일은 `.gitignore`에서 항상 제외 상태를 유지한다 (FastAPI/Next.js 둘 다 환경변수로 DB 접속정보·API 키 관리).
- PostgreSQL 스키마 변경은 마이그레이션 도구(예: Alembic)를 통해서만 한다. 수동 ALTER/직접 DDL 실행 금지.
- `npm audit`/`pip` 의존성 추가 시 알려지지 않은 패키지를 임의로 추가하지 않는다 (특히 공시 데이터 크롤링/파싱 관련 패키지는 신뢰도 확인 후 사람 승인).
- **git push 금지.** 커밋·머지(로컬)는 진행해도 되지만, 원격으로 push하는 행위는 항상 금지한다. push는 사람이 직접 한다.
- **작업 진행 여부를 묻는 질문 금지.** "계속 이어서 작업할까요?", "여기서 끊을까요?" 같은 진행 여부 확인 질문은 하지 않는다. 작업 범위가 명확하면 끝까지 진행한다. (단, 9장에 명시된 — 구조적으로 영향이 큰 결정이 필요한 — 경우는 예외이며 이때는 "진행할지"가 아니라 "어떤 선택을 할지"를 묻는다.)

## 8. 자주 쓰는 명령어

**프론트엔드 (`frontend/`)**

```bash
npm install        # 의존성 설치
npm run dev         # 개발 서버
npm run build       # 빌드
npm run lint        # ESLint
```

**백엔드 (`backend/`)**

```bash
python -m venv .venv                          # 가상환경 생성 (최초 1회)
./.venv/Scripts/python.exe -m pip install -r requirements.txt   # 의존성 설치
./.venv/Scripts/python.exe -m uvicorn app.main:app --reload     # 개발 서버
./.venv/Scripts/python.exe -m pytest -q                          # 테스트
./.venv/Scripts/python.exe -m ruff check .                       # lint
./.venv/Scripts/python.exe -m black .                             # format
./.venv/Scripts/python.exe -m alembic revision --autogenerate -m "..."  # 마이그레이션 생성
./.venv/Scripts/python.exe -m alembic upgrade head                      # 마이그레이션 적용
./.venv/Scripts/python.exe -m scripts.load_academies --codes B10        # 서울 학원 데이터 적재
./.venv/Scripts/python.exe -m scripts.load_academies                    # 전국 적재
```

**로컬 DB**: PostgreSQL 16을 시스템에 직접 설치(서비스명 `postgresql-x64-16`)해서 사용합니다 (Docker는 이 머신에서 가상화 미지원으로 사용 불가). 접속 정보는 `backend/.env`(`.env.example` 참고).

## 9. 사람에게 확인이 필요한 시점

다음 경우 작업을 멈추고 사람에게 확인을 받습니다.

- core-beliefs.md에 TODO로 표시된 항목과 관련된 결정이 필요할 때
- 데이터 모델(DB 스키마) 변경
- 외부 데이터 연동 방식 변경
- 비교/랭킹 로직 등 사용자에게 직접 노출되는 판단 기준 구현

## 변경 이력

- 최초 작성: 제품 컨셉 합의 단계 / 기술 스택·자율성 수준 미결정 상태의 초안
- 2026-06-27: repository 구조(`docs/design-docs/`, `docs/exec-plans/`) 실체화. 자율성 수준(B), 기술스택(Next.js+FastAPI+PostgreSQL), 코드 스타일, 테스트 정책, 커밋/PR 규칙 확정. guardrails 보강. 8장은 스캐폴딩 생성 전까지 보류.
- 2026-06-27: guardrails에 "git push 금지(커밋·로컬 머지는 허용)", "작업 진행 여부 확인 질문 금지" 추가.
- 2026-06-27: 기본 패키지/런타임 설치는 확인 없이 진행하도록 2장에 추가.
- **2026-07-02: "학원비교" → "돼지엄마" 커뮤니티 플랫폼 피벗.** 0장 프로젝트 개요 갱신, 7장 guardrails 중 데이터 소스 제한/비교 노출 제한 규칙을 보조 기능(Academy/Region, 학원 비교)로 범위 한정하고 UGC(User/Post/Comment/Group)를 별도 승인 영역으로 명시, OAuth/세션 보안 및 모더레이션 보류 관련 신규 guardrail 추가. 상세: `docs/design-docs/core-beliefs.md`, `docs/exec-plans/active/community-pivot.md`.
- 2026-07-02: 학원 상세페이지 평점/리뷰 예외 추가(사람 확인 완료) — 정렬/필터 로직은 계속 공시 수치만 사용, 표시 목적의 익명 리뷰만 허용.
