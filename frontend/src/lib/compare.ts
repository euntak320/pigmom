/** 비교함에 담을 수 있는 최대 학원 수 */
export const MAX_COMPARE = 3;

/** 비교 선택 토글 — 이미 있으면 제거, 없으면 추가(최대 개수 초과 시 그대로 반환) */
export function toggleCompareId(ids: number[], id: number): number[] {
  if (ids.includes(id)) {
    return ids.filter((v) => v !== id);
  }
  if (ids.length >= MAX_COMPARE) {
    return ids;
  }
  return [...ids, id];
}

/** 비교 페이지 URL 생성 */
export function buildCompareHref(ids: number[]): string {
  return `/compare?ids=${ids.join(",")}`;
}

/** ?ids=1,2,3 파싱 — 잘못된 값은 걸러냄 */
export function parseCompareIds(param: string | null | undefined): number[] {
  if (!param) return [];
  return param
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((v) => Number.isInteger(v) && v > 0)
    .slice(0, MAX_COMPARE);
}
