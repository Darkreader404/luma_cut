import { ColorGrading, ChromaKeySettings, MaskSettings } from '../types';

// Convert hex string to RGB
export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let cleaned = hex.replace('#', '');
  if (cleaned.length === 3) {
    cleaned = cleaned.split('').map(c => c + c).join('');
  }
  const num = parseInt(cleaned, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

// Convert RGB to HSL
export function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return { h: h * 360, s: s * 100, l: l * 100 };
}

// Convert HSL to RGB
export function hslToRgb(h: number, s: number, l: number): { r: number; g: number; b: number } {
  h /= 360;
  s /= 100;
  l /= 100;
  let r: number, g: number, b: number;

  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }
  return {
    r: Math.round(r * 255),
    g: Math.round(g * 255),
    b: Math.round(b * 255),
  };
}

// Curve evaluator: simple piecewise linear interpolation across control points
export function evaluateCurve(t: number, points: { x: number; y: number }[]): number {
  if (!points || points.length === 0) return t;
  const sorted = [...points].sort((a, b) => a.x - b.x);
  if (t <= sorted[0].x) return sorted[0].y;
  if (t >= sorted[sorted.length - 1].x) return sorted[sorted.length - 1].y;

  for (let i = 0; i < sorted.length - 1; i++) {
    const p0 = sorted[i];
    const p1 = sorted[i + 1];
    if (t >= p0.x && t <= p1.x) {
      const span = p1.x - p0.x;
      if (span === 0) return p0.y;
      const progress = (t - p0.x) / span;
      return p0.y + progress * (p1.y - p0.y);
    }
  }
  return t;
}

