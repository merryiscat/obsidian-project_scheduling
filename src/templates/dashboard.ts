// Generate today's date in YYYY-MM-DD format
function getTodayDate(): string {
	const today = new Date();
	const year = today.getFullYear();
	const month = String(today.getMonth() + 1).padStart(2, '0');
	const day = String(today.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
}

export function getDashboardTemplate(): string {
	const todayDate = getTodayDate();
	return `---
kanban-plugin: board
---

ToDo
- [ ] 샘플 작업 - 프로젝트 계획 수립 @{${todayDate}}
- [ ] 디자인 시안 작성
- [ ] 개발 환경 설정

---

In-Progress
- [ ] API 설계 검토

---

Completed
- [x] 초기 회의 완료

%% kanban:settings
\`\`\`
{"kanban-plugin":"board","list-collapse":[false,false,false]}
\`\`\`
%%
`;
}

// For backwards compatibility
export const DASHBOARD_TEMPLATE = getDashboardTemplate();
