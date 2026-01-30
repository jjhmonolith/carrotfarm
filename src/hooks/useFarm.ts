import { useState, useCallback } from 'react';
import type { FarmGrid, CropType, ConsoleMessage, ActionResult } from '../types';
import { createFarm, plant, water, harvest, tick, cloneFarm } from '../core/farm';
import { saveFarm, loadFarm, hasSaveData, clearSaveData } from '../core/storage';

function createMessage(type: ConsoleMessage['type'], text: string): ConsoleMessage {
  return {
    id: crypto.randomUUID(),
    type,
    text,
    timestamp: new Date(),
  };
}

export function useFarm() {
  const [farm, setFarm] = useState<FarmGrid>(() => createFarm());
  const [messages, setMessages] = useState<ConsoleMessage[]>([]);
  const [currentTick, setCurrentTick] = useState(0);
  const [selectedCell, setSelectedCell] = useState<{ x: number; y: number } | null>(null);
  const [inventory, setInventory] = useState<Record<CropType, number>>({
    carrot: 0,
    potato: 0,
    corn: 0,
  });
  const [harvestCount, setHarvestCount] = useState<Record<CropType, number>>({
    carrot: 0,
    potato: 0,
    corn: 0,
  });
  const [plantCount, setPlantCount] = useState<Record<CropType, number>>({
    carrot: 0,
    potato: 0,
    corn: 0,
  });

  const addMessage = useCallback((result: ActionResult, type?: ConsoleMessage['type']) => {
    const msgType = type ?? (result.success ? 'success' : 'error');
    setMessages(prev => [...prev, createMessage(msgType, result.message)]);
  }, []);

  const log = useCallback((text: string, type: ConsoleMessage['type'] = 'info') => {
    setMessages(prev => [...prev, createMessage(type, text)]);
  }, []);

  const doPlant = useCallback((x: number, y: number, cropType: CropType) => {
    setFarm(prev => {
      const newFarm = cloneFarm(prev);
      const result = plant(newFarm, x, y, cropType);
      addMessage(result);
      if (result.success) {
        setPlantCount(count => ({
          ...count,
          [cropType]: count[cropType] + 1,
        }));
        return newFarm;
      }
      return prev;
    });
  }, [addMessage]);

  const doWater = useCallback((x: number, y: number) => {
    setFarm(prev => {
      const newFarm = cloneFarm(prev);
      const result = water(newFarm, x, y);
      addMessage(result);
      return result.success ? newFarm : prev;
    });
  }, [addMessage]);

  const doHarvest = useCallback((x: number, y: number) => {
    setFarm(prev => {
      const newFarm = cloneFarm(prev);
      const cell = newFarm[y][x];
      const cropType = cell.cropType;
      const result = harvest(newFarm, x, y);
      addMessage(result);

      if (result.success && cropType) {
        setInventory(inv => ({
          ...inv,
          [cropType]: inv[cropType] + 1,
        }));
        setHarvestCount(count => ({
          ...count,
          [cropType]: count[cropType] + 1,
        }));
      }

      return result.success ? newFarm : prev;
    });
  }, [addMessage]);

  const doTick = useCallback((count: number = 1) => {
    setFarm(prev => {
      const newFarm = cloneFarm(prev);
      const result = tick(newFarm, count);
      addMessage(result, 'info');
      setCurrentTick(t => t + count);
      return newFarm;
    });
  }, [addMessage]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  const resetFarm = useCallback((initialState?: FarmGrid) => {
    setFarm(initialState ?? createFarm());
    setCurrentTick(0);
    setInventory({ carrot: 0, potato: 0, corn: 0 });
    setHarvestCount({ carrot: 0, potato: 0, corn: 0 });
    setPlantCount({ carrot: 0, potato: 0, corn: 0 });
    setMessages([createMessage('info', '농장이 초기화되었습니다.')]);
  }, []);

  const save = useCallback(() => {
    const success = saveFarm(farm, inventory, currentTick);
    if (success) {
      log('게임이 저장되었습니다.', 'success');
    } else {
      log('저장에 실패했습니다.', 'error');
    }
    return success;
  }, [farm, inventory, currentTick, log]);

  const load = useCallback(() => {
    const saveData = loadFarm();
    if (saveData) {
      setFarm(saveData.farm);
      setInventory(saveData.inventory);
      setCurrentTick(saveData.currentTick);
      log(`게임을 불러왔습니다. (저장 시간: ${new Date(saveData.savedAt).toLocaleString()})`, 'success');
      return true;
    } else {
      log('저장된 데이터가 없습니다.', 'error');
      return false;
    }
  }, [log]);

  const checkSaveExists = useCallback(() => {
    return hasSaveData();
  }, []);

  const deleteSave = useCallback(() => {
    clearSaveData();
    log('저장 데이터가 삭제되었습니다.', 'info');
  }, [log]);

  return {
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
    save,
    load,
    checkSaveExists,
    deleteSave,
  };
}
