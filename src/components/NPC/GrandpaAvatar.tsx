/**
 * GrandpaAvatar Component
 * 할아버지 NPC의 아바타와 표정을 렌더링합니다.
 * 이미지가 있으면 이미지를, 없으면 이모지를 표시합니다.
 */

import { useState } from 'react';
import type { Expression } from '../../types';

interface GrandpaAvatarProps {
  expression: Expression;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  useImage?: boolean;
}

/**
 * 표정별 이모지 및 스타일 매핑
 */
const expressionConfig: Record<
  Expression,
  { emoji: string; bgColor: string; borderColor: string; animation?: string }
> = {
  normal: {
    emoji: '👨‍🌾',
    bgColor: 'bg-amber-200',
    borderColor: 'border-amber-300',
  },
  happy: {
    emoji: '😄',
    bgColor: 'bg-yellow-200',
    borderColor: 'border-yellow-400',
    animation: 'animate-bounce',
  },
  thinking: {
    emoji: '🤔',
    bgColor: 'bg-blue-100',
    borderColor: 'border-blue-300',
    animation: 'animate-pulse',
  },
  worried: {
    emoji: '😟',
    bgColor: 'bg-orange-200',
    borderColor: 'border-orange-400',
  },
};

/**
 * 사이즈별 스타일 매핑
 */
const sizeConfig: Record<
  'sm' | 'md' | 'lg',
  { container: string; emoji: string; image: string }
> = {
  sm: {
    container: 'w-16 h-16',
    emoji: 'text-3xl',
    image: 'w-12 h-12',
  },
  md: {
    container: 'w-24 h-24',
    emoji: 'text-5xl',
    image: 'w-20 h-20',
  },
  lg: {
    container: 'w-32 h-32',
    emoji: 'text-6xl',
    image: 'w-28 h-28',
  },
};

export function GrandpaAvatar({
  expression,
  size = 'md',
  className = '',
  useImage = true,
}: GrandpaAvatarProps) {
  const [imageError, setImageError] = useState(false);
  const config = expressionConfig[expression];
  const sizeStyles = sizeConfig[size];

  const imageSrc = `/images/grandpa/${expression}.png`;
  const showImage = useImage && !imageError;

  const handleImageError = () => {
    setImageError(true);
  };

  return (
    <div
      className={`
        relative
        ${sizeStyles.container}
        rounded-full
        ${config.bgColor}
        border-4
        ${config.borderColor}
        flex
        items-center
        justify-center
        shadow-lg
        transition-all
        duration-300
        ease-in-out
        ${config.animation || ''}
        ${className}
      `}
      role="img"
      aria-label={`할아버지 표정: ${getExpressionLabel(expression)}`}
    >
      {/* 이미지 또는 이모지 */}
      {showImage ? (
        <img
          src={imageSrc}
          alt={`호박씨 할아버지 - ${getExpressionLabel(expression)}`}
          className={`${sizeStyles.image} object-contain rounded-full select-none`}
          onError={handleImageError}
          draggable={false}
        />
      ) : (
        <span className={`${sizeStyles.emoji} select-none`}>{config.emoji}</span>
      )}

      {/* 표정별 데코레이션 */}
      {expression === 'thinking' && (
        <div className="absolute -top-1 -right-1">
          <span className="text-lg animate-spin-slow">?</span>
        </div>
      )}

      {expression === 'happy' && (
        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
          <span className="text-sm">✨</span>
        </div>
      )}

      {expression === 'worried' && (
        <div className="absolute -top-1 -right-1">
          <span className="text-lg text-orange-500">!</span>
        </div>
      )}

      {/* 모자 장식 (기본 표정에만, 이모지 모드일 때) */}
      {expression === 'normal' && !showImage && (
        <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
          <span className="text-2xl">🌾</span>
        </div>
      )}
    </div>
  );
}

/**
 * 표정 레이블 (접근성용)
 */
function getExpressionLabel(expression: Expression): string {
  const labels: Record<Expression, string> = {
    normal: '평온함',
    happy: '기뻐함',
    thinking: '생각중',
    worried: '걱정됨',
  };
  return labels[expression];
}

export default GrandpaAvatar;
