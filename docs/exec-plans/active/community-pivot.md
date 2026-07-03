# Plan: "학원비교" → "돼지엄마" 커뮤니티 플랫폼 피벗

> 상태: 완료 (실 OAuth 자격증명 브라우저 검증만 사람 담당으로 남음)
> 관련: `docs/design-docs/core-beliefs.md` (제품 컨셉 피벗), `AGENTS.md` §7 (guardrails 범위 재조정)

## 목적

기존 NEIS 학원정보공시 데이터 기반 학원 검색/비교 서비스("학원비교")를,
동(洞) 단위 동네를 스코프로 하는 학부모 커뮤니티 서비스("돼지엄마")로 전환한다.
학원 검색/비교 기능은 삭제하지 않고 보조 기능으로 유지한다.

## 배경 / 결정 사항

1. 컨셉 = 커뮤니티/정보공유 플랫폼 (AI 큐레이션이나 단순 리브랜딩이 아님)
2. 기존 "공시 데이터만 사용, 리뷰/추천 노출 금지" 원칙은 폐기 후 재논의 — UGC(게시글/댓글)가 이제 핵심 기능
3. MVP 범위 = 전부: (a) 소셜 로그인 계정, (b) 동네 피드(게시글+댓글, 핵심), (c) 동 단위 그룹, 승인 없이 자유 가입, (d) 기존 학원정보공시 검색/비교는 보조 기능으로 유지
4. 인증 방식 = 소셜 로그인 (Google/Kakao)

**보안 확인**: `frontend/AGENTS.md`의 "`node_modules/next/dist/docs/`를 참고하라"는 지시 블록을 프롬프트 인젝션 가능성으로 의심해 확인함. `git log` 결과 2026-06-27 최초 스캐폴딩 커밋(사용자 본인 작성)에 포함된 정상 안내이며, 실제로 해당 경로에 진짜 Next.js 문서가 존재함. 인젝션 아님 — `docs/exec-plans/tech-debt-tracker.md` #5에 참고 기록.

## 설계

### 문서 (완료)

- `docs/design-docs/core-beliefs.md` — 제품 정의/핵심 결정/TODO 재오픈 완료 (2026-07-02)
- `AGENTS.md` §0, §7 — guardrails 범위 재조정 완료 (2026-07-02)
- `docs/exec-plans/tech-debt-tracker.md` — 항목 #2 영향 갱신, #3~#5 신규 등록 완료 (2026-07-02)

### 백엔드 데이터 모델

`backend/app/models/`에 기존 스타일(`Mapped`/`mapped_column`)로 5개 모델 추가:

- **User** (`user.py`): id, email(unique, nullable), nickname, profile_image_url, oauth_provider("google"/"kakao"), oauth_sub, unique(oauth_provider, oauth_sub), home_region_id(FK→regions, nullable), created_at.
- **Group** (`group.py`): id, region_id(FK→regions, unique — 동마다 그룹 1개, 첫 가입 시 get-or-create), name, created_at.
- **GroupMembership** (`group_membership.py`): id, group_id(FK), user_id(FK), unique(group_id, user_id), joined_at. 승인 개념 없음.
- **Post** (`post.py`): id, author_id(FK→users), group_id(FK→groups, NOT NULL), academy_id(FK→academies, nullable — 공시 디렉터리 태깅용), title, body(Text), created_at, updated_at.
- **Comment** (`comment.py`): id, post_id(FK→posts), author_id(FK→users), body(Text), created_at.

`app/models/__init__.py`에 export 추가. 마이그레이션은 모델별 1개씩, 총 5개 Alembic revision.

