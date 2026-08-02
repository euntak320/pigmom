# 다니GO 배포 가이드

`academy-compare-web`(다니GO)를 실제 서비스로 올리는 방법. 2026-07-26 최초 배포 기준.

## 구성

| 영역 | 서비스 | 주소 |
| --- | --- | --- |
| 프론트엔드 | 닷홈 웹호스팅 (Apache, 정적 파일) | https://euntak320.dothome.co.kr |
| 백엔드 | Render Web Service (`danigo-api`, Ohio, Free) | https://danigo-api.onrender.com |
| DB | Neon PostgreSQL 18 (`danigo`, us-east-2) | Neon 콘솔 |
| 지도/지오코딩 | 네이버 클라우드 Maps Application `danigo` | console.ncloud.com |

프론트는 `output: "export"`(next.config.ts)로 만든 순수 정적 파일이라 Node 없이 FTP로 올린다.
따라서 Next의 API 라우트는 쓸 수 없고, 지오코딩 같은 서버 작업은 모두 FastAPI 백엔드에 둔다.

## 프론트엔드 배포 (닷홈)

```bash
cd academy-compare-web && NEXT_PUBLIC_API_BASE_URL=https://danigo-api.onrender.com npm run build
```

빌드 결과 `out/` **안의 내용물 전부**를 FTP로 닷홈 `html/` 폴더에 업로드한다.
`out` 폴더 자체가 아니라 그 안의 파일들이다. `_next/`는 파일명이 해시라 옛 파일이 쌓이므로
지우고 새로 올리는 편이 깔끔하다.

**"바뀐 파일만" 부분 업로드는 불가능하다.** Turbopack이 빌드마다 `_next/static/chunks/*` 해시와
빌드 ID 폴더(`_next/static/<id>/`)를 새로 부여해서, 코드가 실제로 안 바뀐 페이지도 매 빌드마다
파일명이 통째로 달라진다. 게다가 헤더/푸터(`layout.tsx`)처럼 모든 페이지가 공유하는 컴포넌트를
고치면 무관해 보이는 페이지(`/terms` 등)의 HTML도 실제로 바뀐다(2026-07-26 확인:
직전 커밋으로 별도 빌드해 두 결과물을 diff해봄). 매번 `out/` 전체를 올리는 게 맞다.

- FTP 호스트 `euntak320.dothome.co.kr`, 사용자명 `euntak320`, 포트 21
- 닷홈 관리 페이지에서 **무료 SSL(보안서버)** 을 켜 둬야 한다. HTTPS가 아니면 인증 쿠키가 동작하지 않는다.
- `trailingSlash: true`가 켜져 있다. Apache에서 `/about` 같은 경로를 새로고침해도 404가 나지 않도록
  `about/index.html` 구조로 출력하기 위한 설정이라 끄면 안 된다.
- HTML만 올리고 `public/`에서 온 파일(`og-image.png`, `icon.svg`)을 빼먹기 쉽다.
  루트에 있는 파일도 전부 `html/` **최상단**에 올려야 한다.

### 업로드 후 확인

```bash
for p in "" og-image.png icon.svg academies/; do
  printf "%-16s " "/$p"; curl -sS -o /dev/null -w "%{http_code}\n" "https://euntak320.dothome.co.kr/$p"
done
```

넷 다 `200`이어야 한다. `og-image.png`가 `404`면 카카오톡·페이스북 공유 썸네일이 빈칸으로 나온다.
og 태그 자체는 `out/index.html`에 절대 URL(`https://euntak320.dothome.co.kr/og-image.png`)로
박혀 있으니, 썸네일이 안 뜨면 먼저 이 파일이 서버에 있는지부터 확인한다.

### 공유 썸네일이 안 뜰 때

카카오는 크롤링 결과를 **실패까지 캐시**한다. 파일을 올린 뒤에도 캐시가 남아 있으면 계속 빈칸이다.

