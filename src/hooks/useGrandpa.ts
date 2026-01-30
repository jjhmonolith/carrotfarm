/**
 * useGrandpa Hook
 * NPC(할아버지) 대화 시스템을 관리합니다.
 */

import { useState, useCallback } from 'react';
import type { Dialog, DialogTrigger, DialogContext, Expression } from '../types';
import {
  getDialogForTrigger,
  getDialogSequence,
  getFarmHint,
  getNpcInfo,
  createDefaultContext,
} from '../core/npc/DialogEngine';

export interface UseGrandpaReturn {
  // 상태
  currentDialog: Dialog | null;
  expression: Expression;
  isThinking: boolean;
  dialogHistory: Dialog[];
  npcName: string;

  // 액션
  triggerDialog: (
    trigger: DialogTrigger,
    context?: DialogContext,
    missionId?: string,
    errorType?: string
  ) => void;
  setExpression: (expression: Expression) => void;
  clearDialog: () => void;

  // 특수 트리거
  showWelcome: () => void;
  showMissionStart: (missionId: string, missionTitle: string) => void;
  showSuccess: (missionId: string, missionTitle: string) => void;
  showError: (errorType: string, errorMessage?: string) => void;
  showHint: (hintText: string) => void;
  showFarmHint: (hintType: string) => void;
}

export function useGrandpa(): UseGrandpaReturn {
  const [currentDialog, setCurrentDialog] = useState<Dialog | null>(null);
  const [expression, setExpression] = useState<Expression>('normal');
  const [isThinking] = useState(false);
  const [dialogHistory, setDialogHistory] = useState<Dialog[]>([]);

  const npcInfo = getNpcInfo();

  // 대화 트리거
  const triggerDialog = useCallback(
    (
      trigger: DialogTrigger,
      context?: DialogContext,
      missionId?: string,
      errorType?: string
    ) => {
      const dialog = getDialogForTrigger(trigger, context, missionId, errorType);

      if (dialog) {
        setCurrentDialog(dialog);
        setExpression(dialog.expression);
        setDialogHistory((prev) => [...prev, dialog]);
      }
    },
    []
  );

  // 대화 지우기
  const clearDialog = useCallback(() => {
    setCurrentDialog(null);
    setExpression('normal');
  }, []);

  // 환영 메시지
  const showWelcome = useCallback(() => {
    const dialogs = getDialogSequence('game_start');
    if (dialogs.length > 0) {
      // 첫 번째 대화만 표시 (순차적으로 표시하려면 추가 로직 필요)
      const dialog = dialogs[0];
      setCurrentDialog(dialog);
      setExpression(dialog.expression);
      setDialogHistory((prev) => [...prev, dialog]);
    }
  }, []);

  // 미션 시작 메시지
  const showMissionStart = useCallback((missionId: string, missionTitle: string) => {
    const context: DialogContext = {
      ...createDefaultContext(),
      missionTitle,
      missionId,
    };
    const dialog = getDialogForTrigger('mission_start', context, missionId);

    if (dialog) {
      setCurrentDialog(dialog);
      setExpression(dialog.expression);
      setDialogHistory((prev) => [...prev, dialog]);
    }
  }, []);

  // 성공 메시지
  const showSuccess = useCallback((missionId: string, missionTitle: string) => {
    const context: DialogContext = {
      ...createDefaultContext(),
      missionTitle,
      missionId,
    };
    const dialog = getDialogForTrigger('mission_success', context, missionId);

    if (dialog) {
      setCurrentDialog(dialog);
      setExpression('happy');
      setDialogHistory((prev) => [...prev, dialog]);
    }
  }, []);

  // 에러 메시지
  const showError = useCallback((errorType: string, errorMessage?: string) => {
    const context: DialogContext = {
      ...createDefaultContext(),
      errorType,
      errorMessage,
    };
    const dialog = getDialogForTrigger('code_error', context, undefined, errorType);

    if (dialog) {
      setCurrentDialog(dialog);
      setExpression('worried');
      setDialogHistory((prev) => [...prev, dialog]);
    }
  }, []);

  // 힌트 표시
  const showHint = useCallback((hintText: string) => {
    const dialog: Dialog = {
      id: `hint_${Date.now()}`,
      type: 'hint',
      text: hintText,
      expression: 'thinking',
      trigger: 'hint_requested',
    };

    setCurrentDialog(dialog);
    setExpression('thinking');
    setDialogHistory((prev) => [...prev, dialog]);
  }, []);

  // 농장 힌트 표시
  const showFarmHint = useCallback((hintType: string) => {
    const hintText = getFarmHint(hintType as Parameters<typeof getFarmHint>[0]);

    const dialog: Dialog = {
      id: `farm_hint_${Date.now()}`,
      type: 'hint',
      text: hintText,
      expression: 'thinking',
      trigger: 'hint_requested',
    };

    setCurrentDialog(dialog);
    setExpression('thinking');
    setDialogHistory((prev) => [...prev, dialog]);
  }, []);

  return {
    // 상태
    currentDialog,
    expression,
    isThinking,
    dialogHistory,
    npcName: npcInfo.name,

    // 액션
    triggerDialog,
    setExpression,
    clearDialog,

    // 특수 트리거
    showWelcome,
    showMissionStart,
    showSuccess,
    showError,
    showHint,
    showFarmHint,
  };
}

export default useGrandpa;
