import React, { useState } from 'react';
import {
  Palette,
  Sparkles,
  Scissors,
  Move,
  Type,
  Sliders,
  Volume2,
  Wand2,
  Check,
  RotateCcw,
  Plus,
  Trash2,
  Sun,
  Contrast,
  Thermometer,
  Eye,
  Disc,
} from 'lucide-react';
import {
  ColorGrading,
  TimelineClip,
  ChromaKeySettings,
  MaskSettings,
  AISuggestion,
  EnhancementSettings,
  AspectRatio,
  EditorMode,
} from '../types';
import { BUILTIN_LUTS, DEFAULT_COLOR_GRADING, SAMPLE_BACKGROUNDS } from '../constants/samples';

interface InspectorPanelProps {
  mode: EditorMode;
  isProMode: boolean;
  activeClip: TimelineClip | null;
  onUpdateClip: (updated: TimelineClip) => void;
  suggestions: AISuggestion[];
  onApplySuggestion: (suggestion: AISuggestion) => void;
  onDismissSuggestion: (id: string) => void;
  enhancements: EnhancementSettings;
  onUpdateEnhancements: (enh: EnhancementSettings) => void;
  currentTime: number;
  onSelectAspectRatio: (ratio: AspectRatio) => void;
  onTriggerAutoGrade: () => void;
}

