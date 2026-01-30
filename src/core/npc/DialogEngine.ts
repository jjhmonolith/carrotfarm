/**
 * DialogEngine
 * NPC 대화 시스템을 관리합니다.
 */

import type { Dialog, DialogTrigger, DialogContext, Expression } from '../../types';
import dialogsData from '../../data/npc/dialogs.json';

interface DialogData {
  id: string;
  text: string;
  expression: string;
}

interface DialogsJSON {
  npcInfo: {
    name: string;
    nickname: string;
    personality: string;
  };
  triggers: {
    game_start: DialogData[];
    mission_start: Record<string, DialogData[]>;
    code_success: DialogData[];
    code_error: Record<string, DialogData[]>;
    mission_success: Record<string, DialogData[]>;
    mission_fail: DialogData[];
    hint_requested: DialogData[];
    idle: DialogData[];
  };
  farmHints: Record<string, string>;
}

const dialogs = dialogsData as DialogsJSON;

/**
 * 템플릿 변수를 치환합니다.
 */
function interpolateTemplate(text: string, context: DialogContext): string {
  return text.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return context[key] || match;
  });
}

/**
 * 배열에서 랜덤하게 하나를 선택합니다.
 */
function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

/**
 * DialogData를 Dialog로 변환합니다.
 */
function toDialog(data: DialogData, trigger: DialogTrigger, context: DialogContext): Dialog {
  return {
    id: data.id,
    type: getDialogType(trigger),
    text: interpolateTemplate(data.text, context),
    expression: data.expression as Expression,
    trigger,
  };
}

/**
 * 트리거에 따른 대화 타입을 반환합니다.
 */
function getDialogType(trigger: DialogTrigger): Dialog['type'] {
  switch (trigger) {
    case 'game_start':
      return 'greeting';
    case 'mission_start':
      return 'mission';
    case 'hint_requested':
      return 'hint';
    case 'mission_success':
      return 'success';
    case 'code_error':
    case 'mission_fail':
      return 'error';
    default:
      return 'feedback';
  }
}

/**
 * 기본 컨텍스트를 생성합니다.
 */
export function createDefaultContext(): DialogContext {
  return {
    npcName: dialogs.npcInfo.name,
  };
}

/**
 * 트리거에 맞는 대화를 가져옵니다.
 */
export function getDialogForTrigger(
  trigger: DialogTrigger,
  context: DialogContext = {},
  missionId?: string,
  errorType?: string
): Dialog | null {
  const fullContext = { ...createDefaultContext(), ...context };

  switch (trigger) {
    case 'game_start': {
      const data = pickRandom(dialogs.triggers.game_start);
      return toDialog(data, trigger, fullContext);
    }

    case 'mission_start': {
      const missionDialogs = missionId
        ? dialogs.triggers.mission_start[missionId] || dialogs.triggers.mission_start.default
        : dialogs.triggers.mission_start.default;
      const data = pickRandom(missionDialogs);
      return toDialog(data, trigger, fullContext);
    }

    case 'code_run':
    case 'code_success': {
      const data = pickRandom(dialogs.triggers.code_success || []);
      if (!data) return null;
      return toDialog(data, trigger, fullContext);
    }

    case 'code_error': {
      const errorDialogs = errorType
        ? dialogs.triggers.code_error[errorType] || dialogs.triggers.code_error.default
        : dialogs.triggers.code_error.default;
      const data = pickRandom(errorDialogs);
      return toDialog(data, trigger, fullContext);
    }

    case 'mission_success': {
      const successDialogs = missionId
        ? dialogs.triggers.mission_success[missionId] || dialogs.triggers.mission_success.default
        : dialogs.triggers.mission_success.default;
      const data = pickRandom(successDialogs);
      return toDialog(data, trigger, fullContext);
    }

    case 'mission_fail': {
      const data = pickRandom(dialogs.triggers.mission_fail);
      return toDialog(data, trigger, fullContext);
    }

    case 'hint_requested': {
      const data = pickRandom(dialogs.triggers.hint_requested);
      return toDialog(data, trigger, fullContext);
    }

    case 'idle': {
      const data = pickRandom(dialogs.triggers.idle);
      return toDialog(data, trigger, fullContext);
    }

    default:
      return null;
  }
}

/**
 * 농장 관련 힌트를 가져옵니다.
 */
export function getFarmHint(hintType: keyof typeof dialogs.farmHints): string {
  return dialogs.farmHints[hintType] || dialogs.farmHints.noWater;
}

/**
 * NPC 정보를 가져옵니다.
 */
export function getNpcInfo(): { name: string; nickname: string; personality: string } {
  return dialogs.npcInfo;
}

/**
 * 여러 대화를 순차적으로 가져옵니다 (게임 시작 등)
 */
export function getDialogSequence(
  trigger: DialogTrigger,
  context: DialogContext = {},
  missionId?: string
): Dialog[] {
  const fullContext = { ...createDefaultContext(), ...context };

  if (trigger === 'game_start') {
    return dialogs.triggers.game_start.map((data) =>
      toDialog(data, trigger, fullContext)
    );
  }

  // 기본적으로 단일 대화 반환
  const dialog = getDialogForTrigger(trigger, context, missionId);
  return dialog ? [dialog] : [];
}

export default {
  getDialogForTrigger,
  getDialogSequence,
  getFarmHint,
  getNpcInfo,
  createDefaultContext,
};
