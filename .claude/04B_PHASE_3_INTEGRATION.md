# Phase 3.5 - 시스템 통합 (Integration)

## 개요

Phase 3에서 구현한 Mission System + NPC System을 실제 게임에 통합합니다.

- **목표**: 전체 시스템 통합 및 플레이 가능한 상태로 완성
- **선행 조건**: Phase 3 완료
- **다음 단계**: Phase 4 (UI Polish)

---

## 3.5A: 시스템 통합

### 1. App.tsx 통합

**파일**: `src/App.tsx`

```typescript
// 추가할 훅
import { useMission } from './hooks/useMission';
import { useGrandpa } from './hooks/useGrandpa';
import { useQA } from './hooks/useQA';

function App() {
  // 미션 상태
  const mission = useMission();

  // NPC 상태
  const grandpa = useGrandpa();

  // Q&A 상태
  const qa = useQA();

  // 미션 시작 시 NPC 대화 트리거
  useEffect(() => {
    if (mission.currentMission && mission.isActive) {
      grandpa.showMissionStart(
        mission.currentMission.id,
        mission.currentMission.title
      );
    }
  }, [mission.currentMission, mission.isActive]);

  // 미션 완료 시 성공 대화
  useEffect(() => {
    if (mission.isCompleted && mission.currentMission) {
      grandpa.showSuccess(
        mission.currentMission.id,
        mission.currentMission.title
      );
    }
  }, [mission.isCompleted]);

  // 코드 실행 후 목표 검증
  const handleCodeExecuted = async (code: string) => {
    await mission.checkObjectives(
      farm,
      inventory,
      harvestCount,
      plantCount,
      code
    );
  };

  // ...
}
```

**작업 항목**:
- [ ] useMission, useGrandpa, useQA 훅 연결
- [ ] 코드 실행 후 checkObjectives 호출
- [ ] 미션 이벤트에 따른 NPC 대화 트리거
- [ ] MissionPanel, GrandpaPanel에 props 전달
- [ ] 게임 시작 시 첫 미션 자동 로드

### 2. 코드 에디터 연동

**파일**: `src/components/Panels/CodePanel.tsx`

```typescript
// 코드 실행 완료 콜백 추가
interface CodePanelProps {
  onCodeExecuted?: (code: string, result: CodeExecutionResult) => void;
}
```

**작업 항목**:
- [ ] 코드 실행 완료 시 콜백 호출
- [ ] 에러 발생 시 grandpa.showError() 호출
- [ ] 성공 시 목표 검증 트리거

### 3. 농장 상태 추적

**파일**: `src/hooks/useFarm.ts`

```typescript
// 수확/심기 카운트 추가
const [harvestCount, setHarvestCount] = useState<Record<CropType, number>>({
  carrot: 0, potato: 0, corn: 0
});

const [plantCount, setPlantCount] = useState<Record<CropType, number>>({
  carrot: 0, potato: 0, corn: 0
});
```

**작업 항목**:
- [ ] harvestCount, plantCount 상태 추가
- [ ] plant 액션에서 plantCount 증가
- [ ] harvest 액션에서 harvestCount 증가
- [ ] 미션 리셋 시 카운트 초기화

---

## 3.5B: Pyodide API 확장

### 1. get_cell() 함수 추가

**파일**: `src/workers/pyodideWorker.ts`

```python
def get_cell(x: int, y: int) -> dict:
    """
    특정 위치의 셀 정보를 반환합니다.

    Returns:
        dict: {
            'state': 'empty' | 'planted' | 'growing' | 'ready',
            'crop': 'carrot' | 'potato' | 'corn' | None,
            'growth': int (0-100)
        }
    """
    if not (0 <= x < FARM_WIDTH and 0 <= y < FARM_HEIGHT):
        return {'state': 'empty', 'crop': None, 'growth': 0}

    cell = farm[y][x]
    return {
        'state': cell.state,
        'crop': cell.cropType,
        'growth': cell.growthStage
    }
```

**작업 항목**:
- [ ] get_cell 함수 Python 코드 작성
- [ ] 메인 스레드와 워커 간 셀 데이터 동기화
- [ ] 타입 정의 업데이트

### 2. API 문서화

**파일**: `src/data/knowledge/farm_api.json` 업데이트

