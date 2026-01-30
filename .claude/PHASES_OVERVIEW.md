# CarrotFarm 개발 페이즈 개요

## 프로젝트 소개

CarrotFarm은 Python 초보자를 위한 농장 시뮬레이션 학습 게임입니다.
코드를 작성하여 농작물을 심고, 물을 주고, 수확하면서 프로그래밍을 배웁니다.

---

## Phase 1: Farm Simulation ✅ 완료

**목표**: 기본 농장 시뮬레이션 구현

### 주요 기능
- 5x5 농장 그리드
- 작물 3종 (당근, 감자, 옥수수)
- 심기, 물주기, 수확 액션
- 성장 시스템 (tick 기반)
- 인벤토리 관리

### 핵심 파일
- `src/core/farm/` - 농장 로직
- `src/hooks/useFarm.ts` - 상태 관리
- `src/components/FarmGrid.tsx` - UI

---

## Phase 2: Code Execution ✅ 완료

**목표**: 브라우저에서 Python 코드 실행

### 주요 기능
- Pyodide 통합 (브라우저 Python)
- Web Worker로 비동기 실행
- Farm API 노출 (plant, water, harvest, tick)
- 코드 에디터 (Monaco)
- 콘솔 출력

### 핵심 파일
- `src/workers/pyodideWorker.ts` - Python 실행
- `src/hooks/usePyodide.ts` - 상태 관리
- `src/components/Panels/CodePanel.tsx` - 에디터

---

## Phase 3: Missions + NPC ✅ 완료

**목표**: 학습 미션 시스템 + 할아버지 NPC

### 주요 기능
- JSON 기반 미션 8개 (Chapter 1)
- 목표 검증 시스템
- 힌트 시스템 (3단계)
- 할아버지 NPC (4가지 표정)
- Q&A 기능 (키워드 매칭 + AI)
- 코드 분석 (Regex + OpenAI)

### 핵심 파일
- `src/core/mission/` - 미션 엔진
- `src/core/npc/` - NPC 시스템
- `src/data/missions/` - 미션 데이터
- `src/hooks/useMission.ts`, `useGrandpa.ts`, `useQA.ts`
- `src/components/Mission/`, `src/components/NPC/`

---

## Phase 4: 통합 및 완성 ⏳ 예정

**목표**: 전체 시스템 통합 및 플레이 가능 상태

### 서브 페이즈

| 서브 | 내용 | 우선순위 |
|------|------|----------|
| 4A | App.tsx 시스템 통합 | 높음 |
| 4B | Pyodide get_cell API 추가 | 중간 |
| 4C | NPC 이미지 생성 | 중간 |
| 4D | 환경 설정 및 보안 | 낮음 |

### 상세 계획
→ `.claude/PHASE4_PLAN.md` 참조

---

## Phase 5: 확장 (미래)

### 잠재적 기능
- Chapter 2-3 추가 미션
- 새로운 작물 종류
- 날씨 시스템
- 업적/뱃지 시스템
- 다국어 지원
- 모바일 최적화

---

## 기술 스택

| 영역 | 기술 |
|------|------|
| Frontend | React 18 + TypeScript |
| Build | Vite |
| Python 실행 | Pyodide (Web Worker) |
| 코드 에디터 | Monaco Editor |
| AI | OpenAI GPT-5 mini (Responses API) |
| 스타일 | Tailwind CSS |

---

## 폴더 구조

```
src/
├── components/         # UI 컴포넌트
│   ├── Mission/       # 미션 관련
│   ├── NPC/           # NPC 관련
│   └── Panels/        # 패널 레이아웃
├── core/              # 핵심 로직
│   ├── farm/          # 농장 시뮬레이션
│   ├── mission/       # 미션 엔진
│   └── npc/           # NPC 시스템
├── data/              # 정적 데이터
│   ├── missions/      # 미션 JSON
│   ├── npc/           # 대화 데이터
│   └── knowledge/     # Q&A 지식베이스
├── hooks/             # React 훅
├── services/          # 외부 서비스 (OpenAI)
├── types/             # TypeScript 타입
└── workers/           # Web Workers
```

---

## 문서 위치

| 문서 | 경로 |
|------|------|
| Phase 3 계획 | `~/.claude/plans/generic-splashing-flute.md` |
| Phase 4 계획 | `.claude/PHASE4_PLAN.md` |
| 페이즈 개요 | `.claude/PHASES_OVERVIEW.md` |
| OpenAI API | `~/.claude/docs/OPENAI_API.md` |
