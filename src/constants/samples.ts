import { ColorGrading, ChromaKeySettings, MaskSettings, TimelineClip, AISuggestion } from '../types';

export const DEFAULT_COLOR_GRADING: ColorGrading = {
  exposure: 0,
  contrast: 0,
  warmth: 0,
  tint: 0,
  saturation: 0,
  vibrance: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  vignette: 0,
  grain: 0,
  lift: { r: 0, g: 0, b: 0, y: 0 },
  gamma: { r: 0, g: 0, b: 0, y: 0 },
  gain: { r: 0, g: 0, b: 0, y: 0 },
  curves: {
    master: [{ x: 0, y: 0 }, { x: 0.5, y: 0.5 }, { x: 1, y: 1 }],
    red: [{ x: 0, y: 0 }, { x: 0.5, y: 0.5 }, { x: 1, y: 1 }],
    green: [{ x: 0, y: 0 }, { x: 0.5, y: 0.5 }, { x: 1, y: 1 }],
    blue: [{ x: 0, y: 0 }, { x: 0.5, y: 0.5 }, { x: 1, y: 1 }],
  },
  activeLutId: null,
  lutIntensity: 100,
  hslQualifier: {
    enabled: false,
    hueCenter: 120,
    hueTolerance: 40,
    satMin: 30,
    lumMin: 20,
    targetHueShift: 0,
    targetSatShift: 0,
    targetLumShift: 0,
  },
};

export const DEFAULT_CHROMA_KEY: ChromaKeySettings = {
  enabled: false,
  targetColor: '#00d33b',
  similarity: 45,
  smoothness: 25,
  spillSuppression: 50,
  edgeFeather: 6,
  backgroundReplace: 'none',
};

export const DEFAULT_MASK: MaskSettings = {
  enabled: false,
  type: 'none',
  inverted: false,
  feather: 15,
  x: 50,
  y: 50,
  width: 60,
  height: 60,
};

export interface LutPreset {
  id: string;
  name: string;
  category: string;
  previewColor: string;
  colorAdjustments: Partial<ColorGrading>;
}

export const BUILTIN_LUTS: LutPreset[] = [
  {
    id: 'teal-orange',
    name: 'Teal & Orange Hollywood',
    category: 'Cinematic',
    previewColor: 'from-amber-600 to-teal-500',
    colorAdjustments: {
      warmth: 15,
      contrast: 18,
      saturation: 12,
      lift: { r: -0.15, g: 0.05, b: 0.25, y: -0.05 },
      gain: { r: 0.25, g: 0.12, b: -0.15, y: 0.08 },
    },
  },
  {
    id: 'kodak-portra',
    name: 'Kodak Portra 400',
    category: 'Film Emulation',
    previewColor: 'from-yellow-700 to-stone-400',
    colorAdjustments: {
      warmth: 8,
      tint: 4,
      contrast: 10,
      highlights: -15,
      shadows: 12,
      grain: 22,
      lift: { r: 0.06, g: 0.02, b: 0.0, y: 0.04 },
      gain: { r: 0.1, g: 0.08, b: 0.02, y: 0.0 },
    },
  },
  {
    id: 'cyberpunk-neon',
    name: 'Cyberpunk Neon Nights',
    category: 'Creative',
    previewColor: 'from-fuchsia-600 to-cyan-500',
    colorAdjustments: {
      contrast: 30,
      saturation: 35,
      vibrance: 25,
      lift: { r: 0.2, g: -0.1, b: 0.35, y: -0.1 },
      gamma: { r: -0.05, g: 0.15, b: 0.2, y: 0.05 },
      gain: { r: 0.3, g: 0.0, b: 0.25, y: 0.12 },
    },
  },
  {
    id: 'bleach-bypass',
    name: 'Bleach Bypass Action',
    category: 'Gritty',
    previewColor: 'from-slate-700 to-zinc-400',
    colorAdjustments: {
      contrast: 45,
      saturation: -40,
      blacks: -15,
      whites: 20,
      vignette: 25,
      grain: 15,
    },
  },
  {
    id: 'golden-hour',
    name: 'Sunset Golden Hour',
    category: 'Warm',
    previewColor: 'from-amber-500 to-rose-600',
    colorAdjustments: {
      warmth: 35,
      tint: 10,
      highlights: -20,
      shadows: 15,
      gain: { r: 0.28, g: 0.15, b: -0.1, y: 0.05 },
    },
  },
  {
    id: 'noir-bw',
    name: 'Classic Film Noir',
    category: 'Monochrome',
    previewColor: 'from-zinc-900 to-zinc-200',
    colorAdjustments: {
      saturation: -100,
      contrast: 40,
      blacks: -20,
      whites: 15,
      grain: 30,
      vignette: 35,
    },
  },
  {
    id: 'fuji-velvia',
    name: 'Fuji Velvia Vivid',
    category: 'Landscape',
    previewColor: 'from-emerald-600 to-blue-600',
    colorAdjustments: {
      saturation: 28,
      vibrance: 22,
      contrast: 15,
      shadows: -10,
      highlights: 8,
    },
  },
];

