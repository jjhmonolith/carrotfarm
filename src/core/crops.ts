import type { CropDefinition, CropType } from '../types';

export const CROPS: Record<CropType, CropDefinition> = {
  carrot: {
    id: 'carrot',
    name: '당근',
    maxStage: 3,
    waterPerStage: 1,
    ticksPerStage: 1,
    emoji: '🥕',
    color: '#E07A3F',
  },
  potato: {
    id: 'potato',
    name: '감자',
    maxStage: 4,
    waterPerStage: 1,
    ticksPerStage: 2,
    emoji: '🥔',
    color: '#C4A35A',
  },
  corn: {
    id: 'corn',
    name: '옥수수',
    maxStage: 5,
    waterPerStage: 2,
    ticksPerStage: 2,
    emoji: '🌽',
    color: '#F4D03F',
  },
};

export function getCropDefinition(cropType: CropType): CropDefinition {
  return CROPS[cropType];
}

export function getCropEmoji(cropType: CropType, stage: number, maxStage: number): string {
  if (stage === 0) return '🌱';
  if (stage < maxStage) return '🌿';
  return CROPS[cropType].emoji;
}
