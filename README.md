# Obsidian Project Dashboard

칸반 보드와 통합 일정 관리 기능을 제공하는 Obsidian 프로젝트 관리 플러그인입니다.

## 기능

- 📋 **칸반 보드**: 마크다운 파일을 드래그 앤 드롭 가능한 대화형 칸반 보드로 표시
- 📅 **날짜 메타데이터**: `@{YYYY-MM-DD}` 형식으로 작업에 날짜 추가 가능
- 📝 **카드에서 노트 생성**: 칸반 카드를 클릭 한 번으로 독립적인 노트로 변환
- 🔄 **양방향 동기화**: 칸반 보드와 마크다운 파일 자동 동기화
- ⚙️ **사용자 정의 가능**: 섹션 이름, 날짜 형식 등 설정 가능

## 필수 사전 설정 ⚠️

이 플러그인은 **Dataview 플러그인**을 사용합니다. 통합 일정 관리 기능을 사용하려면:

1. **Dataview 플러그인 설치** (아직 안 했다면)
   - 설정 → 커뮤니티 플러그인 → "Dataview" 검색 및 설치

2. **JavaScript Queries 활성화** (필수!)
   - 설정 → Dataview → General
   - ✅ **"Enable JavaScript Queries"** 옵션 켜기
   - ⚠️ 이 옵션을 켜지 않으면 통합 일정 관리가 작동하지 않습니다!

3. Obsidian 재시작

## 설치 방법

### 방법 1: 개발용 설치 (테스트/개발)

1. 이 저장소를 Obsidian vault의 플러그인 폴더에 클론합니다:
   ```bash
   cd [YOUR_VAULT]/.obsidian/plugins/
   git clone https://github.com/merryiscat/obsidian-project_scheduling project-scheduling
   cd project-scheduling
   ```

2. 의존성을 설치하고 빌드합니다:
   ```bash
   npm install
   npm run build
   ```

3. Obsidian을 재시작하고 설정에서 플러그인을 활성화합니다:
   - 설정 → 커뮤니티 플러그인 → "Project Dashboard" 활성화

### 방법 2: 수동 설치

1. 최신 릴리스에서 다음 파일을 다운로드합니다:
   - `main.js`
   - `styles.css`
   - `manifest.json`

2. Obsidian vault의 플러그인 폴더에 복사합니다:
   ```
   [YOUR_VAULT]/.obsidian/plugins/project-scheduling/
   ```

3. Obsidian을 재시작하고 플러그인을 활성화합니다.

## 사용 방법

### 1. 프로젝트 생성

**방법 A: 명령어 팔레트 사용**
1. `Ctrl/Cmd + P`를 눌러 명령어 팔레트 열기
2. "Create Project" 입력
3. 프로젝트 이름 입력
4. 자동으로 프로젝트 폴더와 Dashboard.md 파일이 생성되고 칸반 보드가 열립니다

**결과:**
```
프로젝트명/
└── Dashboard.md  (칸반 보드로 표시)
```

### 2. 칸반 보드 사용하기

Dashboard.md 파일이 자동으로 칸반 보드로 열립니다.

#### 기본 컬럼
- **ToDo**: 해야 할 작업
- **In-Progress**: 진행 중인 작업
- **Completed**: 완료된 작업

#### 작업 추가
마크다운 파일을 직접 편집하여 작업을 추가할 수 있습니다:

```markdown
## ToDo

- [ ] 프로젝트 계획 수립
- [ ] 디자인 시안 작성 @{2025-10-25}
- [ ] 개발 환경 설정

## In-Progress

- [ ] API 설계

## Completed

- [x] 초기 회의 완료
```

#### 작업 관리

**드래그 앤 드롭으로 이동:**
- 작업 카드를 다른 컬럼으로 드래그하여 상태 변경

**체크박스 클릭:**
- 체크박스를 클릭하여 완료/미완료 토글

**날짜 추가:**
- 작업 뒤에 `@{YYYY-MM-DD}` 형식으로 날짜 추가
- 예: `- [ ] 보고서 작성 @{2025-10-30}`
- 날짜는 카드에 배지로 표시됩니다

**카드를 노트로 변환:**
1. 작업 카드에서 우클릭
2. "Create note from card" 선택
3. 작업 이름으로 새 노트 파일이 생성됩니다
4. 카드는 자동으로 노트 링크로 변경됩니다

**작업 삭제:**
1. 작업 카드에서 우클릭
2. "Delete task" 선택

### 3. 통합 일정 관리

**방법 A: 명령어 팔레트 사용**
1. `Ctrl/Cmd + P`를 눌러 명령어 팔레트 열기
2. "Create Integrated Schedule" 입력
3. 통합 일정 관리 파일이 생성됩니다

**방법 B: 자동 생성**
- 플러그인을 처음 활성화하면 자동으로 생성됩니다
- 설정에서 자동 생성을 비활성화할 수 있습니다

### 4. 설정

설정 → Project Dashboard에서 다음을 사용자 정의할 수 있습니다:

- **Week Start Day**: 주 시작일 (월요일/일요일)
- **Section Names**: 칸반 컬럼 이름
  - ToDo 섹션 이름
  - In-Progress 섹션 이름
  - Completed 섹션 이름
- **Schedule File Name**: 통합 일정 파일 이름
- **Auto-create Schedule**: 플러그인 활성화 시 자동 생성 여부

## 마크다운 형식

Dashboard.md 파일은 다음과 같은 구조를 가집니다:

```markdown
---
kanban-plugin: board
---

## ToDo

- [ ] 작업 1
- [ ] 작업 2 @{2025-10-25}
- [ ] [[기존 노트 링크]] @{2025-10-26}

## In-Progress

- [ ] 진행 중인 작업

## Completed

- [x] 완료된 작업


%% kanban:settings
```
{"kanban-plugin":"board","list-collapse":[false,false,false]}
```
%%
```

## 개발

### 개발 환경 설정

```bash
npm install          # 의존성 설치
npm run dev         # 개발 모드 (자동 재컴파일)
npm run build       # 프로덕션 빌드
```

### 개발 모드에서 테스트

1. 개발 모드 실행:
   ```bash
   npm run dev
   ```

2. Obsidian에서 플러그인 재로드:
   - `Ctrl/Cmd + R` (개발자 모드에서)
   - 또는 Obsidian 재시작

### 코드 품질

```bash
eslint main.ts      # 메인 파일 린트
eslint ./src/       # 전체 소스 린트
```

## 기술 스택

- **TypeScript**: 타입 안전성과 개발 생산성
- **esbuild**: 빠른 번들링
- **Obsidian API**: 플러그인 인터페이스

## 라이선스

GPL-3.0

## 기여

이슈와 풀 리퀘스트를 환영합니다!

## 저자

[merryiscat](https://github.com/merryiscat)
