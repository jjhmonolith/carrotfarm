// 작물 타입
export type CropType = 'carrot' | 'potato' | 'corn';

// 셀 상태
export type CellState = 'empty' | 'planted' | 'growing' | 'ready';

// 셀 데이터
export interface Cell {
  x: number;
  y: number;
  state: CellState;
  cropType: CropType | null;
  growthStage: number;
  waterLevel: number;
  maxStage: number;
}

// 농장 그리드
export type FarmGrid = Cell[][];

// 작물 정의
export interface CropDefinition {
  id: CropType;
  name: string;
  maxStage: number;
  waterPerStage: number;
  ticksPerStage: number;
  emoji: string;
  color: string;
}

// 액션 결과
export interface ActionResult {
  success: boolean;
  message: string;
  reason?: string;
}

// 미션 정의 (Phase 3 확장)
export interface Mission {
  id: string;
  chapter: number;
  order: number;
  title: string;
  story: string;
  learningGoal: string;
  allowedApi?: string[];
  startState?: MissionStartState;
  objectives: MissionObjective[];
  hints: string[];
  starterCode?: string;
  solution?: string;
  successMessage: string;
  failMessage: string;
}

export interface MissionStartState {
  farm: (MissionCellState | null)[][];
  inventory?: Record<CropType, number>;
  tick?: number;
}

export interface MissionCellState {
  crop: CropType;
  stage: number;
  water?: number;
}

// 목표 타입
export type ObjectiveType =
  | 'harvest_count'
  | 'plant_count'
  | 'cell_state'
  | 'pattern'
  | 'code_constraint'
  | 'no_errors'
  | 'inventory_count';

// 코드 제약 조건
export type CodeConstraint =
  | 'uses_for'
  | 'uses_while'
  | 'uses_if'
  | 'uses_def'
  | 'uses_range'
  | 'uses_variable'
  | 'no_hardcoded_coords';

export interface MissionObjective {
  id: string;
  type: ObjectiveType;
  target?: CropType;
  count?: number;
  position?: { x: number; y: number };
  expectedState?: CellState;
  constraint?: CodeConstraint;
  description: string;
}

// 콘솔 메시지
export interface ConsoleMessage {
  id: string;
  type: 'info' | 'success' | 'error' | 'output';
  text: string;
  timestamp: Date;
}

// NPC 표정 타입
export type Expression = 'normal' | 'happy' | 'thinking' | 'worried';

// 대화 트리거 타입
export type DialogTrigger =
  | 'game_start'
  | 'mission_start'
  | 'code_run'
  | 'code_success'
  | 'code_error'
  | 'mission_success'
  | 'mission_fail'
  | 'hint_requested'
  | 'idle';

// NPC 대화
export interface Dialog {
  id: string;
  type: 'greeting' | 'mission' | 'hint' | 'success' | 'error' | 'feedback';
  text: string;
  expression: Expression;
  trigger?: DialogTrigger;
}

// 대화 컨텍스트 (템플릿 변수용)
export interface DialogContext {
  npcName?: string;
  missionTitle?: string;
  missionId?: string;
  errorType?: string;
  errorMessage?: string;
  suggestion?: string;
  cropName?: string;
  [key: string]: string | undefined;
}

// Q&A 관련 타입
export interface QATopic {
  id: string;
  questionPatterns: string[];
  answer: string;
  example?: string;
  related?: string[];
}

export interface QACategory {
  id: string;
  name: string;
  keywords: string[];
  topics: Record<string, QATopic>;
}

export interface QAKnowledgeBase {
  categories: Record<string, QACategory>;
  fallback: {
    noMatch: string;
    tooVague: string;
  };
}

// Q&A 결과
export interface QAResult {
  found: boolean;
  topic?: QATopic;
  category?: string;
  answer: string;
}

// 목표 상태
export interface ObjectiveStatus {
  objective: MissionObjective;
  isCompleted: boolean;
  progress?: number;
}

// 게임 상태
export interface GameState {
  farm: FarmGrid;
  currentMission: Mission | null;
  missionProgress: MissionProgress;
  messages: ConsoleMessage[];
  currentDialog: Dialog | null;
  dialogHistory: Dialog[];
  inventory: Record<CropType, number>;
  tick: number;
  lastCode?: string;
  lastCodeResult?: CodeExecutionResult;
}

export interface MissionProgress {
  completed: string[];
  current: string | null;
  objectiveStatuses: ObjectiveStatus[];
  hintsRevealed: number;
  attempts: number;
  startedAt?: Date;
  completedAt?: Date;
}

// 코드 실행 결과
export interface CodeExecutionResult {
  success: boolean;
  output: string;
  error?: string;
  executionTime: number;
}

// 코드 분석 결과
export interface CodeAnalysisResult {
  constraints: Record<CodeConstraint, boolean>;
  feedback?: string;
  suggestions?: string[];
}

// OpenAI 응답 타입 (Responses API)
export interface OpenAIResponseOutput {
  type: string;
  content: Array<{
    type: string;
    text: string;
  }>;
}

export interface OpenAIResponse {
  id: string;
  status: string;
  output: OpenAIResponseOutput[];
  usage: {
    input_tokens: number;
    output_tokens: number;
    total_tokens: number;
  };
}
