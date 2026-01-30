import { useCallback, useEffect, useRef, useState } from 'react';
import { FarmGrid } from './components/FarmGrid/FarmGrid';
import { MissionPanel } from './components/Panels/MissionPanel';
import { ConsolePanel } from './components/Panels/ConsolePanel';
import { CodeEditor } from './components/CodeEditor/CodeEditor';
import { ActionBar } from './components/ActionBar';
import { SuccessModal } from './components/Mission/SuccessModal';
import { ChatFAB } from './components/Chat/ChatFAB';
import { InventoryDisplay } from './components/UI/InventoryDisplay';
import { GameBadge } from './components/UI/GameBadge';
import { useFarm } from './hooks/useFarm';
import { usePyodide } from './hooks/usePyodide';
import { useMission } from './hooks/useMission';
import { useGrandpa } from './hooks/useGrandpa';
import { useQA } from './hooks/useQA';
import { useAudio } from './hooks/useAudio';
import type { CropType } from './types';

function App() {
  const {
    farm,
    messages,
    currentTick,
    selectedCell,
    inventory,
    harvestCount,
    plantCount,
    setSelectedCell,
    doPlant,
    doWater,
    doHarvest,
    doTick,
    log,
    clearMessages,
    resetFarm,
  } = useFarm();

  // Phase 3: Mission System
  const mission = useMission();

  // Phase 3: NPC System
  const grandpa = useGrandpa();
  const qa = useQA();

  // Phase 4: Audio System
  const audio = useAudio();

  // 초기화 완료 추적
  const isInitialized = useRef(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const prevMissionId = useRef<string | null>(null);

  // 모바일 탭 상태
  const [activeTab, setActiveTab] = useState<'farm' | 'code'>('farm');

  // 게임 초기화: 첫 미션 로드 + 환영 메시지
  useEffect(() => {
    if (!isInitialized.current) {
      isInitialized.current = true;
      mission.startFirstMission();
      grandpa.showWelcome();
    }
  }, [mission, grandpa]);

  // 미션 변경 시: 농장 초기화 + 시작 메시지
  useEffect(() => {
    if (mission.currentMission && mission.currentMission.id !== prevMissionId.current) {
      prevMissionId.current = mission.currentMission.id;

      // 농장 초기 상태 적용
      const initialState = mission.getInitialFarmState();
      if (initialState) {
        resetFarm(initialState);
      } else {
        resetFarm();
      }

      // 미션 시작 대화 표시
      if (mission.isActive) {
        grandpa.showMissionStart(mission.currentMission.id, mission.currentMission.title);
      }
    }
  }, [mission.currentMission, mission.isActive, mission, grandpa, resetFarm]);

  // 미션 완료 시: 성공 모달 표시 + 축하 메시지 + 성공 사운드
  useEffect(() => {
    if (mission.isCompleted && mission.currentMission) {
      setShowSuccessModal(true);
      grandpa.showSuccess(mission.currentMission.id, mission.currentMission.title);
      audio.play('success');
    }
  }, [mission.isCompleted, mission.currentMission, grandpa, audio]);

  // 성공 모달 핸들러
  const handleNextMission = useCallback(() => {
    setShowSuccessModal(false);
    mission.nextMission();
  }, [mission]);

  const handleReplayMission = useCallback(() => {
    setShowSuccessModal(false);
    mission.resetMission();
    const initialState = mission.getInitialFarmState();
    if (initialState) {
      resetFarm(initialState);
    } else {
      resetFarm();
    }
  }, [mission, resetFarm]);

  const handlePlant = useCallback((x: number, y: number, cropType: CropType) => {
    doPlant(x, y, cropType);
    audio.play('plant');
  }, [doPlant, audio]);

  const handleWater = useCallback((x: number, y: number) => {
    doWater(x, y);
    audio.play('water');
  }, [doWater, audio]);

  const handleHarvest = useCallback((x: number, y: number) => {
    doHarvest(x, y);
    audio.play('harvest');
  }, [doHarvest, audio]);

  const handleTick = useCallback((count: number) => {
    doTick(count);
  }, [doTick]);

  const handleOutput = useCallback((text: string) => {
    log(text, 'output');
  }, [log]);

  const handleError = useCallback((error: string) => {
    log(error, 'error');
    // NPC 에러 반응
    grandpa.showError('syntax', error);
    audio.play('error');
  }, [log, grandpa, audio]);

  const { isLoading, isReady, isRunning, runCode, cancelExecution } = usePyodide({
    onPlant: handlePlant,
    onWater: handleWater,
    onHarvest: handleHarvest,
    onTick: handleTick,
    onOutput: handleOutput,
    onError: handleError,
  });

  const handleCellClick = (x: number, y: number) => {
    setSelectedCell({ x, y });
  };

  const handlePlantAction = (cropType: CropType) => {
    if (selectedCell) {
      doPlant(selectedCell.x, selectedCell.y, cropType);
    }
  };

  const handleWaterAction = () => {
    if (selectedCell) {
      doWater(selectedCell.x, selectedCell.y);
    }
  };

  const handleHarvestAction = () => {
    if (selectedCell) {
      doHarvest(selectedCell.x, selectedCell.y);
    }
  };

  const handleRunCode = async (code: string) => {
    log('코드 실행 중...', 'info');
    // farm 상태를 전달하여 get_cell() API가 작동하도록 함
    await runCode(code, 5000, farm);
    log('코드 실행 완료', 'info');

    // 코드 실행 후 목표 검증
    if (mission.currentMission && mission.isActive) {
      await mission.checkObjectives(farm, inventory, harvestCount, plantCount, code);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-100 to-farm-bg">
      {/* 게임 스타일 헤더 */}
      <header className="bg-gradient-to-r from-orange-400 via-amber-400 to-orange-400 border-b-4 border-game-wood shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          {/* 로고 */}
          <h1 className="text-2xl md:text-3xl font-bold text-white drop-shadow-[2px_2px_0_#6B3410] flex items-center gap-2">
            <span className="text-3xl md:text-4xl animate-bounce">🥕</span>
            <span className="hidden sm:inline">당근 농장</span>
            <span className="bg-green-500 px-2 py-0.5 text-sm rounded-lg border-2 border-green-700 ml-1">
              Python
            </span>
          </h1>

          {/* 상태 표시 */}
          <div className="flex items-center gap-2 md:gap-4">
            <GameBadge icon="⏰" text={`틱: ${currentTick}`} />
            {!isReady && (
              <span className="text-xs text-white bg-orange-600 px-2 py-1 rounded">
                {isLoading ? '로딩...' : '오류'}
              </span>
            )}
            <button
              onClick={audio.toggle}
              className="game-button p-2 rounded-lg"
              title={audio.isEnabled ? '사운드 끄기' : '사운드 켜기'}
            >
              {audio.isEnabled ? '🔊' : '🔇'}
            </button>
          </div>
        </div>
      </header>

      {/* 모바일 탭 네비게이션 */}
      <div className="lg:hidden tab-nav">
        <button
          className={`tab-button ${activeTab === 'farm' ? 'active' : ''}`}
          onClick={() => setActiveTab('farm')}
        >
          🌱 농장
        </button>
        <button
          className={`tab-button ${activeTab === 'code' ? 'active' : ''}`}
          onClick={() => setActiveTab('code')}
        >
          💻 코딩
        </button>
      </div>

      {/* 메인 레이아웃 - 2열 구조 */}
      <main className="max-w-7xl mx-auto p-4">
        <div className="grid grid-cols-1 lg:grid-cols-[45%_55%] gap-4">
          {/* 좌측: 농장 영역 */}
          <div className={`space-y-4 ${activeTab !== 'farm' ? 'hidden lg:block' : ''}`}>
            {/* 농장 그리드 */}
            <div className="wood-frame p-4">
              <FarmGrid
                farm={farm}
                selectedCell={selectedCell}
                onCellClick={handleCellClick}
              />
            </div>

            {/* 액션바 */}
            <ActionBar
              selectedCell={selectedCell}
              onPlant={handlePlantAction}
              onWater={handleWaterAction}
              onHarvest={handleHarvestAction}
              onTick={() => doTick(1)}
              onReset={resetFarm}
            />

            {/* 인벤토리 */}
            <InventoryDisplay inventory={inventory} />
          </div>

          {/* 우측: 미션 + 코드 + 콘솔 */}
          <div className={`space-y-4 ${activeTab !== 'code' ? 'hidden lg:block' : ''}`}>
            {/* 미션 패널 */}
            <MissionPanel
              currentTick={currentTick}
              inventory={inventory}
              mission={mission}
            />

            {/* 코드 에디터 */}
            <div className="h-[280px]">
              <CodeEditor
                onRunCode={handleRunCode}
                onCancelExecution={cancelExecution}
                isLoading={isLoading || !isReady}
                isRunning={isRunning}
              />
            </div>

            {/* 콘솔 패널 */}
            <div className="h-[200px]">
              <ConsolePanel
                messages={messages}
                onClear={clearMessages}
              />
            </div>
          </div>
        </div>
      </main>

      {/* 푸터 */}
      <footer className="text-center py-4 text-sm text-amber-700">
        <p>🌱 CarrotFarm - Python 학습을 위한 교육용 게임</p>
      </footer>

      {/* FAB 채팅 (할아버지) */}
      <ChatFAB grandpa={grandpa} qa={qa} />

      {/* 성공 모달 */}
      {mission.currentMission && (
        <SuccessModal
          mission={mission.currentMission}
          onNext={handleNextMission}
          onReplay={handleReplayMission}
          isOpen={showSuccessModal}
        />
      )}
    </div>
  );
}

export default App;
