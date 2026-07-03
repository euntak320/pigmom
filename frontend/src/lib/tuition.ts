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
