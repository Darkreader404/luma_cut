import React from 'react';
import {
  Video,
  Camera,
  Layers,
  Sliders,
  Sparkles,
  Download,
  RotateCcw,
  RotateCw,
  SplitSquareVertical,
  Activity,
  FolderArchive,
  HelpCircle,
} from 'lucide-react';
import { EditorMode, AspectRatio } from '../types';

interface HeaderProps {
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  isProMode: boolean;
  onToggleProMode: () => void;
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  compareMode: boolean;
  onToggleCompare: () => void;
  showScopes: boolean;
  onToggleScopes: () => void;
  batchQueueCount: number;
  onOpenBatch: () => void;
  onOpenExport: () => void;
  onOpenTour: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  mode,
  onModeChange,
  isProMode,
  onToggleProMode,
  aspectRatio,
  onAspectRatioChange,
  compareMode,
  onToggleCompare,
  showScopes,
  onToggleScopes,
  batchQueueCount,
  onOpenBatch,
  onOpenExport,
  onOpenTour,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}) => {
  return (
    <header className="h-14 bg-[#12141a] border-b border-[#222733] px-3 flex items-center justify-between z-30 shrink-0 select-none">
      {/* Left: Brand + Dual Mode Toggle */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-blue-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-tight text-white text-base">LumaCut</span>
              <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                AI
              </span>
            </div>
          </div>
        </div>

        <div className="h-5 w-px bg-[#262b38] mx-1" />

        {/* Dual Mode: Video vs Photo */}
        <div className="bg-[#191c24] p-0.5 rounded-lg flex items-center border border-[#262b38]">
          <button
            id="header-video-mode-btn"
            onClick={() => onModeChange('video')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md transition-all ${
              mode === 'video'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Video</span>
          </button>
          <button
            id="header-photo-mode-btn"
            onClick={() => onModeChange('photo')}
            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md transition-all ${
              mode === 'photo'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Photo</span>
          </button>
        </div>

        {/* Aspect Ratio Selector */}
        <div className="flex items-center bg-[#191c24] px-2 py-1 rounded-lg border border-[#262b38] text-xs">
          <span className="text-zinc-500 mr-1.5 text-[11px]">Ratio:</span>
          <select
            id="header-aspect-ratio-select"
            value={aspectRatio}
            onChange={(e) => onAspectRatioChange(e.target.value as AspectRatio)}
            className="bg-transparent text-zinc-200 font-medium outline-none cursor-pointer text-xs"
          >
            <option value="16:9" className="bg-[#191c24]">16:9 (YouTube/Cinema)</option>
            <option value="9:16" className="bg-[#191c24]">9:16 (TikTok/Reels)</option>
            <option value="1:1" className="bg-[#191c24]">1:1 (Square)</option>
            <option value="4:5" className="bg-[#191c24]">4:5 (Portrait)</option>
            <option value="21:9" className="bg-[#191c24]">21:9 (Anamorphic)</option>
          </select>
        </div>
      </div>

      {/* Center: Simple vs Pro Mode toggle & A/B compare */}
      <div className="flex items-center gap-2">
        {/* Simple vs Pro switch */}
        <div className="flex items-center bg-[#191c24] p-0.5 rounded-lg border border-[#262b38]">
          <button
            id="header-mode-simple-btn"
            onClick={onToggleProMode}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
              !isProMode ? 'bg-[#2b3140] text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Sliders className="w-3 h-3" />
            <span>Simple</span>
          </button>
          <button
            id="header-mode-pro-btn"
            onClick={onToggleProMode}
            className={`flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md transition-all ${
              isProMode ? 'bg-indigo-600 text-white shadow-sm' : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Layers className="w-3 h-3" />
            <span>Pro (DaVinci)</span>
          </button>
        </div>

        {/* A/B Compare Toggle */}
        <button
          id="header-compare-toggle-btn"
          onClick={onToggleCompare}
          title="Before / After A-B Split Compare"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            compareMode
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              : 'bg-[#191c24] text-zinc-400 hover:text-zinc-200 border-[#262b38]'
          }`}
        >
          <SplitSquareVertical className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">A/B Compare</span>
        </button>

        {/* Live Scopes Toggle */}
        <button
          id="header-scopes-toggle-btn"
          onClick={onToggleScopes}
          title="Toggle Color Scopes (Waveform, Vectorscope, Histogram)"
          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
            showScopes
              ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
              : 'bg-[#191c24] text-zinc-400 hover:text-zinc-200 border-[#262b38]'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Scopes</span>
        </button>
      </div>

      {/* Right: History, Batch Queue, Export */}
      <div className="flex items-center gap-2">
        {/* Undo / Redo */}
        <div className="flex items-center gap-1 bg-[#191c24] p-0.5 rounded-lg border border-[#262b38]">
          <button
            id="header-undo-btn"
            disabled={!canUndo}
            onClick={onUndo}
            title="Undo"
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 disabled:hover:text-zinc-400 rounded transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
          <button
            id="header-redo-btn"
            disabled={!canRedo}
            onClick={onRedo}
            title="Redo"
            className="p-1 text-zinc-400 hover:text-white disabled:opacity-30 disabled:hover:text-zinc-400 rounded transition-colors"
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Batch Processing */}
        <button
          id="header-batch-queue-btn"
          onClick={onOpenBatch}
          title="Batch Grade & Render Queue (Up to 10GB)"
          className="relative flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#191c24] hover:bg-[#222733] text-zinc-300 border border-[#262b38] text-xs font-medium transition-colors"
        >
          <FolderArchive className="w-3.5 h-3.5 text-zinc-400" />
          <span className="hidden md:inline">Batch Queue</span>
          {batchQueueCount > 0 && (
            <span className="w-4 h-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
              {batchQueueCount}
            </span>
          )}
        </button>

        {/* Guided Tour */}
        <button
          id="header-tour-btn"
          onClick={onOpenTour}
          title="Quick Guided Tour"
          className="p-1.5 rounded-lg bg-[#191c24] hover:bg-[#222733] text-zinc-400 hover:text-white border border-[#262b38] transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
        </button>

        {/* Export Button */}
        <button
          id="header-export-btn"
          onClick={onOpenExport}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-md shadow-blue-600/30 transition-all active:scale-95"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
      </div>
    </header>
  );
};
