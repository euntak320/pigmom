import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Node.js 서버 없이 FTP로 그대로 올릴 수 있는 순수 정적 파일(out/)을 생성한다.
  // API 라우트/동적 서버 렌더링은 쓸 수 없어 모든 데이터는 브라우저에서 백엔드로 직접 fetch한다.
  output: "export",
  // Apache(닷홈 등)에서 /about 새로고침이 404 나지 않도록 about/index.html 구조로 출력한다.
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
