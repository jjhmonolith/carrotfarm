/**
 * Pyodide Web Worker
 * 별도 스레드에서 Python 코드를 실행하여 무한 루프로부터 메인 스레드를 보호합니다.
 */

/// <reference lib="webworker" />

declare const self: DedicatedWorkerGlobalScope;
declare function importScripts(...urls: string[]): void;

// Worker 메시지 타입
export interface WorkerInMessage {
  type: 'init' | 'run' | 'sync_farm';
  code?: string;
  timeout?: number;
  farmState?: FarmStateForWorker;
}

// Farm state for worker (simplified)
export interface CellStateForWorker {
  state: 'empty' | 'planted' | 'growing' | 'ready';
  crop: string | null;
  growth: number;
  water: number;
}

export interface FarmStateForWorker {
  cells: CellStateForWorker[][];
  width: number;
  height: number;
}

export interface WorkerOutMessage {
  type: 'ready' | 'output' | 'error' | 'complete' | 'timeout' | 'api_call';
  message?: string;
  apiCall?: {
    type: 'plant' | 'water' | 'harvest' | 'tick' | 'print';
    args: unknown[];
  };
}

// Pyodide 인스턴스 타입 (간략화)
interface PyodideInterface {
  runPythonAsync: (code: string) => Promise<unknown>;
  globals: {
    set: (name: string, value: unknown) => void;
    get: (name: string) => unknown;
  };
}

let pyodide: PyodideInterface | null = null;
let isRunning = false;
let currentTimeoutId: ReturnType<typeof setTimeout> | null = null;
let farmCache: FarmStateForWorker | null = null;

/**
 * 메시지 전송 헬퍼
 */
function postMessage(message: WorkerOutMessage) {
  self.postMessage(message);
}

/**
 * Pyodide 초기화
 */
async function initPyodide() {
  try {
    // Pyodide 스크립트 로드
    importScripts('https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js');

    // @ts-expect-error - Pyodide는 전역으로 로드됨
    pyodide = await loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/',
    });

    if (!pyodide) {
      throw new Error('Pyodide 초기화 실패');
    }

    // API 함수들을 Worker에서 메인 스레드로 호출하도록 설정
    pyodide.globals.set('_js_plant', (x: number, y: number, crop: string) => {
      postMessage({
        type: 'api_call',
        apiCall: { type: 'plant', args: [x, y, crop] },
      });
    });

    pyodide.globals.set('_js_water', (x: number, y: number) => {
      postMessage({
        type: 'api_call',
        apiCall: { type: 'water', args: [x, y] },
      });
    });

    pyodide.globals.set('_js_harvest', (x: number, y: number) => {
      postMessage({
        type: 'api_call',
        apiCall: { type: 'harvest', args: [x, y] },
      });
    });

    pyodide.globals.set('_js_tick', (count: number) => {
      postMessage({
        type: 'api_call',
        apiCall: { type: 'tick', args: [count] },
      });
    });

    pyodide.globals.set('_js_print', (text: string) => {
      postMessage({
        type: 'api_call',
        apiCall: { type: 'print', args: [String(text)] },
      });
    });

    // get_cell용 JavaScript 함수 - farm 캐시에서 셀 정보 반환
    pyodide.globals.set('_js_get_cell', (x: number, y: number) => {
      if (!farmCache) {
        return JSON.stringify({ state: 'empty', crop: null, growth: 0, water: 0 });
      }
      if (x < 0 || x >= farmCache.width || y < 0 || y >= farmCache.height) {
        return JSON.stringify({ state: 'empty', crop: null, growth: 0, water: 0 });
      }
      const cell = farmCache.cells[y][x];
      return JSON.stringify(cell);
    });

    // Python 래퍼 함수 정의
    await pyodide.runPythonAsync(`
import sys
from io import StringIO

# 출력 캡처
class OutputCapture:
    def write(self, text):
        if text.strip():
            _js_print(text)
    def flush(self):
        pass

sys.stdout = OutputCapture()
sys.stderr = OutputCapture()

# 농장 API 함수들
def plant(x, y, crop):
    """작물을 심습니다. crop: 'carrot', 'potato', 'corn'"""
    _js_plant(int(x), int(y), str(crop))

def water(x, y):
    """물을 줍니다."""
    _js_water(int(x), int(y))

def harvest(x, y):
    """작물을 수확합니다."""
    _js_harvest(int(x), int(y))

def tick(n=1):
    """n틱 시간을 경과시킵니다."""
    _js_tick(int(n))

import json

def get_cell(x, y):
    """셀 정보를 가져옵니다.

    Returns:
        dict: {
            'state': 'empty' | 'planted' | 'growing' | 'ready',
            'crop': 'carrot' | 'potato' | 'corn' | None,
            'growth': int (0-100),
            'water': int (0-100)
        }

    Example:
        cell = get_cell(0, 0)
        if cell['state'] == 'ready':
            harvest(0, 0)
    """
    result = _js_get_cell(int(x), int(y))
    return json.loads(result)
    `);

    postMessage({ type: 'ready' });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    postMessage({ type: 'error', message: `Pyodide 초기화 실패: ${errorMessage}` });
  }
}

/**
 * 코드 실행 (타임아웃 포함)
 */
async function runCode(code: string, timeout: number) {
  if (!pyodide) {
    postMessage({ type: 'error', message: 'Pyodide가 초기화되지 않았습니다.' });
    return;
  }

  if (isRunning) {
    postMessage({ type: 'error', message: '이미 코드가 실행 중입니다.' });
    return;
  }

  isRunning = true;

  // 타임아웃 설정
  currentTimeoutId = setTimeout(() => {
    if (isRunning) {
      isRunning = false;
      postMessage({
        type: 'timeout',
        message: `코드 실행 시간이 ${timeout / 1000}초를 초과했습니다. 무한 루프가 있는지 확인해보세요.`,
      });
      // Worker를 종료하고 새로 시작해야 함 (Pyodide에서 실행 중단 불가)
      self.close();
    }
  }, timeout);

  try {
    await pyodide.runPythonAsync(code);
    if (currentTimeoutId) {
      clearTimeout(currentTimeoutId);
      currentTimeoutId = null;
    }
    isRunning = false;
    postMessage({ type: 'complete' });
  } catch (error) {
    if (currentTimeoutId) {
      clearTimeout(currentTimeoutId);
      currentTimeoutId = null;
    }
    isRunning = false;
    const errorMessage = error instanceof Error ? error.message : String(error);
    postMessage({ type: 'error', message: errorMessage });
  }
}

/**
 * 메시지 핸들러
 */
self.onmessage = async (event: MessageEvent<WorkerInMessage>) => {
  const { type, code, timeout, farmState } = event.data;

  switch (type) {
    case 'init':
      await initPyodide();
      break;
    case 'run':
      if (code) {
        await runCode(code, timeout || 5000);
      }
      break;
    case 'sync_farm':
      if (farmState) {
        farmCache = farmState;
      }
      break;
  }
};
