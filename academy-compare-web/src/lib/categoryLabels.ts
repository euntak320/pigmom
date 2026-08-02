// 학원정보공시 원본 계열명(API 필터 값)을 학부모가 이해하기 쉬운 이름으로 바꿔 보여준다.
// API 요청·URL 파라미터에는 항상 원본 계열명을 그대로 써야 하므로, 화면 표시에만 사용할 것.
const CATEGORY_DISPLAY_NAME: Record<string, string> = {
  "국제화": "어학·유학",
  "기예(대)": "기예·특기",
  "기타(대)": "기타",
  "독서실": "독서실",
  "예능(대)": "예능",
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
