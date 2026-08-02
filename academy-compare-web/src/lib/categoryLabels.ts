// 학원정보공시 원본 계열명(API 필터 값)을 학부모가 이해하기 쉬운 이름으로 바꿔 보여준다.
// API 요청·URL 파라미터에는 항상 원본 계열명을 그대로 써야 하므로, 화면 표시에만 사용할 것.
// 여러 원본 계열명이 같은 표시 이름으로 매핑되면(예: 기예(대)·예능(대) → 예체능) 화면에서는
// 한 항목으로 합쳐 보여준다 — groupFieldsByDisplayName 참고.
const CATEGORY_DISPLAY_NAME: Record<string, string> = {
  "국제화": "외국어",
  "기예(대)": "예체능",
  "기타(대)": "기타",
  "독서실": "독서실",
  "예능(대)": "예체능",
  "인문사회(대)": "인문사회",
  "입시.검정 및 보습": "입시·보습",
  "정보": "컴퓨터·IT",
  "종합(대)": "종합",
  "직업기술": "직업기술",
  "특수교육(대)": "특수교육",
};

export function categoryDisplayName(name: string): string {
  return CATEGORY_DISPLAY_NAME[name] ?? name;
}

const REVERSE_DISPLAY_NAME = new Map<string, string[]>();
for (const [raw, display] of Object.entries(CATEGORY_DISPLAY_NAME)) {
  const list = REVERSE_DISPLAY_NAME.get(display);
  if (list) list.push(raw);
  else REVERSE_DISPLAY_NAME.set(display, [raw]);
}

/** 표시 이름 → 그 이름으로 합쳐지는 원본 계열명 목록. API 필터에 쓴다(정적 매핑만으로 계산, 서버 응답 대기 불필요). */
export function fieldNamesForDisplayName(displayName: string): string[] {
  return REVERSE_DISPLAY_NAME.get(displayName) ?? [displayName];
}

export type CategoryGroup = { displayName: string; fieldNames: string[] };

/** 같은 표시 이름으로 매핑되는 원본 계열명들을 하나의 그룹으로 묶는다. 입력 순서를 유지한다. */
export function groupFieldsByDisplayName(fields: string[]): CategoryGroup[] {
  const groups: CategoryGroup[] = [];
  const indexByDisplayName = new Map<string, number>();
  for (const field of fields) {
    const displayName = categoryDisplayName(field);
    const existingIndex = indexByDisplayName.get(displayName);
    if (existingIndex == null) {
      indexByDisplayName.set(displayName, groups.length);
      groups.push({ displayName, fieldNames: [field] });
    } else {
      groups[existingIndex].fieldNames.push(field);
    }
  }
  return groups;
}
