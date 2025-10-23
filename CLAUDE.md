# CLAUDE.md

이 파일은 이 저장소에서 작업할 때 Claude Code (claude.ai/code)에 대한 가이드를 제공합니다.

## 프로젝트 개요

통합 일정 관리 기능을 제공하는 칸반 보드 기능이 있는 Obsidian 프로젝트 관리 플러그인입니다. 이 플러그인은 마크다운 파일을 드래그 앤 드롭 작업 관리가 가능한 대화형 칸반 보드로 렌더링하는 프로젝트 대시보드를 생성합니다.

## 개발 명령어

### 설치
```bash
npm i                    # 의존성 설치 (Node.js v16+ 필요)
```

### 개발
```bash
npm run dev             # 감시 모드 컴파일 시작 (main.ts → main.js)
npm run build           # 타입 체크를 포함한 프로덕션 빌드
```

### 린팅
```bash
eslint main.ts          # 메인 진입 파일 린트
eslint ./src/           # src 디렉토리의 모든 소스 파일 린트
```

### 버전 관리
```bash
npm version patch       # 패치 버전 증가 및 manifest/versions 업데이트
npm version minor       # 마이너 버전 증가
npm version major       # 메이저 버전 증가
```

참고: 버전 명령어 사용 전에 먼저 `manifest.json`의 `minAppVersion`을 수동으로 업데이트해야 합니다.

## 아키텍처

### 플러그인 진입점
`main.ts`는 다음을 수행하는 메인 `ProjectDashboardPlugin` 클래스를 포함합니다:
- 커스텀 칸반 뷰 타입 등록 (`VIEW_TYPE_KANBAN`)
- "프로젝트 생성" 및 "통합 일정 생성" 명령어 제공
- 플러그인 설정 및 구성 처리
- 플러그인 활성화 시 통합 일정 파일 자동 생성
- 칸반 CSS 스타일 동적 주입

### 핵심 컴포넌트

**칸반 시스템** (`src/kanban/`):
- `KanbanView.ts`: 칸반 보드를 렌더링하는 커스텀 Obsidian `ItemView`
  - 컬럼 간 작업의 드래그 앤 드롭 이동 처리
  - 작업 체크박스 및 완료 상태 관리
  - 컨텍스트 메뉴 제공 (카드에서 노트 생성, 작업 삭제)
  - 양방향 동기화: DOM ↔ 마크다운 파일
- `MarkdownParser.ts`: 칸반 보드 마크다운 양방향 파서
  - 마크다운 → `KanbanBoard` 데이터 구조로 파싱
  - `KanbanBoard` 구조에서 마크다운 생성
  - 작업 작업 처리 (이동, 완료 토글)
  - 날짜 메타데이터 형식 지원: `@{YYYY-MM-DD}`
- `styles.ts`: 칸반 보드 UI를 위한 CSS 스타일

**템플릿** (`src/templates/`):
- `dashboard.ts`: 기본 칸반 보드 템플릿 (ToDo, In-Progress, Completed)
- `schedule.ts`: 통합 일정 관리 템플릿

### 주요 데이터 흐름

1. **로딩**: Dashboard.md 파일 → `MarkdownParser.parse()` → `KanbanBoard` 구조 → DOM으로 렌더링
2. **사용자 작업**: 드래그/드롭 또는 체크박스 클릭 → `KanbanBoard` 구조 업데이트 → `MarkdownParser.generate()` → 파일 저장 → 재렌더링
3. **카드에서 노트 생성**: 작업 텍스트 추출 (날짜 메타데이터 제외) → .md 파일 생성 → 작업을 마크다운 링크 + 날짜 메타데이터로 교체

### 특수 동작

**대시보드 파일 열기**: Dashboard.md 파일은 기본 마크다운 에디터 대신 칸반 뷰 타입으로 열리도록 등록됩니다.

**날짜 메타데이터 처리**: 작업에는 `@{YYYY-MM-DD}` 형식의 날짜 메타데이터가 포함될 수 있습니다. 파서는 이를 별도로 추출하여 저장하고, 뷰는 메인 작업 텍스트 외부에 배지로 표시합니다. 카드에서 노트를 생성할 때 날짜 메타데이터는 위키 링크 외부에 보존됩니다.

**설정**: Obsidian의 data.json에 저장되는 플러그인 구성에는 다음이 포함됩니다:
- 칸반 섹션 이름 (사용자 정의 가능)
- 주 시작일 (월요일/일요일)
- 일정 파일 이름
- 자동 일정 생성 토글

## 빌드 시스템

esbuild(`esbuild.config.mjs`에 구성)를 사용하여 TypeScript를 단일 `main.js` 파일로 번들링합니다. 빌드는:
- `main.ts`를 진입점으로 번들링
- Obsidian API 및 CodeMirror 의존성 외부화
- ES2018 대상, CommonJS 형식 출력
- 개발 시 인라인 소스맵 포함, 프로덕션 시 최소화
- 개발용 감시 모드, 프로덕션용 단일 빌드 실행

## 테스트용 수동 설치

다음 파일들을 `VaultFolder/.obsidian/plugins/project-scheduling/`에 복사하세요:
- `main.js`
- `styles.css`
- `manifest.json`

## TypeScript 구성

- Target: ES6
- Module: Node 해석을 사용하는 ESNext
- 엄격한 null 검사 활성화
- 인라인 소스맵