type TabType = 'color' | 'motion' | 'masking' | 'ai' | 'audio';

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  mode,
  isProMode,
  activeClip,
  onUpdateClip,
  suggestions,
  onApplySuggestion,
  onDismissSuggestion,
  enhancements,
  onUpdateEnhancements,
  currentTime,
  onSelectAspectRatio,
  onTriggerAutoGrade,
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('color');
  const [activeWheel, setActiveWheel] = useState<'lift' | 'gamma' | 'gain'>('lift');
  const [activeCurveChannel, setActiveCurveChannel] = useState<'master' | 'red' | 'green' | 'blue'>('master');

  if (!activeClip) {
    return (
      <div className="w-80 bg-[#12141a] border-l border-[#222733] p-4 flex flex-col items-center justify-center text-zinc-500 text-xs">
        <Sliders className="w-8 h-8 mb-2 opacity-40 text-zinc-400" />
        <p>No clip selected</p>
        <p className="text-[11px] text-zinc-600 mt-1">Select a clip on the timeline to edit</p>
      </div>
    );
  }

  const grade = activeClip.colorGrade;
  const chroma = activeClip.chromaKey;
  const mask = activeClip.mask;

  const updateGrade = (partial: Partial<ColorGrading>) => {
    onUpdateClip({
      ...activeClip,
      colorGrade: {
        ...grade,
        ...partial,
      },
    });
  };

  const updateChroma = (partial: Partial<ChromaKeySettings>) => {
    onUpdateClip({
      ...activeClip,
      chromaKey: {
        ...chroma,
        ...partial,
      },
    });
  };

  const updateMask = (partial: Partial<MaskSettings>) => {
    onUpdateClip({
      ...activeClip,
      mask: {
        ...mask,
        ...partial,
      },
    });
  };

  // 2D Color Wheel interaction helper
  const handleWheelDrag = (
    e: React.MouseEvent<HTMLDivElement>,
    wheelType: 'lift' | 'gamma' | 'gain'
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = (e.clientX - cx) / (rect.width / 2);
    const dy = (e.clientY - cy) / (rect.height / 2);
    const dist = Math.min(1, Math.sqrt(dx * dx + dy * dy));
    const angle = Math.atan2(dy, dx);

    // Map polar angle to RGB balance
    const rShift = Math.cos(angle) * dist * 0.4;
    const bShift = Math.sin(angle) * dist * 0.4;
    const gShift = -((rShift + bShift) / 2);

    const current = grade[wheelType];
    updateGrade({
      [wheelType]: {
        ...current,
        r: Number(rShift.toFixed(3)),
        g: Number(gShift.toFixed(3)),
        b: Number(bShift.toFixed(3)),
      },
    });
  };

  return (
    <div className="w-84 bg-[#12141a] border-l border-[#222733] flex flex-col shrink-0 h-full overflow-hidden select-none">
      {/* Header & Tabs */}
      <div className="border-b border-[#222733] bg-[#141720]">
        <div className="p-3 pb-2 flex items-center justify-between">
          <div className="flex items-center gap-1.5 truncate">
            <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
            <span className="font-semibold text-xs text-zinc-200 truncate">{activeClip.name}</span>
          </div>
          <button
            id="inspector-reset-grade-btn"
            onClick={() => updateGrade(DEFAULT_COLOR_GRADING)}
            title="Reset All Adjustments"
            className="p-1 rounded hover:bg-[#202533] text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tab Navigation (Pro Mode only shows tabs; Simple mode shows direct streamlined sliders) */}
        {isProMode ? (
          <div className="flex items-center px-2 gap-1 overflow-x-auto text-xs pb-1.5">
            <button
              id="inspector-tab-color"
              onClick={() => setActiveTab('color')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                activeTab === 'color'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1a1e2a]'
              }`}
            >
              <Palette className="w-3 h-3" />
              <span>Color</span>
            </button>
            <button
              id="inspector-tab-motion"
              onClick={() => setActiveTab('motion')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                activeTab === 'motion'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1a1e2a]'
              }`}
            >
              <Move className="w-3 h-3" />
              <span>Motion</span>
            </button>
            <button
              id="inspector-tab-masking"
              onClick={() => setActiveTab('masking')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                activeTab === 'masking'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1a1e2a]'
              }`}
            >
              <Eye className="w-3 h-3" />
              <span>Mask &amp; Key</span>
            </button>
            <button
              id="inspector-tab-ai"
              onClick={() => setActiveTab('ai')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                activeTab === 'ai'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1a1e2a]'
              }`}
            >
              <Sparkles className="w-3 h-3" />
              <span>AI Magic</span>
            </button>
          </div>
        ) : (
          <div className="px-3 py-1.5 text-[11px] font-medium text-blue-400 bg-blue-500/10 flex items-center justify-between border-t border-[#222733]">
            <span>Simple Mode (5 Core Adjustments)</span>
            <span className="text-[10px] text-zinc-400">Toggle Pro for Wheels</span>
          </div>
        )}
      </div>

      {/* Main Inspector Scrollable Body */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4 text-xs">
        {/* ========================================================= */}
        {/* SIMPLE MODE (Max 5 Tools: Exposure, Warmth, Contrast, Saturation, Vignette) */}
        {/* ========================================================= */}
        {!isProMode && (
          <div className="space-y-4">
            {/* 1-Tap AI Auto-Grade */}
            <button
              id="simple-ai-autograde-btn"
              onClick={onTriggerAutoGrade}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-lg shadow-md transition-all active:scale-98"
            >
              <Wand2 className="w-4 h-4" />
              <span>1-Tap AI Auto-Balance</span>
            </button>

            {/* Slider 1: Exposure */}
            <div>
              <div className="flex items-center justify-between mb-1 text-zinc-300">
                <span className="flex items-center gap-1">
                  <Sun className="w-3.5 h-3.5 text-amber-400" /> Exposure
                </span>
                <span className="font-mono text-zinc-400">{grade.exposure}</span>
              </div>
              <input
                id="simple-slider-exposure"
                type="range"
                min="-100"
                max="100"
                value={grade.exposure}
                onChange={(e) => updateGrade({ exposure: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Slider 2: Warmth */}
            <div>
              <div className="flex items-center justify-between mb-1 text-zinc-300">
                <span className="flex items-center gap-1">
                  <Thermometer className="w-3.5 h-3.5 text-rose-400" /> Warmth
                </span>
                <span className="font-mono text-zinc-400">{grade.warmth}</span>
              </div>
              <input
                id="simple-slider-warmth"
                type="range"
                min="-100"
                max="100"
                value={grade.warmth}
                onChange={(e) => updateGrade({ warmth: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-amber-500"
              />
            </div>

            {/* Slider 3: Contrast */}
            <div>
              <div className="flex items-center justify-between mb-1 text-zinc-300">
                <span className="flex items-center gap-1">
                  <Contrast className="w-3.5 h-3.5 text-cyan-400" /> Contrast
                </span>
                <span className="font-mono text-zinc-400">{grade.contrast}</span>
              </div>
              <input
                id="simple-slider-contrast"
                type="range"
                min="-100"
                max="100"
                value={grade.contrast}
                onChange={(e) => updateGrade({ contrast: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
              />
            </div>

            {/* Slider 4: Saturation */}
            <div>
              <div className="flex items-center justify-between mb-1 text-zinc-300">
                <span className="flex items-center gap-1">
                  <Disc className="w-3.5 h-3.5 text-emerald-400" /> Saturation
                </span>
                <span className="font-mono text-zinc-400">{grade.saturation}</span>
              </div>
              <input
                id="simple-slider-saturation"
                type="range"
                min="-100"
                max="100"
                value={grade.saturation}
                onChange={(e) => updateGrade({ saturation: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-emerald-500"
              />
            </div>

            {/* Slider 5: Vignette */}
            <div>
              <div className="flex items-center justify-between mb-1 text-zinc-300">
                <span>Vignette Edge Falloff</span>
                <span className="font-mono text-zinc-400">{grade.vignette}%</span>
              </div>
              <input
                id="simple-slider-vignette"
                type="range"
                min="0"
                max="100"
                value={grade.vignette}
                onChange={(e) => updateGrade({ vignette: Number(e.target.value) })}
                className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-purple-500"
              />
            </div>

            {/* Quick 1-tap LUTs */}
            <div className="pt-2 border-t border-[#222733]">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-2">
                1-Tap Film Filters
              </span>
              <div className="grid grid-cols-2 gap-2">
                {BUILTIN_LUTS.slice(0, 4).map((lut) => (
                  <button
                    key={lut.id}
                    id={`simple-lut-${lut.id}`}
                    onClick={() =>
                      updateGrade({
                        ...lut.colorAdjustments,
                        activeLutId: lut.id,
                      })
                    }
                    className={`p-2 rounded-lg border text-left text-xs transition-all ${
                      grade.activeLutId === lut.id
                        ? 'border-blue-500 bg-blue-500/10 text-blue-300 font-semibold'
                        : 'border-[#262b38] bg-[#161922] text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <div className={`h-4 rounded bg-gradient-to-r ${lut.previewColor} mb-1`} />
                    <span className="truncate block text-[11px]">{lut.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PRO MODE: COLOR TAB (DaVinci 3-Way Wheels, Curves, LUTs, HSL Qualifier) */}
        {/* ========================================================= */}
        {isProMode && activeTab === 'color' && (
          <div className="space-y-4">
            {/* AI Auto Grade Button */}
            <button
              id="pro-ai-autograde-btn"
              onClick={onTriggerAutoGrade}
              className="w-full flex items-center justify-center gap-2 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-lg shadow-md transition-all active:scale-98"
            >
              <Wand2 className="w-3.5 h-3.5" />
              <span>AI Auto-Color Match</span>
            </button>

            {/* Three-Way Color Wheels (Lift, Gamma, Gain) */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">
                  Color Wheels
                </span>
                <div className="flex bg-[#1c202c] p-0.5 rounded border border-[#2a3040]">
                  {(['lift', 'gamma', 'gain'] as const).map((wheel) => (
                    <button
                      key={wheel}
                      id={`wheel-tab-${wheel}`}
                      onClick={() => setActiveWheel(wheel)}
                      className={`px-2 py-0.5 rounded text-[10px] font-medium capitalize transition-all ${
                        activeWheel === wheel ? 'bg-blue-600 text-white' : 'text-zinc-400'
                      }`}
                    >
                      {wheel}
                    </button>
                  ))}
                </div>
              </div>

              {/* Interactive 2D Color Disc / Puck */}
              <div className="flex flex-col items-center py-2">
                <div
                  onMouseDown={(e) => handleWheelDrag(e, activeWheel)}
                  className="w-36 h-36 rounded-full relative cursor-crosshair border-2 border-zinc-700 shadow-inner flex items-center justify-center overflow-hidden"
                  style={{
                    background:
                      'radial-gradient(circle, #2b303c 0%, #1e222b 50%, #12151c 100%), conic-gradient(from 0deg, #ef4444, #eab308, #22c55e, #06b6d4, #3b82f6, #ec4899, #ef4444)',
                    backgroundBlendMode: 'soft-light',
                  }}
                >
                  {/* Crosshair lines */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="w-full h-px bg-zinc-600/40" />
                    <div className="h-full w-px bg-zinc-600/40 absolute" />
                  </div>

                  {/* Puck Indicator */}
                  <div
                    className="w-4 h-4 rounded-full bg-white border-2 border-blue-500 shadow-lg absolute pointer-events-none transition-transform"
                    style={{
                      transform: `translate(${grade[activeWheel].r * 60}px, ${grade[activeWheel].b * 60}px)`,
                    }}
                  />
                </div>

                <div className="w-full mt-3 flex items-center justify-between text-[11px] font-mono text-zinc-400">
                  <span>R: {grade[activeWheel].r.toFixed(2)}</span>
                  <span>G: {grade[activeWheel].g.toFixed(2)}</span>
                  <span>B: {grade[activeWheel].b.toFixed(2)}</span>
                </div>

                {/* Master Luminance Y Wheel */}
                <div className="w-full mt-2">
                  <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                    <span>Luma (Y):</span>
                    <span className="font-mono">{grade[activeWheel].y.toFixed(2)}</span>
                  </div>
                  <input
                    id={`wheel-luma-${activeWheel}`}
                    type="range"
                    min="-1"
                    max="1"
                    step="0.05"
                    value={grade[activeWheel].y}
                    onChange={(e) =>
                      updateGrade({
                        [activeWheel]: {
                          ...grade[activeWheel],
                          y: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* RGB Curves */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">
                  Curves
                </span>
                <div className="flex bg-[#1c202c] p-0.5 rounded border border-[#2a3040]">
                  {(['master', 'red', 'green', 'blue'] as const).map((ch) => (
                    <button
                      key={ch}
                      id={`curve-channel-${ch}`}
                      onClick={() => setActiveCurveChannel(ch)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium capitalize transition-all ${
                        activeCurveChannel === ch
                          ? ch === 'red'
                            ? 'bg-red-600 text-white'
                            : ch === 'green'
                            ? 'bg-green-600 text-white'
                            : ch === 'blue'
                            ? 'bg-blue-600 text-white'
                            : 'bg-zinc-200 text-black'
                          : 'text-zinc-400'
                      }`}
                    >
                      {ch[0].toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Curve Graphic Box */}
              <div className="h-28 bg-[#0e1015] border border-[#282e3d] rounded-lg relative p-2 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <line x1="0" y1="100" x2="100" y2="0" stroke="#333b4d" strokeDasharray="3 3" />
                  <path
                    d={`M 0,${100 - grade.curves[activeCurveChannel][0].y * 100} Q 50,${
                      100 - grade.curves[activeCurveChannel][1].y * 100
                    } 100,${100 - grade.curves[activeCurveChannel][2].y * 100}`}
                    fill="none"
                    stroke={
                      activeCurveChannel === 'red'
                        ? '#ef4444'
                        : activeCurveChannel === 'green'
                        ? '#22c55e'
                        : activeCurveChannel === 'blue'
                        ? '#3b82f6'
                        : '#ffffff'
                    }
                    strokeWidth="2.5"
                  />
                  {grade.curves[activeCurveChannel].map((p, idx) => (
                    <circle
                      key={idx}
                      cx={p.x * 100}
                      cy={100 - p.y * 100}
                      r="4"
                      className="fill-white stroke-2 stroke-blue-500 cursor-pointer"
                    />
                  ))}
                </svg>
              </div>

              {/* Midtone Curve Control */}
              <div className="mt-2">
                <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                  <span>Curve Midtones Shift:</span>
                  <span className="font-mono">
                    {grade.curves[activeCurveChannel][1].y.toFixed(2)}
                  </span>
                </div>
                <input
                  id="curve-midtone-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.02"
                  value={grade.curves[activeCurveChannel][1].y}
                  onChange={(e) => {
                    const newY = Number(e.target.value);
                    const updated = [...grade.curves[activeCurveChannel]];
                    updated[1] = { x: 0.5, y: newY };
                    updateGrade({
                      curves: {
                        ...grade.curves,
                        [activeCurveChannel]: updated,
                      },
                    });
                  }}
                  className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>

            {/* Cinematic 3D LUT Presets */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-2">
                Cinematic LUTs
              </span>
              <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                {BUILTIN_LUTS.map((lut) => (
                  <div
                    key={lut.id}
                    onClick={() =>
                      updateGrade({
                        ...lut.colorAdjustments,
                        activeLutId: lut.id,
                      })
                    }
                    className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                      grade.activeLutId === lut.id
                        ? 'border-blue-500 bg-blue-500/10 text-white'
                        : 'border-[#262b38] bg-[#12141a] text-zinc-300 hover:border-zinc-500'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-6 rounded-sm bg-gradient-to-b ${lut.previewColor}`} />
                      <div>
                        <p className="text-xs font-medium">{lut.name}</p>
                        <p className="text-[10px] text-zinc-500">{lut.category}</p>
                      </div>
                    </div>
                    {grade.activeLutId === lut.id && <Check className="w-4 h-4 text-blue-400" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PRO MODE: MOTION & KEYFRAME TAB (Alight Motion Inspired) */}
        {/* ========================================================= */}
        {isProMode && activeTab === 'motion' && (
          <div className="space-y-4">
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">
                  Keyframed Transforms
                </span>
                <span className="text-[10px] text-amber-400 font-mono">
                  {activeClip.keyframes.length} Keyframes
                </span>
              </div>

              {/* Transform Sliders (Applies to active keyframe or inserts one) */}
              <div className="space-y-3">
                {/* Scale */}
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-300 mb-1">
                    <span>Scale:</span>
                    <span className="font-mono">
                      {(activeClip.keyframes[0]?.scale || 1.0).toFixed(2)}x
                    </span>
                  </div>
                  <input
                    id="motion-scale-slider"
                    type="range"
                    min="0.2"
                    max="3.0"
                    step="0.05"
                    value={activeClip.keyframes[0]?.scale || 1.0}
                    onChange={(e) => {
                      const newScale = Number(e.target.value);
                      const updated = activeClip.keyframes.map((k) => ({ ...k, scale: newScale }));
                      onUpdateClip({ ...activeClip, keyframes: updated });
                    }}
                    className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                {/* Rotation */}
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-300 mb-1">
                    <span>Rotation:</span>
                    <span className="font-mono">{activeClip.keyframes[0]?.rotation || 0}°</span>
                  </div>
                  <input
                    id="motion-rotation-slider"
                    type="range"
                    min="-180"
                    max="180"
                    value={activeClip.keyframes[0]?.rotation || 0}
                    onChange={(e) => {
                      const newRot = Number(e.target.value);
                      const updated = activeClip.keyframes.map((k) => ({ ...k, rotation: newRot }));
                      onUpdateClip({ ...activeClip, keyframes: updated });
                    }}
                    className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                {/* Opacity */}
                <div>
                  <div className="flex justify-between text-[11px] text-zinc-300 mb-1">
                    <span>Opacity:</span>
                    <span className="font-mono">
                      {Math.round((activeClip.keyframes[0]?.opacity || 1.0) * 100)}%
                    </span>
                  </div>
                  <input
                    id="motion-opacity-slider"
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={activeClip.keyframes[0]?.opacity ?? 1.0}
                    onChange={(e) => {
                      const newOp = Number(e.target.value);
                      const updated = activeClip.keyframes.map((k) => ({ ...k, opacity: newOp }));
                      onUpdateClip({ ...activeClip, keyframes: updated });
                    }}
                    className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
                  />
                </div>

                {/* Blend Mode */}
                <div className="pt-2 border-t border-[#262b38]">
                  <div className="flex justify-between text-[11px] text-zinc-300 mb-1">
                    <span>Layer Blend Mode:</span>
                    <span className="font-mono text-zinc-400 capitalize">{activeClip.blendMode}</span>
                  </div>
                  <select
                    id="motion-blend-mode-select"
                    value={activeClip.blendMode}
                    onChange={(e) =>
                      onUpdateClip({ ...activeClip, blendMode: e.target.value as any })
                    }
                    className="w-full bg-[#1c202c] text-zinc-200 border border-[#2a3040] rounded-lg p-1.5 text-xs outline-none"
                  >
                    <option value="source-over">Normal</option>
                    <option value="screen">Screen (Light Leaks)</option>
                    <option value="multiply">Multiply (Shadows)</option>
                    <option value="overlay">Overlay (High Contrast)</option>
                    <option value="lighten">Lighten</option>
                    <option value="soft-light">Soft Light</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PRO MODE: MASKING & CHROMA-KEY TAB (DaVinci Fusion style) */}
        {/* ========================================================= */}
        {isProMode && activeTab === 'masking' && (
          <div className="space-y-4">
            {/* Chroma-Key Qualifier (Green / Blue Screen) */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">
                  Chroma Key Qualifier
                </span>
                <input
                  id="chroma-enabled-toggle"
                  type="checkbox"
                  checked={chroma.enabled}
                  onChange={(e) => updateChroma({ enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer"
                />
              </div>

              {chroma.enabled && (
                <div className="space-y-3 pt-1 border-t border-[#262b38]">
                  {/* Key Color Picker */}
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-300">Key Color Target:</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateChroma({ targetColor: '#00d33b' })}
                        className="w-5 h-5 rounded-full bg-[#00d33b] border border-white/40"
                        title="Standard Green Screen"
                      />
                      <button
                        onClick={() => updateChroma({ targetColor: '#0047ff' })}
                        className="w-5 h-5 rounded-full bg-[#0047ff] border border-white/40"
                        title="Standard Blue Screen"
                      />
                      <input
                        type="color"
                        value={chroma.targetColor}
                        onChange={(e) => updateChroma({ targetColor: e.target.value })}
                        className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
                      />
                    </div>
                  </div>

                  {/* Similarity Tolerance */}
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Key Similarity / Tolerance:</span>
                      <span className="font-mono">{chroma.similarity}%</span>
                    </div>
                    <input
                      id="chroma-similarity-slider"
                      type="range"
                      min="10"
                      max="90"
                      value={chroma.similarity}
                      onChange={(e) => updateChroma({ similarity: Number(e.target.value) })}
                      className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Spill Suppression */}
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Green Spill Suppression:</span>
                      <span className="font-mono">{chroma.spillSuppression}%</span>
                    </div>
                    <input
                      id="chroma-spill-slider"
                      type="range"
                      min="0"
                      max="100"
                      value={chroma.spillSuppression}
                      onChange={(e) => updateChroma({ spillSuppression: Number(e.target.value) })}
                      className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-emerald-500"
                    />
                  </div>

                  {/* Background Replacement */}
                  <div className="pt-2 border-t border-[#262b38]">
                    <span className="text-[11px] text-zinc-300 block mb-1">
                      Background Replacement:
                    </span>
                    <select
                      id="chroma-bg-replace-select"
                      value={chroma.backgroundReplace}
                      onChange={(e) => updateChroma({ backgroundReplace: e.target.value as any })}
                      className="w-full bg-[#1c202c] text-zinc-200 border border-[#2a3040] rounded-lg p-1.5 text-xs outline-none"
                    >
                      <option value="none">Transparent / Clean Cutout</option>
                      {SAMPLE_BACKGROUNDS.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>

            {/* Shape & AI Rotoscoping Masks */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider">
                  Masking &amp; AI Rotoscoping
                </span>
                <input
                  id="mask-enabled-toggle"
                  type="checkbox"
                  checked={mask.enabled}
                  onChange={(e) => updateMask({ enabled: e.target.checked })}
                  className="w-4 h-4 rounded text-blue-600 accent-blue-600 cursor-pointer"
                />
              </div>

              {mask.enabled && (
                <div className="space-y-3 pt-1 border-t border-[#262b38]">
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'ai-subject', label: 'AI Subject (Human)' },
                        { id: 'ai-sky', label: 'AI Sky Isolate' },
                        { id: 'ellipse', label: 'Ellipse Mask' },
                        { id: 'rectangle', label: 'Rectangle Mask' },
                      ] as const
                    ).map((m) => (
                      <button
                        key={m.id}
                        id={`mask-type-${m.id}`}
                        onClick={() => updateMask({ type: m.id })}
                        className={`p-2 rounded-lg border text-left text-xs font-medium transition-all ${
                          mask.type === m.id
                            ? 'border-purple-500 bg-purple-500/20 text-purple-300'
                            : 'border-[#262b38] bg-[#12141a] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>

                  {/* Mask Feather Slider */}
                  <div>
                    <div className="flex justify-between text-[11px] text-zinc-400 mb-1">
                      <span>Edge Feathering:</span>
                      <span className="font-mono">{mask.feather}px</span>
                    </div>
                    <input
                      id="mask-feather-slider"
                      type="range"
                      min="0"
                      max="50"
                      value={mask.feather}
                      onChange={(e) => updateMask({ feather: Number(e.target.value) })}
                      className="w-full h-1.5 bg-zinc-700 rounded appearance-none cursor-pointer accent-purple-500"
                    />
                  </div>

                  {/* Invert Mask Checkbox */}
                  <label className="flex items-center gap-2 text-zinc-300 cursor-pointer">
                    <input
                      id="mask-invert-toggle"
                      type="checkbox"
                      checked={mask.inverted}
                      onChange={(e) => updateMask({ inverted: e.target.checked })}
                      className="w-3.5 h-3.5 rounded accent-purple-500"
                    />
                    <span>Invert Mask (Target Background)</span>
                  </label>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* PRO MODE: AI MAGIC TAB (Lightroom Suggestions & Enhancers) */}
        {/* ========================================================= */}
        {isProMode && activeTab === 'ai' && (
          <div className="space-y-4">
            {/* Lightroom AI Suggestions Cards */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-2">
                Lightroom AI Suggestions
              </span>

              <div className="space-y-2">
                {suggestions.map((sug) => (
                  <div
                    key={sug.id}
                    className={`p-2.5 rounded-lg border text-xs transition-all ${
                      sug.applied
                        ? 'bg-blue-600/10 border-blue-500/40'
                        : 'bg-[#12141a] border-[#262b38]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-zinc-200">{sug.title}</h4>
                        <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                          {sug.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 mt-2 pt-2 border-t border-[#202532]">
                      <button
                        id={`ai-suggestion-apply-${sug.id}`}
                        onClick={() => onApplySuggestion(sug)}
                        className={`flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-medium transition-all ${
                          sug.applied
                            ? 'bg-blue-600 text-white'
                            : 'bg-[#202636] hover:bg-blue-600 text-zinc-200 hover:text-white'
                        }`}
                      >
                        <Check className="w-3 h-3" />
                        <span>{sug.applied ? 'Applied' : 'Accept'}</span>
                      </button>

                      <button
                        id={`ai-suggestion-dismiss-${sug.id}`}
                        onClick={() => onDismissSuggestion(sug.id)}
                        className="px-2 py-1 rounded text-[11px] text-zinc-400 hover:text-zinc-200 hover:bg-[#202636]"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Auto-Reframe Tools */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38]">
              <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-2">
                AI Auto-Reframe (CapCut style)
              </span>
              <p className="text-[11px] text-zinc-400 mb-2 leading-relaxed">
                Automatically detects primary subject and re-centers crop for platform dimensions:
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  id="reframe-9-16-btn"
                  onClick={() => onSelectAspectRatio('9:16')}
                  className="p-2 rounded-lg bg-[#12141a] hover:bg-[#1f2533] border border-[#262b38] text-center"
                >
                  <p className="font-bold text-blue-400 text-xs">9:16</p>
                  <p className="text-[10px] text-zinc-400">TikTok/Reels</p>
                </button>
                <button
                  id="reframe-1-1-btn"
                  onClick={() => onSelectAspectRatio('1:1')}
                  className="p-2 rounded-lg bg-[#12141a] hover:bg-[#1f2533] border border-[#262b38] text-center"
                >
                  <p className="font-bold text-amber-400 text-xs">1:1</p>
                  <p className="text-[10px] text-zinc-400">Instagram</p>
                </button>
                <button
                  id="reframe-16-9-btn"
                  onClick={() => onSelectAspectRatio('16:9')}
                  className="p-2 rounded-lg bg-[#12141a] hover:bg-[#1f2533] border border-[#262b38] text-center"
                >
                  <p className="font-bold text-emerald-400 text-xs">16:9</p>
                  <p className="text-[10px] text-zinc-400">YouTube</p>
                </button>
              </div>
            </div>

            {/* Enhancers: Upscale, Stabilization, Audio Denoise */}
            <div className="bg-[#161922] p-3 rounded-xl border border-[#262b38] space-y-3">
              <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block">
                Enhancement Suite
              </span>

              {/* AI Super-Resolution Upscaling */}
              <label className="flex items-center justify-between text-zinc-300 cursor-pointer">
                <div>
                  <p className="font-medium">AI Super-Resolution 4K</p>
                  <p className="text-[10px] text-zinc-500">Detail reconstruction &amp; anti-aliasing</p>
                </div>
                <input
                  id="enhancer-upscale-toggle"
                  type="checkbox"
                  checked={enhancements.aiUpscale}
                  onChange={(e) =>
                    onUpdateEnhancements({ ...enhancements, aiUpscale: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                />
              </label>

              {/* AI Video Stabilization */}
              <label className="flex items-center justify-between text-zinc-300 cursor-pointer">
                <div>
                  <p className="font-medium">AI Video Stabilization</p>
                  <p className="text-[10px] text-zinc-500">Optical flow motion sensor smoothing</p>
                </div>
                <input
                  id="enhancer-stabilization-toggle"
                  type="checkbox"
                  checked={enhancements.stabilization}
                  onChange={(e) =>
                    onUpdateEnhancements({ ...enhancements, stabilization: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                />
              </label>

              {/* AI Audio Denoising */}
              <label className="flex items-center justify-between text-zinc-300 cursor-pointer">
                <div>
                  <p className="font-medium">Neural Voice Isolation &amp; Denoise</p>
                  <p className="text-[10px] text-zinc-500">Removes HVAC hum, wind &amp; room echo</p>
                </div>
                <input
                  id="enhancer-denoise-toggle"
                  type="checkbox"
                  checked={enhancements.audioDenoise}
                  onChange={(e) =>
                    onUpdateEnhancements({ ...enhancements, audioDenoise: e.target.checked })
                  }
                  className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
