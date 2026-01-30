/**
 * useAccessibility Hook
 * 접근성 기능을 관리합니다 (모션 감소, 애니메이션 속도 조절 등)
 */

import { useState, useEffect, useCallback } from 'react';

export type AnimationSpeed = 'slow' | 'normal' | 'fast';

interface AccessibilitySettings {
  reducedMotion: boolean;
  animationSpeed: AnimationSpeed;
  highContrast: boolean;
}

interface UseAccessibilityReturn extends AccessibilitySettings {
  setReducedMotion: (value: boolean) => void;
  setAnimationSpeed: (speed: AnimationSpeed) => void;
  setHighContrast: (value: boolean) => void;
  resetSettings: () => void;
}

const STORAGE_KEY = 'carrotfarm_accessibility';

const DEFAULT_SETTINGS: AccessibilitySettings = {
  reducedMotion: false,
  animationSpeed: 'normal',
  highContrast: false,
};

/**
 * 애니메이션 속도별 CSS 변수 값
 */
const ANIMATION_DURATIONS: Record<AnimationSpeed, string> = {
  slow: '600ms',
  normal: '300ms',
  fast: '150ms',
};

/**
 * 시스템 설정 확인
 */
function getSystemPreferences(): Partial<AccessibilitySettings> {
  if (typeof window === 'undefined') return {};

  return {
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    highContrast: window.matchMedia('(prefers-contrast: more)').matches,
  };
}

/**
 * localStorage에서 설정 불러오기
 */
function loadSettings(): AccessibilitySettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    }
  } catch (e) {
    console.warn('접근성 설정 불러오기 실패:', e);
  }

  // 저장된 설정이 없으면 시스템 설정 사용
  const systemPrefs = getSystemPreferences();
  return { ...DEFAULT_SETTINGS, ...systemPrefs };
}

/**
 * localStorage에 설정 저장
 */
function saveSettings(settings: AccessibilitySettings): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('접근성 설정 저장 실패:', e);
  }
}

/**
 * CSS 변수 업데이트
 */
function updateCSSVariables(settings: AccessibilitySettings): void {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;

  // 모션 감소 모드
  if (settings.reducedMotion) {
    root.style.setProperty('--animation-duration', '0ms');
    root.style.setProperty('--transition-duration', '0ms');
  } else {
    root.style.setProperty('--animation-duration', ANIMATION_DURATIONS[settings.animationSpeed]);
    root.style.setProperty('--transition-duration', ANIMATION_DURATIONS[settings.animationSpeed]);
  }

  // 고대비 모드
  if (settings.highContrast) {
    root.classList.add('high-contrast');
  } else {
    root.classList.remove('high-contrast');
  }
}

/**
 * 접근성 기능 관리 훅
 */
export function useAccessibility(): UseAccessibilityReturn {
  const [settings, setSettings] = useState<AccessibilitySettings>(loadSettings);

  // 초기 설정 적용
  useEffect(() => {
    updateCSSVariables(settings);
  }, []);

  // 시스템 설정 변경 감지
  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const contrastQuery = window.matchMedia('(prefers-contrast: more)');

    const handleMotionChange = (e: MediaQueryListEvent) => {
      setSettings(prev => {
        const newSettings = { ...prev, reducedMotion: e.matches };
        saveSettings(newSettings);
        updateCSSVariables(newSettings);
        return newSettings;
      });
    };

    const handleContrastChange = (e: MediaQueryListEvent) => {
      setSettings(prev => {
        const newSettings = { ...prev, highContrast: e.matches };
        saveSettings(newSettings);
        updateCSSVariables(newSettings);
        return newSettings;
      });
    };

    motionQuery.addEventListener('change', handleMotionChange);
    contrastQuery.addEventListener('change', handleContrastChange);

    return () => {
      motionQuery.removeEventListener('change', handleMotionChange);
      contrastQuery.removeEventListener('change', handleContrastChange);
    };
  }, []);

  const setReducedMotion = useCallback((value: boolean) => {
    setSettings(prev => {
      const newSettings = { ...prev, reducedMotion: value };
      saveSettings(newSettings);
      updateCSSVariables(newSettings);
      return newSettings;
    });
  }, []);

  const setAnimationSpeed = useCallback((speed: AnimationSpeed) => {
    setSettings(prev => {
      const newSettings = { ...prev, animationSpeed: speed };
      saveSettings(newSettings);
      updateCSSVariables(newSettings);
      return newSettings;
    });
  }, []);

  const setHighContrast = useCallback((value: boolean) => {
    setSettings(prev => {
      const newSettings = { ...prev, highContrast: value };
      saveSettings(newSettings);
      updateCSSVariables(newSettings);
      return newSettings;
    });
  }, []);

  const resetSettings = useCallback(() => {
    const systemPrefs = getSystemPreferences();
    const newSettings = { ...DEFAULT_SETTINGS, ...systemPrefs };
    setSettings(newSettings);
    saveSettings(newSettings);
    updateCSSVariables(newSettings);
  }, []);

  return {
    ...settings,
    setReducedMotion,
    setAnimationSpeed,
    setHighContrast,
    resetSettings,
  };
}

export default useAccessibility;