1. 위 curl로 `og-image.png`가 200인지 확인
2. [카카오 공유 디버거](https://developers.kakao.com/tool/debugger/sharing)에서 URL 입력 → **초기화** → 다시 디버그
3. 카톡에서 링크를 새로 전송해 확인 (이미 보낸 메시지의 미리보기는 갱신되지 않는다)

페이스북/인스타는 [Sharing Debugger](https://developers.facebook.com/tools/debug/)에서 같은 방식으로 다시 스크랩한다.

## 백엔드 배포 (Render)

`master`에 푸시하면 Render가 `backend/` 변경을 감지해 자동 배포한다.
자동 배포가 안 걸리면 Render 대시보드에서 **Manual Deploy → Deploy latest commit**.

Render 서비스 설정:

- Root Directory: `backend`
- Build Command: `pip install -r requirements.txt && alembic upgrade head`
- Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`

환경변수 (값은 Render 대시보드와 로컬 `backend/.env`에만 둔다):

| 키 | 설명 |
| --- | --- |
| `DATABASE_URL` | Neon 접속 문자열. 앞부분을 `postgresql+psycopg://`로 바꿔야 한다 |
| `NEIS_API_KEY` | 학원정보공시 API 키 |
| `JWT_SECRET_KEY` | 로그인 토큰 서명 키 |
| `COOKIE_SECURE` | `true` |
| `COOKIE_SAMESITE` | `none` — 프론트(닷홈)와 백엔드(Render) 도메인이 달라 필수 |
| `CORS_ORIGINS` | `["https://euntak320.dothome.co.kr"]` (JSON 배열 그대로) |
| `FRONTEND_BASE_URL` | `https://euntak320.dothome.co.kr` |
| `NAVER_MAPS_CLIENT_ID` / `NAVER_MAPS_CLIENT_SECRET` | 지오코딩(`/geocode`, `/academies/nearby`)에 필요 |
| `GOOGLE_*` / `KAKAO_*` | 소셜 로그인 키. 미발급이면 비워둬도 서버는 정상 기동 |

배포 후 라우트가 반영됐는지는 `https://danigo-api.onrender.com/openapi.json`의 `paths`로 확인하는 게 가장 확실하다.

## DB 작업

로컬 PostgreSQL 16(`postgresql://academy:academy@localhost:5432/academy`)을 원본으로 쓰고,
Neon에는 덤프를 복원하는 방식으로 초기 적재했다. `pg_dump`/`psql`은 `C:/Program Files/PostgreSQL/16/bin`에 있다.

```bash
pg_dump -Fc -f academy.dump "postgresql://academy:academy@localhost:5432/academy"
psql "$NEON_URL" -q -c "drop schema public cascade; create schema public;"
pg_restore --no-owner --no-privileges -d "$NEON_URL" academy.dump
```

- `pg_dump`는 옵션(`-f`)을 접속 URL보다 **앞에** 둬야 한다. 뒤에 두면 인자 개수 오류가 난다.
- 복원 전 스키마를 지우지 않으면 alembic이 만들어 둔 테이블과 충돌해 "already exists"가 쏟아진다.
- 마이그레이션만 따로 적용할 때는 `DATABASE_URL=<neon> .venv/Scripts/python -m alembic upgrade head`.
- **로컬 DB에서 돌린 일회성 스크립트(시드 데이터, 데이터 정정 등)는 운영에 반영되지 않는다.**
  로컬과 Neon은 완전히 분리된 DB라서, 운영에도 같은 변경이 필요하면 `backend/.env`의
  `NEON_DATABASE_URL`(`postgresql://` → `postgresql+psycopg://`로 스킴만 바꿔서)을
  `DATABASE_URL`로 넘겨 같은 스크립트를 한 번 더 돌려야 한다. (2026-07-26: 커뮤니티 더미
  데이터를 로컬에만 넣고 "운영에 왜 안 보이냐"는 문의가 있었음 — 실수하기 쉬운 지점.)

## 지도·좌표

- 네이버 클라우드 Maps Application에 **Dynamic Map + Geocoding**을 구독하고, Web 서비스 URL로
  `https://euntak320.dothome.co.kr`와 `http://localhost:3100`을 등록해야 한다. 등록되지 않은 도메인에서는 지도가 뜨지 않는다.
- Client ID는 공개 값이라 프론트 `.env.local`의 `NEXT_PUBLIC_NAVER_MAP_CLIENT_ID`에 두고,
  Secret은 백엔드에만 둔다.
- 지역(시/도·시/군/구) 좌표는 일회성 스크립트로 백필한다: `python -m scripts.geocode_regions`
  (이미 좌표가 있으면 건너뛰므로 여러 번 돌려도 안전).
- 학원 좌표는 백필하지 않는다. `/academies/nearby` 요청이 들어올 때 해당 지역에서 좌표가 빈 학원을
  조금씩(요청당 8건, 지역당 60건 상한) 지오코딩해 DB에 캐시한다. 첫 응답이 느려지지 않고 API 호출도 아낀다.

## 알아둘 제약

- **Render 무료 플랜은 15분 유휴 시 잠든다.** 첫 접속이 30~50초 걸릴 수 있다.
- **Safari(아이폰)는 크로스 도메인 쿠키를 차단**해서 로그인이 사파리에서 실패할 수 있다.
  근본 해결은 도메인을 하나 사서 `example.kr`(닷홈) + `api.example.kr`(Render 커스텀 도메인)로 묶는 것.
  비로그인 기능(검색·비교·시세)은 영향 없다.
- **2026-08-02부터 로그인/회원가입 버튼이 실제 OAuth 링크로 연결돼 있다** (`ComingSoonModal` 제거됨,
  `LoginButtons.tsx`는 `<a href={loginUrl(...)}>`, `UserMenu.tsx`는 `/login` 링크 사용).
  **운영(Render) `GOOGLE_*`/`KAKAO_*` 키를 넣기 전까지는 버튼을 누르면 준비중 안내가 아니라
  구글/카카오 쪽 에러 페이지("invalid_client" 등)가 뜬다.** 배포 전에 반드시 실 자격증명을
  Render 환경변수에 채워 넣을 것 — tech-debt-tracker.md #4 참고.