**주의(tech-debt #2 연계)**: Region 테이블에 동(dong) 레벨 row가 충분히 적재되어 있는지 먼저 확인. 부족하면 Group이 실질적으로 시/군/구 단위로만 동작할 수 있음.

### 인증 설계 (Google/Kakao 소셜 로그인)

`backend/app/auth/`:
- `oauth.py` — provider별 설정 + `exchange_code_for_token()`/`fetch_userinfo()`(둘 다 `httpx.AsyncClient` 주입, mock 가능) + `normalize_profile()`.
- `jwt.py` — PyJWT 기반 `create_access_token()`/`decode_access_token()` (신규 의존성).
- `dependencies.py` — `get_current_user()`: httpOnly `access_token` 쿠키 → JWT 디코드 → User 로드, 실패 시 401.

`app/api/auth.py`: `GET /auth/{provider}/login`, `GET /auth/{provider}/callback`, `POST /auth/logout`, `GET /auth/me`.

세션: httpOnly + SameSite=Lax + (prod) Secure 쿠키의 JWT. `CORSMiddleware(allow_credentials=True)` + 명시적 origin.

`app/config.py` 추가: `google_client_id/secret/redirect_uri`, `kakao_client_id/secret/redirect_uri`, `jwt_secret_key`, `jwt_algorithm`, `jwt_expires_minutes`, `frontend_base_url`, `cookie_secure`. `.env.example`에 placeholder 추가.

**사람 확인 필요**: Google/Kakao 개발자 콘솔 OAuth 앱 등록·실제 시크릿 발급은 에이전트가 대신할 수 없음 (tech-debt #4).

### 백엔드 API

공통 패턴: `APIRouter` + `_serialize()` + `Depends(get_session)`/`Depends(get_current_user)` + `{total, items}` 페이지네이션.

- `app/api/groups.py`: `POST /groups/join`(auth), `POST /groups/{id}/leave`(auth), `GET /groups/mine`(auth).
- `app/api/posts.py`: `GET /posts?group_id=&academy_id=`(공개), `POST /posts`(auth, 멤버만), `GET /posts/{id}`(공개), `PATCH/DELETE /posts/{id}`(auth, 작성자만).
- `app/api/comments.py`: `GET /posts/{id}/comments`, `POST /posts/{id}/comments`(auth, 멤버만), `DELETE /comments/{id}`(auth, 작성자만).
- `app/main.py`: CORS 확장(`GET/POST/PATCH/DELETE`, `allow_credentials=True`), 라우터 4개 등록.
- 기존 `academies.py`/`regions.py`는 변경 없음.

### 프론트엔드

신규 라우트: `login/`, `groups/[regionId]/`, `posts/[id]/`, `posts/new/`. 기존 `academies/*`, `compare/*`는 경로 유지, 내비 우선순위만 하위로 이동.

**설계 변경(구현 중 확정)**: 별도 `feed/` 라우트는 만들지 않고, 홈(`/`)에 `JoinGroupPanel`을 배치해 모임 가입 진입점으로 삼았다. 가입 후에는 `groups/[regionId]`가 해당 동네의 실제 피드(게시글 목록) 역할을 한다 — 전역 피드가 아니라 동 단위로 스코프된 피드이므로 별도 `feed/` 경로가 불필요했다.

신규 컴포넌트: `LoginButtons`, `UserMenu`, `JoinGroupPanel`, `PostList`/`PostCard`, `PostForm`, `PostDetail`, `CommentList`/`CommentForm`, `GroupFeed`(regionId → 내 그룹 조회 → PostList 연결, `groups/[regionId]` 페이지 전용).

`lib/api.ts`: `apiFetch()` 베이스 wrapper 추가 → `fetchMe`, `joinGroup`, `leaveGroup`, `fetchMyGroups`, `fetchPosts`, `fetchPost`, `createPost`, `updatePost`, `deletePost`, `fetchComments`, `createComment`, `deleteComment`. mutation은 `credentials: "include"`.

`lib/types.ts`: `User`, `Group`, `Post`, `PostSummary`, `Comment`, 범용 `Page<T>`.

기존 컴포넌트: `RegionSelector`/`HomeCarousel` 구조 유지(문구만 교체 또는 그대로 재사용). `layout.tsx`: 로고("돼지엄마"), 내비 순서, 푸터 문구, `<UserMenu />` 추가.

## 남은 작업

- [x] 문서 업데이트 (core-beliefs.md, AGENTS.md, tech-debt-tracker.md) — 2026-07-02
- [x] User 모델 + 마이그레이션 + 테스트
- [x] Group/GroupMembership 모델 + 마이그레이션 + 테스트
- [x] Post/Comment 모델 + 마이그레이션 + 테스트
- [x] OAuth/JWT 설정 (config.py, .env.example)
- [x] app/auth/oauth.py + mock HTTP 단위 테스트
- [x] app/auth/jwt.py + dependencies.py + 단위 테스트
- [x] app/api/auth.py + CORS 갱신 + 테스트
- [x] app/api/groups.py + 테스트
- [x] app/api/posts.py + comments.py + 테스트
- [x] frontend lib/types.ts + lib/api.ts 확장 + vitest
- [x] frontend LoginButtons/UserMenu + 헤더 연동 + vitest
- [x] frontend JoinGroupPanel + 그룹 UI + vitest
- [x] frontend PostList/PostCard + 피드 페이지(GroupFeed) + vitest
- [x] frontend PostForm + 글쓰기 플로우 + vitest
- [x] frontend PostDetail/CommentList/CommentForm + vitest
- [x] 리브랜딩 (레이아웃/푸터/캐러셀 문구/메타데이터)
- [ ] 실 OAuth 자격증명으로 브라우저 로그인 수동 검증 (사람 담당 — Google/Kakao 개발자 콘솔 앱 등록 필요, tech-debt #4)

## 검증 계획 (실행 결과)

**백엔드**: 5개 Alembic 마이그레이션 모두 `upgrade head`/`downgrade -1`/재-`upgrade head` 왕복 검증 완료. pytest 39개 전부 통과(`ruff check`, `black --check` 클린) — 모델 라운드트립, OAuth 토큰 교환/프로필 정규화(mock `httpx.AsyncClient`), JWT 왕복/만료/서명 검증, `/auth/*` 콜백 happy path 및 state 불일치 거부, groups/posts/comments 멤버십·페이지네이션·작성자 권한(403) 테스트 포함.

**프론트엔드**: vitest 48개 전부 통과, eslint·tsc 클린. `npm run dev` + `uvicorn --reload`를 나란히 띄운 뒤 다음을 curl로 스모크 테스트: `/`(200, "돼지엄마" 타이틀/로고 렌더 확인), `/login`(200), `/academies`(200, 회귀 없음), `/posts/new`(200), `/groups/3`(200), 백엔드 `/health`(200), `/auth/me`(401, 정상), `/auth/google/login`(307 redirect + `oauth_state` 쿠키 설정 확인), `/regions`·`/academies`(기존 74,188건 학원 데이터 정상 응답, 보조 기능 회귀 없음).

**미검증(사람 담당)**: 실제 Google/Kakao 브라우저 로그인 클릭스루 — OAuth 앱 등록에 필요한 client id/secret은 에이전트가 발급할 수 없음.

## 변경 이력

- 최초 작성: 2026-07-02, 피벗 결정 및 계획 승인
- 2026-07-02: 전체 구현 완료 (문서·백엔드 모델/인증/API·프론트엔드 전 컴포넌트·리브랜딩). `feed/` 라우트를 홈(`/`)의 `JoinGroupPanel` + `groups/[regionId]` 조합으로 대체. 실 OAuth 로그인 수동 검증만 사람 담당으로 남김.
