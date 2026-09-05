export type EditorMode = 'video' | 'photo';

export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:5' | '21:9';

export interface Keyframe {
  id: string;
  time: number; // in seconds
  positionX: number; // offset px or %
  positionY: number;
  scale: number; // 1.0 = 100%
  rotation: number; // degrees
  opacity: number; // 0 to 1
  easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
}

export interface ColorGrading {
  // Simple controls
  exposure: number; // -100 to 100
  contrast: number; // -100 to 100
  warmth: number; // -100 to 100 (Kelvin offset)
  tint: number; // -100 to 100
  saturation: number; // -100 to 100
  vibrance: number; // -100 to 100
  highlights: number; // -100 to 100
  shadows: number; // -100 to 100
  whites: number; // -100 to 100
  blacks: number; // -100 to 100
  vignette: number; // 0 to 100
  grain: number; // 0 to 100

  // DaVinci 3-Way Color Wheels
  lift: { r: number; g: number; b: number; y: number }; // Shadows (-1 to 1)
  gamma: { r: number; g: number; b: number; y: number }; // Midtones (-1 to 1)
  gain: { r: number; g: number; b: number; y: number }; // Highlights (-1 to 1)

  // Curves (normalized 0-1 control points)
  curves: {
    master: { x: number; y: number }[];
    red: { x: number; y: number }[];
    green: { x: number; y: number }[];
    blue: { x: number; y: number }[];
  };

  // LUT
  activeLutId: string | null;
  lutIntensity: number; // 0 to 100

  // HSL Qualifier (Secondary color isolation)
  hslQualifier: {
    enabled: boolean;
    hueCenter: number; // 0 - 360
    hueTolerance: number; // 5 - 180
    satMin: number; // 0 - 100
    lumMin: number; // 0 - 100
    targetHueShift: number; // -180 to 180
    targetSatShift: number; // -100 to 100
    targetLumShift: number; // -100 to 100
  };
}

export interface ChromaKeySettings {
  enabled: boolean;
  targetColor: string; // hex #00ff00 or #0000ff
  similarity: number; // 0 to 100
  smoothness: number; // 0 to 100
  spillSuppression: number; // 0 to 100
  edgeFeather: number; // 0 to 50
  backgroundReplace: 'none' | 'cyberpunk' | 'studio' | 'sunset' | 'bokeh' | 'custom';
  customBackgroundUrl?: string;
}

export interface MaskSettings {
  enabled: boolean;
  type: 'none' | 'rectangle' | 'ellipse' | 'ai-subject' | 'ai-sky' | 'ai-background';
  inverted: boolean;
  feather: number; // px
  x: number; // 0 to 100 %
  y: number; // 0 to 100 %
  width: number;
  height: number;
}

export interface TextOverlay {
  id: string;
  text: string;
  startTime: number;
  duration: number;
  x: number; // %
  y: number; // %
  fontSize: number;
  fontFamily: string;
  color: string;
  strokeColor?: string;
  strokeWidth?: number;
  animation: 'none' | 'typewriter' | 'slide-up' | 'pop' | 'karaoke';
  highlightColor?: string;
}

export type BlendMode = 'source-over' | 'screen' | 'multiply' | 'overlay' | 'lighten' | 'soft-light';

export interface TimelineClip {
  id: string;
  trackId: 'video1' | 'overlay' | 'audio' | 'text';
  name: string;
  type: 'video' | 'photo' | 'audio' | 'overlay';
  src: string;
  thumbnailUrl?: string;
  startTime: number; // timeline start sec
  duration: number; // duration in seconds
  inPoint: number; // trim start
  outPoint: number; // trim end
  speed: number; // 0.25 to 4.0
  volume: number; // 0 to 1
  blendMode: BlendMode;
  keyframes: Keyframe[];
  colorGrade: ColorGrading;
  chromaKey: ChromaKeySettings;
  mask: MaskSettings;
}

export interface AISuggestion {
  id: string;
  title: string;
  category: 'color' | 'reframe' | 'enhance' | 'audio';
  description: string;
  changes: Partial<ColorGrading> & {
    suggestedAspectRatio?: AspectRatio;
    denoiseApplied?: boolean;
    upscaleApplied?: boolean;
  };
  applied: boolean;
}

export interface EnhancementSettings {
  aiUpscale: boolean; // 2x/4x Super Resolution
  upscaleFactor: 2 | 4;
  stabilization: boolean;
  frameInterpolation: boolean; // Optical flow slow-mo
  audioDenoise: boolean;
  voiceIsolation: boolean;
  autoLevelAudio: boolean;
}

export interface BatchItem {
  id: string;
  fileName: string;
  thumbnail: string;
  sizeMb: number;
  status: 'queued' | 'rendering' | 'completed' | 'paused' | 'error';
  progress: number; // 0 to 100
  appliedLut: string;
  exportFormat: 'MP4' | 'ProRes' | 'JPEG' | 'PNG';
  resolution: '1080p' | '4K';
}

export interface ProjectState {
  id: string;
  name: string;
  mode: EditorMode;
  aspectRatio: AspectRatio;
  duration: number; // in seconds
  currentTime: number; // playhead
  isPlaying: boolean;
  isProMode: boolean; // Simple vs Pro toggle
  zoom: number; // timeline zoom
  snapToClips: boolean;
  showScopes: boolean;
  activeScope: 'waveform' | 'vectorscope' | 'histogram' | 'all';
  compareMode: boolean; // A/B Before & After
  selectedClipId: string | null;
  clips: TimelineClip[];
  textOverlays: TextOverlay[];
  enhancements: EnhancementSettings;
  batchQueue: BatchItem[];
}