// CSS Filter string generator for high-performance live playback
export function getCssFilterString(grade: ColorGrading): string {
  const brightness = 100 + grade.exposure * 0.8;
  const contrast = 100 + grade.contrast * 0.8;
  const saturate = Math.max(0, 100 + grade.saturation + grade.vibrance * 0.5);
  const hueRotate = grade.tint * 0.5;

  // Sepia / warmth approximation for CSS fast render
  let filters = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturate}%) hue-rotate(${hueRotate}deg)`;
  if (grade.warmth > 0) {
    filters += ` sepia(${grade.warmth * 0.25}%)`;
  }
  return filters;
}

// Full DaVinci Resolve Pixel Processing (Lift / Gamma / Gain + Color Science + Curves + Vignette)
export function processCanvasPixels(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  grade: ColorGrading,
  chromaKey?: ChromaKeySettings,
  mask?: MaskSettings,
  backgroundCanvas?: HTMLCanvasElement | null
) {
  if (width <= 0 || height <= 0) return;
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Background data if chroma-keying
  let bgData: Uint8ClampedArray | null = null;
  if (chromaKey?.enabled && backgroundCanvas) {
    const bgCtx = backgroundCanvas.getContext('2d');
    if (bgCtx) {
      bgData = bgCtx.getImageData(0, 0, width, height).data;
    }
  }

  // Pre-calculate coefficients
  const expMult = Math.pow(2, grade.exposure / 50);
  const contrastFactor = (259 * (grade.contrast + 255)) / (255 * (259 - grade.contrast));
  const satFactor = (grade.saturation + 100) / 100;
  const warmth = grade.warmth / 100; // positive = red/warm, negative = blue/cool
  const tint = grade.tint / 100; // positive = magenta, negative = green

  // DaVinci Lift/Gamma/Gain parameters
  const liftR = grade.lift.r;
  const liftG = grade.lift.g;
  const liftB = grade.lift.b;
  const liftY = grade.lift.y;

  const gammaR = Math.max(0.01, 1 - grade.gamma.r * 0.8 - grade.gamma.y * 0.5);
  const gammaG = Math.max(0.01, 1 - grade.gamma.g * 0.8 - grade.gamma.y * 0.5);
  const gammaB = Math.max(0.01, 1 - grade.gamma.b * 0.8 - grade.gamma.y * 0.5);

  const gainR = 1 + grade.gain.r + grade.gain.y * 0.5;
  const gainG = 1 + grade.gain.g + grade.gain.y * 0.5;
  const gainB = 1 + grade.gain.b + grade.gain.y * 0.5;

  // Chroma key params
  const targetKeyRgb = chromaKey?.enabled ? hexToRgb(chromaKey.targetColor) : null;
  const keyThreshold = chromaKey ? (chromaKey.similarity / 100) * 180 : 50;
  const keySmoothness = chromaKey ? Math.max(1, (chromaKey.smoothness / 100) * 80) : 20;

  // Center coordinate for vignette
  const centerX = width / 2;
  const centerY = height / 2;
  const maxDist = Math.sqrt(centerX * centerX + centerY * centerY);
  const vignetteAmt = grade.vignette / 100;
  const grainAmt = grade.grain / 100;

  // Mask bounds
  const maskEnabled = mask && mask.enabled && mask.type !== 'none';
  const maskX = mask ? (mask.x / 100) * width : 0;
  const maskY = mask ? (mask.y / 100) * height : 0;
  const maskW = mask ? (mask.width / 100) * width : 0;
  const maskH = mask ? (mask.height / 100) * height : 0;
  const feather = mask ? mask.feather : 10;

  const hslQualifierEnabled = grade.hslQualifier?.enabled;

  for (let y = 0; y < height; y++) {
    const rowOffset = y * width * 4;
    for (let x = 0; x < width; x++) {
      const idx = rowOffset + x * 4;
      let r = data[idx];
      let g = data[idx + 1];
      let b = data[idx + 2];
      let a = data[idx + 3];

      // 1. Mask Check
      let maskInfluence = 1.0;
      if (maskEnabled) {
        if (mask.type === 'rectangle') {
          const left = maskX - maskW / 2;
          const right = maskX + maskW / 2;
          const top = maskY - maskH / 2;
          const bottom = maskY + maskH / 2;
          const inside = x >= left && x <= right && y >= top && y <= bottom;
          maskInfluence = inside ? 1.0 : 0.0;
        } else if (mask.type === 'ellipse' || mask.type === 'ai-subject' || mask.type === 'ai-sky' || mask.type === 'ai-background') {
          const dx = (x - maskX) / (maskW / 2 || 1);
          const dy = (y - maskY) / (maskH / 2 || 1);
          const distSq = dx * dx + dy * dy;
          if (distSq <= 1.0) {
            maskInfluence = 1.0;
          } else {
            const edgeDist = (Math.sqrt(distSq) - 1.0) * (maskW / 2);
            maskInfluence = Math.max(0, 1 - edgeDist / (feather || 1));
          }
        }
        if (mask.inverted) {
          maskInfluence = 1.0 - maskInfluence;
        }
      }

      // 2. Chroma Key Green Screen check
      if (chromaKey?.enabled && targetKeyRgb) {
        const dR = r - targetKeyRgb.r;
        const dG = g - targetKeyRgb.g;
        const dB = b - targetKeyRgb.b;
        const colorDist = Math.sqrt(dR * dR + dG * dG + dB * dB);

        if (colorDist < keyThreshold) {
          // Inside key region
          const alphaFactor = Math.max(0, (colorDist - (keyThreshold - keySmoothness)) / keySmoothness);
          a = Math.round(a * alphaFactor);

          // Green spill suppression
          if (chromaKey.spillSuppression > 0) {
            const maxRB = Math.max(r, b);
            if (g > maxRB) {
              g = Math.round(maxRB + (g - maxRB) * (1 - chromaKey.spillSuppression / 100));
            }
          }
        }

        // Composite background if background is selected
        if (bgData && a < 255) {
          const bgR = bgData[idx];
          const bgG = bgData[idx + 1];
          const bgB = bgData[idx + 2];
          const normA = a / 255;
          r = Math.round(r * normA + bgR * (1 - normA));
          g = Math.round(g * normA + bgG * (1 - normA));
          b = Math.round(b * normA + bgB * (1 - normA));
          a = 255;
        }
      }

      // 3. Normalize 0 to 1 for DaVinci Resolve color science
      let normR = r / 255;
      let normG = g / 255;
      let normB = b / 255;

      // Master exposure
      normR *= expMult;
      normG *= expMult;
      normB *= expMult;

      // Three-Way Color Wheels:
      // Gain (Highlights multiplier)
      normR = Math.max(0, normR * gainR);
      normG = Math.max(0, normG * gainG);
      normB = Math.max(0, normB * gainB);

      // Gamma (Midtones power)
      normR = Math.pow(Math.max(0, normR), gammaR);
      normG = Math.pow(Math.max(0, normG), gammaG);
      normB = Math.pow(Math.max(0, normB), gammaB);

      // Lift (Shadows offset)
      normR = Math.max(0, normR + liftR * (1 - normR) + liftY * (1 - normR));
      normG = Math.max(0, normG + liftG * (1 - normG) + liftY * (1 - normG));
      normB = Math.max(0, normB + liftB * (1 - normB) + liftY * (1 - normB));

      // Curves
      normR = evaluateCurve(normR, grade.curves.red);
      normG = evaluateCurve(normG, grade.curves.green);
      normB = evaluateCurve(normB, grade.curves.blue);
      normR = evaluateCurve(normR, grade.curves.master);
      normG = evaluateCurve(normG, grade.curves.master);
      normB = evaluateCurve(normB, grade.curves.master);

      // Scale back to 0-255
      let resR = normR * 255;
      let resG = normG * 255;
      let resB = normB * 255;

      // Warmth & Tint
      if (warmth !== 0) {
        resR += warmth * 22;
        resB -= warmth * 22;
      }
      if (tint !== 0) {
        resG -= tint * 18;
        resR += tint * 8;
        resB += tint * 8;
      }

      // Contrast
      resR = contrastFactor * (resR - 128) + 128;
      resG = contrastFactor * (resG - 128) + 128;
      resB = contrastFactor * (resB - 128) + 128;

      // Saturation
      const gray = 0.299 * resR + 0.587 * resG + 0.114 * resB;
      resR = gray + (resR - gray) * satFactor;
      resG = gray + (resG - gray) * satFactor;
      resB = gray + (resB - gray) * satFactor;

      // HSL Qualifier (Secondary isolated color shift)
      if (hslQualifierEnabled) {
        const hsl = rgbToHsl(Math.min(255, Math.max(0, resR)), Math.min(255, Math.max(0, resG)), Math.min(255, Math.max(0, resB)));
        const hDiff = Math.abs(hsl.h - grade.hslQualifier.hueCenter);
        const wrappedHDiff = Math.min(hDiff, 360 - hDiff);

        if (wrappedHDiff <= grade.hslQualifier.hueTolerance && hsl.s >= grade.hslQualifier.satMin && hsl.l >= grade.hslQualifier.lumMin) {
          const newH = (hsl.h + grade.hslQualifier.targetHueShift + 360) % 360;
          const newS = Math.min(100, Math.max(0, hsl.s + grade.hslQualifier.targetSatShift));
          const newL = Math.min(100, Math.max(0, hsl.l + grade.hslQualifier.targetLumShift));
          const shiftRgb = hslToRgb(newH, newS, newL);
          resR = shiftRgb.r;
          resG = shiftRgb.g;
          resB = shiftRgb.b;
        }
      }

      // Vignette
      if (vignetteAmt > 0) {
        const dx = x - centerX;
        const dy = y - centerY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const vigFactor = Math.max(0, 1 - (dist / maxDist) * vignetteAmt * 1.2);
        resR *= vigFactor;
        resG *= vigFactor;
        resB *= vigFactor;
      }

      // Film Grain
      if (grainAmt > 0) {
        const grainNoise = (Math.random() - 0.5) * 50 * grainAmt;
        resR += grainNoise;
        resG += grainNoise;
        resB += grainNoise;
      }

      // Apply with mask influence (blend original vs graded)
      if (maskEnabled && maskInfluence < 1.0) {
        data[idx] = Math.round(data[idx] * (1 - maskInfluence) + Math.min(255, Math.max(0, resR)) * maskInfluence);
        data[idx + 1] = Math.round(data[idx + 1] * (1 - maskInfluence) + Math.min(255, Math.max(0, resG)) * maskInfluence);
        data[idx + 2] = Math.round(data[idx + 2] * (1 - maskInfluence) + Math.min(255, Math.max(0, resB)) * maskInfluence);
      } else {
        data[idx] = Math.min(255, Math.max(0, Math.round(resR)));
        data[idx + 1] = Math.min(255, Math.max(0, Math.round(resG)));
        data[idx + 2] = Math.min(255, Math.max(0, Math.round(resB)));
      }
      data[idx + 3] = a;
    }
  }

  ctx.putImageData(imgData, 0, 0);
}
