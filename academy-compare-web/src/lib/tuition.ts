// 학원정보공시 수강료 원문은 "과정명:금액, 과정명:금액, ..." 형태의 콤마 구분 텍스트로 내려온다.
// 화면에는 금액에 천단위 구분자와 "원" 단위를 붙여 표시한다.
export function formatTuitionFeeRaw(raw: string): string {
  return raw
    .split(",")
    .map((segment) => {
      const trimmed = segment.trim();
      const match = trimmed.match(/^(.+):(\d+)$/);
      if (!match) return trimmed;
      const [, name, amount] = match;
      return `${name}: ${Number(amount).toLocaleString("ko-KR")}원`;
    })
    .join(", ");
}

// 목록/비교용 대표 수강료 한 건만 뽑아 "월 38만" 형태로 축약한다.
// 공시 원문에서 첫 번째 금액을 대표값으로 사용 — 과정별로 금액이 다를 수 있어 참고용이다.
export function formatTuitionShort(raw: string | null): string | null {
  if (!raw) return null;
  const match = raw.match(/(\d+)/);
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  if (amount < 10000) {
    return `${amount.toLocaleString("ko-KR")}원`;
  }
  return `${Math.round(amount / 10000)}만`;
}
