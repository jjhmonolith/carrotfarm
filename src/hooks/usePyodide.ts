import { useState, useEffect, useCallback, useRef } from 'react';
import type { CropType, FarmGrid } from '../types';
import { translateError, formatErrorForConsole } from '../utils/errorTranslator';
import type { WorkerInMessage, WorkerOutMessage, FarmStateForWorker, CellStateForWorker } from '../workers/pyodideWorker';

/**
 * Farm 상태를 Worker용 형식으로 변환
 */
function convertFarmToWorkerFormat(farm: FarmGrid): FarmStateForWorker {
  const cells: CellStateForWorker[][] = farm.map(row =>
    row.map(cell => ({
      state: cell.state,
      crop: cell.cropType,
      growth: cell.growthStage,
      water: cell.waterLevel,
    }))
  );

  return {
    cells,
    width: farm[0]?.length ?? 0,
    height: farm.length,
  };
}

interface UsePyodideOptions {
  onPlant: (x: number, y: number, cropType: CropType) => void;
  onWater: (x: number, y: number) => void;
  onHarvest: (x: number, y: number) => void;
  onTick: (count: number) => void;
  onOutput: (text: string) => void;
  onError: (error: string) => void;
}

const DEFAULT_TIMEOUT = 5000; // 5초

export function usePyodide(options: UsePyodideOptions) {
  const [isLoading, setIsLoading] = useState(true);
  const [isReady, setIsReady] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const optionsRef = useRef(options);

  // 옵션 최신 상태 유지
  useEffect(() => {
    optionsRef.current = options;
  }, [options]);

  // Worker 메시지 핸들러
  const handleWorkerMessage = useCallback((event: MessageEvent<WorkerOutMessage>) => {
    const { type, message, apiCall } = event.data;

    switch (type) {
      case 'ready':
        setIsReady(true);
        setIsLoading(false);
        optionsRef.current.onOutput('농장 API가 준비되었습니다!');
        optionsRef.current.onOutput('사용 가능한 함수: plant(x, y, crop), water(x, y), harvest(x, y), tick(n)');
        break;

      case 'api_call':
        if (apiCall) {
          switch (apiCall.type) {
            case 'plant':
              optionsRef.current.onPlant(
                apiCall.args[0] as number,
                apiCall.args[1] as number,
                apiCall.args[2] as CropType
              );
              break;
            case 'water':
              optionsRef.current.onWater(
                apiCall.args[0] as number,
                apiCall.args[1] as number
              );
              break;
            case 'harvest':
              optionsRef.current.onHarvest(
                apiCall.args[0] as number,
                apiCall.args[1] as number
              );
              break;
            case 'tick':
              optionsRef.current.onTick(apiCall.args[0] as number);
              break;
            case 'print':
              optionsRef.current.onOutput(String(apiCall.args[0]));
              break;
          }
        }
        break;

      case 'complete':
        setIsRunning(false);
        break;

      case 'error':
        setIsRunning(false);
        if (message) {
          const translatedError = translateError(message);
          optionsRef.current.onError(formatErrorForConsole(translatedError));
        }
        break;

      case 'timeout':
        setIsRunning(false);
        optionsRef.current.onError(
          `[시간 초과] ${message}\nwhile True: 같은 무한 루프가 있는지 확인하세요.`
        );
        // Worker 재생성 (타임아웃 시 Worker가 종료됨)
        workerRef.current = null;
        createAndInitWorker();
        break;
    }
  }, []);

  // Worker 에러 핸들러
  const handleWorkerError = useCallback((error: ErrorEvent) => {
    console.error('Worker error:', error);
    setIsRunning(false);
    setIsLoading(false);
    optionsRef.current.onError('Python 엔진에서 오류가 발생했습니다. 페이지를 새로고침해주세요.');
  }, []);

  // Worker 생성 및 초기화
  const createAndInitWorker = useCallback(() => {
    setIsLoading(true);
    setIsReady(false);

    try {
      const worker = new Worker(
        new URL('../workers/pyodideWorker.ts', import.meta.url),
        { type: 'module' }
      );

      worker.onmessage = handleWorkerMessage;
      worker.onerror = handleWorkerError;

      workerRef.current = worker;
      worker.postMessage({ type: 'init' } as WorkerInMessage);
    } catch (error) {
      console.error('Worker 생성 실패:', error);
      setIsLoading(false);
      optionsRef.current.onError('Python 엔진을 시작할 수 없습니다.');
    }
  }, [handleWorkerMessage, handleWorkerError]);

  // 초기화
  useEffect(() => {
    createAndInitWorker();

    return () => {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }
    };
  }, [createAndInitWorker]);

  // Farm 상태 동기화
  const syncFarm = useCallback((farm: FarmGrid) => {
    if (!workerRef.current) return;
    const farmState = convertFarmToWorkerFormat(farm);
    workerRef.current.postMessage({ type: 'sync_farm', farmState } as WorkerInMessage);
  }, []);

  // 코드 실행
  const runCode = useCallback(
    (code: string, timeout = DEFAULT_TIMEOUT, farm?: FarmGrid) => {
      if (!workerRef.current) {
        options.onError('Python 엔진이 준비되지 않았습니다. 잠시 기다려주세요.');
        return;
      }

      if (!isReady) {
        options.onError('Python 엔진이 아직 로딩 중입니다. 잠시 기다려주세요.');
        return;
      }

      if (isRunning) {
        options.onError('이미 코드가 실행 중입니다.');
        return;
      }

      // 코드 실행 전 farm 상태 동기화
      if (farm) {
        syncFarm(farm);
      }

      setIsRunning(true);
      workerRef.current.postMessage({ type: 'run', code, timeout } as WorkerInMessage);
    },
    [isReady, isRunning, options, syncFarm]
  );

  // 실행 취소
  const cancelExecution = useCallback(() => {
    if (workerRef.current && isRunning) {
      workerRef.current.terminate();
      workerRef.current = null;
      setIsRunning(false);
      options.onOutput('실행이 취소되었습니다.');
      createAndInitWorker(); // Worker 재생성
    }
  }, [isRunning, options, createAndInitWorker]);

  return {
    isLoading,
    isReady,
    isRunning,
    runCode,
    syncFarm,
    cancelExecution,
  };
}
