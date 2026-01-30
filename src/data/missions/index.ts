/**
 * 미션 로더
 * JSON 파일에서 미션 데이터를 로드하고 관리합니다.
 */

import type { Mission } from '../../types';

// 미션 JSON 파일들을 직접 import
import ch1_01 from './ch1_01.json';
import ch1_02 from './ch1_02.json';
import ch1_03 from './ch1_03.json';
import ch1_04 from './ch1_04.json';
import ch1_05 from './ch1_05.json';
import ch1_06 from './ch1_06.json';
import ch1_07 from './ch1_07.json';
import ch1_08 from './ch1_08.json';

// 모든 미션 데이터
const allMissions: Mission[] = [
  ch1_01 as unknown as Mission,
  ch1_02 as unknown as Mission,
  ch1_03 as unknown as Mission,
  ch1_04 as unknown as Mission,
  ch1_05 as unknown as Mission,
  ch1_06 as unknown as Mission,
  ch1_07 as unknown as Mission,
  ch1_08 as unknown as Mission,
];

// 미션 ID로 인덱싱된 맵
const missionMap = new Map<string, Mission>(
  allMissions.map((m) => [m.id, m])
);

/**
 * 모든 미션 목록을 반환합니다.
 */
export function getAllMissions(): Mission[] {
  return allMissions;
}

/**
 * 특정 챕터의 미션 목록을 반환합니다.
 */
export function getMissionsByChapter(chapter: number): Mission[] {
  return allMissions
    .filter((m) => m.chapter === chapter)
    .sort((a, b) => a.order - b.order);
}

/**
 * ID로 미션을 찾습니다.
 */
export function getMissionById(id: string): Mission | undefined {
  return missionMap.get(id);
}

/**
 * 첫 번째 미션을 반환합니다.
 */
export function getFirstMission(): Mission {
  return allMissions[0];
}

/**
 * 다음 미션을 반환합니다.
 */
export function getNextMission(currentId: string): Mission | undefined {
  const current = getMissionById(currentId);
  if (!current) return undefined;

  // 같은 챕터에서 다음 순서의 미션 찾기
  const nextInChapter = allMissions.find(
    (m) => m.chapter === current.chapter && m.order === current.order + 1
  );

  if (nextInChapter) return nextInChapter;

  // 다음 챕터의 첫 미션 찾기
  const nextChapterMissions = getMissionsByChapter(current.chapter + 1);
  return nextChapterMissions.length > 0 ? nextChapterMissions[0] : undefined;
}

/**
 * 이전 미션을 반환합니다.
 */
export function getPreviousMission(currentId: string): Mission | undefined {
  const current = getMissionById(currentId);
  if (!current) return undefined;

  // 같은 챕터에서 이전 순서의 미션 찾기
  const prevInChapter = allMissions.find(
    (m) => m.chapter === current.chapter && m.order === current.order - 1
  );

  if (prevInChapter) return prevInChapter;

  // 이전 챕터의 마지막 미션 찾기
  const prevChapterMissions = getMissionsByChapter(current.chapter - 1);
  return prevChapterMissions.length > 0
    ? prevChapterMissions[prevChapterMissions.length - 1]
    : undefined;
}

/**
 * 미션의 진행률을 계산합니다.
 */
export function getMissionProgress(
  completedMissionIds: string[]
): { completed: number; total: number; percentage: number } {
  const completed = completedMissionIds.length;
  const total = allMissions.length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

  return { completed, total, percentage };
}

/**
 * 챕터 정보를 반환합니다.
 */
export function getChapterInfo(): { chapter: number; title: string; missions: number }[] {
  const chapters = new Map<number, number>();

  allMissions.forEach((m) => {
    chapters.set(m.chapter, (chapters.get(m.chapter) || 0) + 1);
  });

  return Array.from(chapters.entries()).map(([chapter, count]) => ({
    chapter,
    title: `Chapter ${chapter}`,
    missions: count,
  }));
}

export default {
  getAllMissions,
  getMissionsByChapter,
  getMissionById,
  getFirstMission,
  getNextMission,
  getPreviousMission,
  getMissionProgress,
  getChapterInfo,
};
