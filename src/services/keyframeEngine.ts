import { Keyframe } from '../types';

export interface InterpolatedTransform {
  positionX: number;
  positionY: number;
  scale: number;
  rotation: number;
  opacity: number;
}

export const DEFAULT_TRANSFORM: InterpolatedTransform = {
  positionX: 0,
  positionY: 0,
  scale: 1,
  rotation: 0,
  opacity: 1,
};

function applyEasing(t: number, easing: Keyframe['easing'] = 'linear'): number {
  switch (easing) {
    case 'ease-in':
      return t * t;
    case 'ease-out':
      return t * (2 - t);
    case 'ease-in-out':
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    case 'linear':
    default:
      return t;
  }
}

export function getInterpolatedTransform(keyframes: Keyframe[], currentTime: number): InterpolatedTransform {
  if (!keyframes || keyframes.length === 0) {
    return { ...DEFAULT_TRANSFORM };
  }

  const sorted = [...keyframes].sort((a, b) => a.time - b.time);

  // Before first keyframe
  if (currentTime <= sorted[0].time) {
    const k = sorted[0];
    return {
      positionX: k.positionX,
      positionY: k.positionY,
      scale: k.scale,
      rotation: k.rotation,
      opacity: k.opacity,
    };
  }

  // After last keyframe
  if (currentTime >= sorted[sorted.length - 1].time) {
    const k = sorted[sorted.length - 1];
    return {
      positionX: k.positionX,
      positionY: k.positionY,
      scale: k.scale,
      rotation: k.rotation,
      opacity: k.opacity,
    };
  }

  // Between keyframes
  for (let i = 0; i < sorted.length - 1; i++) {
    const k0 = sorted[i];
    const k1 = sorted[i + 1];
    if (currentTime >= k0.time && currentTime <= k1.time) {
      const span = k1.time - k0.time;
      if (span === 0) {
        return {
          positionX: k0.positionX,
          positionY: k0.positionY,
          scale: k0.scale,
          rotation: k0.rotation,
          opacity: k0.opacity,
        };
      }
      const rawProgress = (currentTime - k0.time) / span;
      const t = applyEasing(rawProgress, k1.easing || 'linear');

      return {
        positionX: k0.positionX + t * (k1.positionX - k0.positionX),
        positionY: k0.positionY + t * (k1.positionY - k0.positionY),
        scale: k0.scale + t * (k1.scale - k0.scale),
        rotation: k0.rotation + t * (k1.rotation - k0.rotation),
        opacity: k0.opacity + t * (k1.opacity - k0.opacity),
      };
    }
  }

  return { ...DEFAULT_TRANSFORM };
}