```json
{
  "get_cell": {
    "questionPatterns": ["셀 정보", "get_cell", "상태 확인"],
    "answer": "get_cell(x, y)는 특정 위치의 셀 정보를 반환합니다.",
    "example": "cell = get_cell(0, 0)\nif cell['state'] == 'ready':\n    harvest(0, 0)"
  }
}
```

---

## 3.5C: NPC 이미지 생성

### 이미지 스펙

- **크기**: 128x128px
- **형식**: PNG (투명 배경)
- **스타일**: 픽셀아트, 지브리 영감

### AI 생성 프롬프트

#### 공통 스타일
```
Korean elderly farmer character named "Hobakseed Grandpa",
warm and friendly, wearing straw hat, round glasses, worn overalls.
Pixel art style, 128x128px, transparent background.
Simple, cute, approachable, Studio Ghibli inspired.
```

#### 1. Normal (기본)
```
Gentle smile, relaxed posture, holding a hoe lightly.
Expression: content, welcoming, patient.
Warm earthy color palette.
```

#### 2. Happy (기쁨)
```
Wide smile, eyes closed in joy, one hand raised in celebration.
Expression: proud, excited, encouraging.
Bright golden lighting, sparkle effects optional.
```

#### 3. Thinking (생각)
```
Hand on chin, looking up slightly, contemplative expression.
Expression: curious, helpful, pondering.
Subtle blue tint, thought bubble optional.
```

#### 4. Worried (걱정)
```
Slight frown, scratching head, concerned look.
Expression: empathetic, supportive (not sad).
Warm but muted colors, soft expression.
```

### 파일 위치
```
public/
└── images/
    └── grandpa/
        ├── normal.png
        ├── happy.png
        ├── thinking.png
        └── worried.png
```

### 작업 항목
- [ ] 이미지 생성 (Midjourney, DALL-E, 또는 Stable Diffusion)
- [ ] 128x128 크기로 리사이즈
- [ ] 배경 투명화 처리
- [ ] public/images/grandpa/ 폴더에 저장
- [ ] GrandpaAvatar 컴포넌트에서 이미지 경로 연결

---

## 3.5D: 환경 설정

### 1. 환경 변수

**파일**: `.env.local` (gitignore됨)

```env
VITE_OPENAI_API_KEY=sk-...
```

### 2. 환경 변수 검증

**파일**: `src/services/openai.ts`

```typescript
const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!apiKey) {
  console.warn('OpenAI API key not found. AI features will be disabled.');
}
```

### 3. 프로덕션 고려사항

```
⚠️ 브라우저에서 직접 API 호출은 보안 위험
→ 프로덕션에서는 백엔드 프록시 구현 권장

옵션 A: Vercel Edge Functions
옵션 B: Cloudflare Workers
옵션 C: 자체 Node.js 서버
```

---

## 구현 순서 권장

```
3.5A (시스템 통합)
    ↓
3.5B (Pyodide API)
    ↓
3.5C (NPC 이미지) ← 병렬 진행 가능
    ↓
3.5D (환경 설정)
    ↓
Phase 4 (UI Polish)
```

---

## 테스트 체크리스트

### 기능 테스트
- [ ] 게임 시작 → 첫 미션 로드
- [ ] 코드 실행 → 목표 검증
- [ ] 목표 완료 → 성공 모달
- [ ] 다음 미션 → 진행
- [ ] 힌트 요청 → 표시
- [ ] Q&A 질문 → 답변

### 미션별 테스트
- [ ] ch1_01: plant(0,0,'carrot') 실행
- [ ] ch1_02: water + tick 순차 실행
- [ ] ch1_03: 전체 성장 사이클
- [ ] ch1_04: 변수 사용
- [ ] ch1_05: if 문으로 조건부 수확
- [ ] ch1_06: for 반복문
- [ ] ch1_07: 중첩 반복문
- [ ] ch1_08: 함수 정의

### 에러 처리 테스트
- [ ] 문법 에러 → NPC 걱정 표정 + 힌트
- [ ] 런타임 에러 → 친절한 설명
- [ ] API 키 없음 → 로컬 폴백

---

## 완료 조건

Phase 3.5 완료 시:
1. ✅ 8개 미션 모두 플레이 가능
2. ✅ NPC가 상황에 맞는 대화 표시
3. ✅ Q&A 기능 동작
4. ✅ 코드 분석 피드백 제공
5. ✅ 빌드 및 타입 체크 통과