// Sample video & photo media URLs (using fast, reliable royalty-free CDNs)
export const SAMPLE_VIDEOS = [
  {
    id: 'drone-coastal',
    title: 'Cinematic Coastal Waves',
    duration: 12,
    resolution: '4K UHD',
    fps: 60,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=600&q=80',
    type: 'video',
  },
  {
    id: 'green-screen-action',
    title: 'Studio Green Screen Dancer',
    duration: 10,
    resolution: '1080p',
    fps: 30,
    // Reliable chroma key sample
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    type: 'video',
  },
  {
    id: 'city-timelapse',
    title: 'Tokyo City Traffic Timelapse',
    duration: 15,
    resolution: '4K UHD',
    fps: 60,
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    thumbnail: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80',
    type: 'video',
  },
];

export const SAMPLE_PHOTOS = [
  {
    id: 'portrait-cyberpunk',
    title: 'Neon Portrait Model',
    url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1200&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
    aspectRatio: '4:5',
  },
  {
    id: 'nature-mountains',
    title: 'Alpine Peak Sunrise',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=400&q=80',
    aspectRatio: '16:9',
  },
  {
    id: 'street-urban',
    title: 'Cinematic Rain Reflection',
    url: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=1200&q=85',
    thumbnail: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=400&q=80',
    aspectRatio: '16:9',
  },
];

export const SAMPLE_BACKGROUNDS = [
  { id: 'cyberpunk', name: 'Cyberpunk Skyline', url: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1200&q=80' },
  { id: 'studio', name: 'Warm Minimalist Studio', url: 'https://images.unsplash.com/photo-1598928506311-c55ded91a20c?auto=format&fit=crop&w=1200&q=80' },
  { id: 'sunset', name: 'Golden Hour Coastline', url: 'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?auto=format&fit=crop&w=1200&q=80' },
  { id: 'bokeh', name: 'Emerald City Bokeh', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1200&q=80' },
];

export const INITIAL_SUGGESTIONS: AISuggestion[] = [
  {
    id: 'sug-1',
    title: 'Lightroom AI Auto-Grade',
    category: 'color',
    description: 'Calculated optimal tonal balance: lifts shadows (+18), rescues peak highlights (-14), and adds natural skin-tone warmth.',
    changes: {
      shadows: 18,
      highlights: -14,
      warmth: 6,
      contrast: 8,
      vibrance: 12,
    },
    applied: false,
  },
  {
    id: 'sug-2',
    title: 'Auto-Reframe to 9:16 (Reel / Shorts)',
    category: 'reframe',
    description: 'AI subject tracking detected central human subject. Reframes composition seamlessly for TikTok and Instagram Reels.',
    changes: {
      suggestedAspectRatio: '9:16',
    },
    applied: false,
  },
  {
    id: 'sug-3',
    title: 'AI Audio Vocal Clarity & De-Hum',
    category: 'audio',
    description: 'Detected mild background HVAC hum and wind noise. Activates neural voice isolation and 60Hz high-pass filter.',
    changes: {
      denoiseApplied: true,
    },
    applied: false,
  },
  {
    id: 'sug-4',
    title: 'AI Super-Resolution 2x Upscale',
    category: 'enhance',
    description: 'Reconstruct high-frequency texture details on hair, edges, and textures using AI diffusion upscaler.',
    changes: {
      upscaleApplied: true,
    },
    applied: false,
  },
];

export const INITIAL_CLIPS: TimelineClip[] = [
  {
    id: 'clip-1',
    trackId: 'video1',
    name: 'Cinematic Drone Coastal',
    type: 'video',
    src: SAMPLE_VIDEOS[0].url,
    thumbnailUrl: SAMPLE_VIDEOS[0].thumbnail,
    startTime: 0,
    duration: 10,
    inPoint: 0,
    outPoint: 10,
    speed: 1.0,
    volume: 0.9,
    blendMode: 'source-over',
    keyframes: [
      { id: 'kf-1', time: 0, positionX: 0, positionY: 0, scale: 1.0, rotation: 0, opacity: 1 },
      { id: 'kf-2', time: 5, positionX: 0, positionY: 0, scale: 1.08, rotation: 0, opacity: 1 },
    ],
    colorGrade: { ...DEFAULT_COLOR_GRADING },
    chromaKey: { ...DEFAULT_CHROMA_KEY },
    mask: { ...DEFAULT_MASK },
  },
  {
    id: 'clip-2',
    trackId: 'overlay',
    name: 'Light Leak Texture',
    type: 'overlay',
    src: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80',
    thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=200&q=80',
    startTime: 2,
    duration: 6,
    inPoint: 0,
    outPoint: 6,
    speed: 1.0,
    volume: 0,
    blendMode: 'screen',
    keyframes: [
      { id: 'kf-3', time: 2, positionX: 0, positionY: 0, scale: 1.0, rotation: 0, opacity: 0 },
      { id: 'kf-4', time: 4, positionX: 0, positionY: 0, scale: 1.05, rotation: 2, opacity: 0.45 },
      { id: 'kf-5', time: 8, positionX: 0, positionY: 0, scale: 1.1, rotation: 4, opacity: 0 },
    ],
    colorGrade: { ...DEFAULT_COLOR_GRADING },
    chromaKey: { ...DEFAULT_CHROMA_KEY },
    mask: { ...DEFAULT_MASK },
  },
];
