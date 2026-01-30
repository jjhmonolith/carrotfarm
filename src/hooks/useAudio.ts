/**
 * useAudio Hook
 * 게임 사운드 효과를 관리합니다.
 */

import { useState, useCallback, useRef, useEffect } from 'react';

export type SoundType = 'plant' | 'water' | 'harvest' | 'success' | 'error' | 'click';

export interface AudioSettings {
  enabled: boolean;
  volume: number;
}

export interface UseAudioReturn {
  // 상태
  isEnabled: boolean;
  volume: number;

  // 액션
  play: (sound: SoundType) => void;
  toggle: () => void;
  setVolume: (volume: number) => void;
  setEnabled: (enabled: boolean) => void;
}

// 사운드 URL 매핑
const SOUND_URLS: Record<SoundType, string> = {
  plant: '/sounds/plant.mp3',
  water: '/sounds/water.mp3',
  harvest: '/sounds/harvest.mp3',
  success: '/sounds/success.mp3',
  error: '/sounds/error.mp3',
  click: '/sounds/click.mp3',
};

// 기본 설정
const DEFAULT_SETTINGS: AudioSettings = {
  enabled: true,
  volume: 0.5,
};

// LocalStorage 키
const STORAGE_KEY = 'carrotfarm_audio_settings';

/**
 * 설정 로드
 */
function loadSettings(): AudioSettings {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
    }
  } catch {
    // ignore
  }
  return DEFAULT_SETTINGS;
}

/**
 * 설정 저장
 */
function saveSettings(settings: AudioSettings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}

export function useAudio(): UseAudioReturn {
  const [settings, setSettings] = useState<AudioSettings>(loadSettings);
  const audioCache = useRef<Map<SoundType, HTMLAudioElement>>(new Map());
  const hasUserInteracted = useRef(false);

  // 사용자 상호작용 감지 (브라우저 autoplay 정책)
  useEffect(() => {
    const handleInteraction = () => {
      hasUserInteracted.current = true;
      // 한 번만 실행
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, []);

  // 설정 변경 시 저장
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  // 사운드 재생
  const play = useCallback(
    (sound: SoundType) => {
      if (!settings.enabled || !hasUserInteracted.current) return;

      try {
        // 캐시된 오디오 가져오기 또는 생성
        let audio = audioCache.current.get(sound);

        if (!audio) {
          audio = new Audio(SOUND_URLS[sound]);
          audioCache.current.set(sound, audio);
        }

        // 볼륨 설정
        audio.volume = settings.volume;

        // 재생 중이면 처음부터 다시 재생
        audio.currentTime = 0;
        audio.play().catch(() => {
          // 재생 실패 시 무시 (브라우저 정책 등)
        });
      } catch {
        // 오류 무시
      }
    },
    [settings.enabled, settings.volume]
  );

  // 토글
  const toggle = useCallback(() => {
    setSettings((prev) => ({ ...prev, enabled: !prev.enabled }));
  }, []);

  // 볼륨 설정
  const setVolume = useCallback((volume: number) => {
    const clampedVolume = Math.max(0, Math.min(1, volume));
    setSettings((prev) => ({ ...prev, volume: clampedVolume }));
  }, []);

  // 활성화 설정
  const setEnabled = useCallback((enabled: boolean) => {
    setSettings((prev) => ({ ...prev, enabled }));
  }, []);

  return {
    isEnabled: settings.enabled,
    volume: settings.volume,
    play,
    toggle,
    setVolume,
    setEnabled,
  };
}

export default useAudio;
