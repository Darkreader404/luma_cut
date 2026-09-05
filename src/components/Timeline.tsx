import React, { useRef, useState } from 'react';
import {
  Scissors,
  Plus,
  Trash2,
  FastForward,
  Magnet,
  Diamond,
  ZoomIn,
  ZoomOut,
  Type,
  Video as VideoIcon,
  Music,
  Layers,
} from 'lucide-react';
import { TimelineClip, TextOverlay, Keyframe } from '../types';
import { DEFAULT_COLOR_GRADING, DEFAULT_CHROMA_KEY, DEFAULT_MASK } from '../constants/samples';

interface TimelineProps {
  duration: number;
  currentTime: number;
  onSeek: (time: number) => void;
  clips: TimelineClip[];
  onClipsChange: (clips: TimelineClip[]) => void;
  selectedClipId: string | null;
  onSelectClip: (id: string | null) => void;
  textOverlays: TextOverlay[];
  onTextOverlaysChange: (overlays: TextOverlay[]) => void;
  snapToClips: boolean;
  onToggleSnap: () => void;
}

export const Timeline: React.FC<TimelineProps> = ({
  duration,
  currentTime,
  onSeek,
  clips,
  onClipsChange,
  selectedClipId,
  onSelectClip,
  textOverlays,
  onTextOverlaysChange,
  snapToClips,
  onToggleSnap,
}) => {
  const [zoom, setZoom] = useState(1); // 1 = 1x zoom (fits in viewport), up to 3x
  const timelineTracksRef = useRef<HTMLDivElement>(null);
  const [isDraggingPlayhead, setIsDraggingPlayhead] = useState(false);

  // Time ruler ticks calculation
  const tickCount = Math.ceil(duration);
  const ticks = Array.from({ length: tickCount + 1 }, (_, i) => i);

  // Calculate timeline pixel positions
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineTracksRef.current) return;
    const rect = timelineTracksRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickPercent = Math.max(0, Math.min(1, clickX / rect.width));
    const newTime = clickPercent * duration;
    onSeek(newTime);
  };

  // Razor cut / split selected clip at current playhead
  const handleSplitClip = () => {
    if (!selectedClipId) return;
    const clipIndex = clips.findIndex((c) => c.id === selectedClipId);
    if (clipIndex === -1) return;

    const clip = clips[clipIndex];
    if (currentTime <= clip.startTime || currentTime >= clip.startTime + clip.duration) {
      return; // playhead outside clip
    }

    const firstDuration = currentTime - clip.startTime;
    const secondDuration = clip.duration - firstDuration;

    const firstClip: TimelineClip = {
      ...clip,
      duration: firstDuration,
      outPoint: clip.inPoint + firstDuration,
    };

    const secondClip: TimelineClip = {
      ...clip,
      id: `clip-${Date.now()}`,
      name: `${clip.name} (Part 2)`,
      startTime: currentTime,
      duration: secondDuration,
      inPoint: clip.inPoint + firstDuration,
      keyframes: clip.keyframes.filter((k) => k.time >= currentTime),
    };

    const newClips = [...clips];
    newClips.splice(clipIndex, 1, firstClip, secondClip);
    onClipsChange(newClips);
    onSelectClip(secondClip.id);
  };

  // Add keyframe to selected clip at current playhead
  const handleAddKeyframe = () => {
    if (!selectedClipId) return;
    const clip = clips.find((c) => c.id === selectedClipId);
    if (!clip) return;

    const newKf: Keyframe = {
      id: `kf-${Date.now()}`,
      time: currentTime,
      positionX: 0,
      positionY: 0,
      scale: 1.0,
      rotation: 0,
      opacity: 1.0,
      easing: 'ease-in-out',
    };

    const updatedClips = clips.map((c) => {
      if (c.id === selectedClipId) {
        // filter out existing keyframe at exact same time
        const cleanKfs = c.keyframes.filter((k) => Math.abs(k.time - currentTime) > 0.05);
        return {
          ...c,
          keyframes: [...cleanKfs, newKf].sort((a, b) => a.time - b.time),
        };
      }
      return c;
    });

    onClipsChange(updatedClips);
  };

  // Delete selected clip
  const handleDeleteClip = () => {
    if (!selectedClipId) return;
    onClipsChange(clips.filter((c) => c.id !== selectedClipId));
    onSelectClip(null);
  };

  // Adjust speed ramp of selected clip
  const handleSpeedChange = (newSpeed: number) => {
    if (!selectedClipId) return;
    onClipsChange(
      clips.map((c) => (c.id === selectedClipId ? { ...c, speed: newSpeed } : c))
    );
  };

  // Add new caption/text overlay
  const handleAddText = () => {
    const newText: TextOverlay = {
      id: `text-${Date.now()}`,
      text: 'Double click to edit title',
      startTime: currentTime,
      duration: 3,
      x: 50,
      y: 80,
      fontSize: 28,
      fontFamily: 'Plus Jakarta Sans',
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 3,
      animation: 'pop',
    };
    onTextOverlaysChange([...textOverlays, newText]);
  };

  const selectedClip = clips.find((c) => c.id === selectedClipId);

  return (
    <div className="h-64 bg-[#111319] border-t border-[#222733] flex flex-col shrink-0 select-none">
      {/* Timeline Toolbar Header */}
      <div className="h-10 bg-[#151821] border-b border-[#222733] px-3 flex items-center justify-between text-xs">
        {/* Left: Timeline Edit Tools (Cut, Keyframe, Add Text, Delete) */}
        <div className="flex items-center gap-1.5">
          <button
            id="timeline-split-btn"
            onClick={handleSplitClip}
            disabled={!selectedClipId}
            title="Split Clip at Playhead (Razor Blade)"
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#1c202c] hover:bg-[#252b3b] disabled:opacity-30 text-zinc-300 border border-[#2a3040] transition-colors"
          >
            <Scissors className="w-3.5 h-3.5 text-blue-400" />
            <span>Split (C)</span>
          </button>

          <button
            id="timeline-add-keyframe-btn"
            onClick={handleAddKeyframe}
            disabled={!selectedClipId}
            title="Add Motion/Transform Keyframe at Playhead"
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#1c202c] hover:bg-[#252b3b] disabled:opacity-30 text-zinc-300 border border-[#2a3040] transition-colors"
          >
            <Diamond className="w-3.5 h-3.5 text-amber-400 fill-amber-400/30" />
            <span>+ Keyframe</span>
          </button>

          <button
            id="timeline-add-text-btn"
            onClick={handleAddText}
            title="Add Text / Caption Overlay"
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#1c202c] hover:bg-[#252b3b] text-zinc-300 border border-[#2a3040] transition-colors"
          >
            <Type className="w-3.5 h-3.5 text-purple-400" />
            <span>+ Text</span>
          </button>

          <button
            id="timeline-delete-btn"
            onClick={handleDeleteClip}
            disabled={!selectedClipId}
            title="Delete Selected Clip"
            className="p-1 rounded bg-[#1c202c] hover:bg-red-500/20 text-zinc-400 hover:text-red-400 disabled:opacity-30 border border-[#2a3040] transition-colors ml-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Speed Ramping Dropdown */}
          {selectedClip && (
            <div className="flex items-center gap-1 bg-[#1c202c] px-2 py-0.5 rounded border border-[#2a3040] ml-2">
              <FastForward className="w-3 h-3 text-cyan-400" />
              <span className="text-[11px] text-zinc-400">Speed:</span>
              <select
                id="timeline-clip-speed-select"
                value={selectedClip.speed}
                onChange={(e) => handleSpeedChange(Number(e.target.value))}
                className="bg-transparent text-zinc-200 outline-none cursor-pointer text-xs font-mono"
              >
                <option value="0.25" className="bg-[#1c202c]">0.25x</option>
                <option value="0.5" className="bg-[#1c202c]">0.5x</option>
                <option value="1.0" className="bg-[#1c202c]">1.0x (Normal)</option>
                <option value="2.0" className="bg-[#1c202c]">2.0x</option>
                <option value="4.0" className="bg-[#1c202c]">4.0x</option>
              </select>
            </div>
          )}
        </div>

        {/* Right: Snapping & Timeline Zoom */}
        <div className="flex items-center gap-3">
          <button
            id="timeline-magnetic-snap-btn"
            onClick={onToggleSnap}
            title="Magnetic Snapping (N)"
            className={`flex items-center gap-1 px-2 py-1 rounded border text-xs transition-colors ${
              snapToClips
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/40'
                : 'bg-[#1c202c] text-zinc-400 border-[#2a3040]'
            }`}
          >
            <Magnet className="w-3 h-3" />
            <span className="text-[11px]">Snap</span>
          </button>

          <div className="flex items-center gap-1 bg-[#1c202c] px-2 py-0.5 rounded border border-[#2a3040]">
            <ZoomOut className="w-3 h-3 text-zinc-400" />
            <input
              type="range"
              min="1"
              max="3"
              step="0.2"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-16 h-1 bg-zinc-700 rounded appearance-none cursor-pointer accent-blue-500"
            />
            <ZoomIn className="w-3 h-3 text-zinc-400" />
          </div>
        </div>
      </div>

      {/* Main Track Workspace */}
      <div className="flex-1 flex overflow-x-auto overflow-y-hidden relative bg-[#0e1015]">
        {/* Left Track Headers (Track Labels) */}
        <div className="w-28 bg-[#13161e] border-r border-[#222733] flex flex-col shrink-0 z-20">
          <div className="h-6 border-b border-[#222733] bg-[#171a24] px-2 flex items-center text-[10px] font-mono text-zinc-400">
            TRACKS
          </div>
          {/* Overlay Track Header */}
          <div className="h-10 border-b border-[#202432] px-2 flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span className="text-[11px] font-medium">V2 Overlay</span>
            </div>
          </div>
          {/* Main Video Track Header */}
          <div className="h-14 border-b border-[#202432] px-2 flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center gap-1.5">
              <VideoIcon className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-[11px] font-medium">V1 Main</span>
            </div>
          </div>
          {/* Text Track Header */}
          <div className="h-8 border-b border-[#202432] px-2 flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-amber-400" />
              <span className="text-[11px] font-medium">Text</span>
            </div>
          </div>
          {/* Audio Track Header */}
          <div className="h-8 px-2 flex items-center justify-between text-xs text-zinc-300">
            <div className="flex items-center gap-1.5">
              <Music className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] font-medium">A1 Audio</span>
            </div>
          </div>
        </div>

        {/* Right Scrollable Timeline Track Lanes */}
        <div
          ref={timelineTracksRef}
          onClick={handleTimelineClick}
          className="flex-1 relative cursor-pointer"
          style={{ minWidth: `${100 * zoom}%` }}
        >
          {/* Time Ruler Ticks */}
          <div className="h-6 bg-[#161922] border-b border-[#222733] flex items-center relative select-none">
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute top-0 bottom-0 border-l border-[#2b3140] pl-1 flex items-center text-[10px] font-mono text-zinc-500"
                style={{ left: `${(t / duration) * 100}%` }}
              >
                {t}s
              </div>
            ))}
          </div>

          {/* V2: Overlay Track Lane */}
          <div className="h-10 border-b border-[#1c202d] relative bg-[#101217]/50">
            {clips
              .filter((c) => c.trackId === 'overlay')
              .map((clip) => {
                const left = (clip.startTime / duration) * 100;
                const width = (clip.duration / duration) * 100;
                const isSelected = clip.id === selectedClipId;
                return (
                  <div
                    key={clip.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectClip(clip.id);
                    }}
                    className={`absolute top-1 bottom-1 rounded-md px-2 flex items-center justify-between text-xs border transition-all cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'bg-purple-600/90 text-white border-white shadow-md'
                        : 'bg-purple-900/60 text-purple-200 border-purple-700/50 hover:bg-purple-800/60'
                    }`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    <span className="truncate text-[11px] font-medium">{clip.name}</span>
                    <span className="text-[9px] font-mono opacity-75">{clip.blendMode}</span>

                    {/* Keyframe diamonds display */}
                    {clip.keyframes.map((kf) => (
                      <div
                        key={kf.id}
                        title={`Keyframe at ${kf.time.toFixed(1)}s (scale: ${kf.scale}x)`}
                        className="absolute bottom-0.5 w-2 h-2 bg-amber-400 rotate-45 border border-black shadow"
                        style={{
                          left: `${Math.min(95, Math.max(5, ((kf.time - clip.startTime) / clip.duration) * 100))}%`,
                        }}
                      />
                    ))}
                  </div>
                );
              })}
          </div>

          {/* V1: Main Video Track Lane */}
          <div className="h-14 border-b border-[#1c202d] relative bg-[#0d0f14]/60">
            {clips
              .filter((c) => c.trackId === 'video1')
              .map((clip) => {
                const left = (clip.startTime / duration) * 100;
                const width = (clip.duration / duration) * 100;
                const isSelected = clip.id === selectedClipId;
                return (
                  <div
                    key={clip.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectClip(clip.id);
                    }}
                    className={`absolute top-1.5 bottom-1.5 rounded-md px-2 flex items-center justify-between text-xs border transition-all cursor-pointer overflow-hidden ${
                      isSelected
                        ? 'bg-blue-600/90 text-white border-white shadow-md'
                        : 'bg-blue-950/70 text-blue-200 border-blue-800/60 hover:bg-blue-900/70'
                    }`}
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    <div className="flex items-center gap-1.5 truncate">
                      {clip.thumbnailUrl && (
                        <img
                          src={clip.thumbnailUrl}
                          alt=""
                          className="w-7 h-7 rounded object-cover border border-black/30"
                        />
                      )}
                      <div className="truncate">
                        <p className="text-[11px] font-semibold truncate leading-tight">{clip.name}</p>
                        <p className="text-[9px] font-mono opacity-80">{clip.duration.toFixed(1)}s</p>
                      </div>
                    </div>

                    {/* Visual Keyframe diamonds on timeline clip */}
                    {clip.keyframes.map((kf) => (
                      <div
                        key={kf.id}
                        title={`Keyframe at ${kf.time.toFixed(1)}s`}
                        className="absolute bottom-1 w-2.5 h-2.5 bg-amber-400 rotate-45 border border-black shadow"
                        style={{
                          left: `${Math.min(96, Math.max(4, ((kf.time - clip.startTime) / clip.duration) * 100))}%`,
                        }}
                      />
                    ))}
                  </div>
                );
              })}
          </div>

          {/* Text Overlays Track Lane */}
          <div className="h-8 border-b border-[#1c202d] relative bg-[#101217]/50">
            {textOverlays.map((item) => {
              const left = (item.startTime / duration) * 100;
              const width = (item.duration / duration) * 100;
              return (
                <div
                  key={item.id}
                  className="absolute top-1 bottom-1 rounded bg-amber-600/80 text-amber-50 px-2 flex items-center text-[10px] font-medium border border-amber-400/50 truncate cursor-pointer shadow"
                  style={{ left: `${left}%`, width: `${width}%` }}
                >
                  <Type className="w-3 h-3 mr-1 shrink-0" />
                  <span className="truncate">{item.text}</span>
                </div>
              );
            })}
          </div>

          {/* A1: Audio Waveform Track Lane */}
          <div className="h-8 relative bg-[#0b0d11]">
            <div className="absolute inset-0 flex items-center px-1 opacity-40">
              {/* Simulated Audio Waveform Peaks */}
              <div className="w-full flex items-center justify-between gap-0.5 h-full py-1">
                {Array.from({ length: 60 }).map((_, idx) => {
                  const barHeight = Math.abs(Math.sin(idx * 0.4)) * 70 + 20;
                  return (
                    <div
                      key={idx}
                      className="flex-1 bg-emerald-500 rounded-sm"
                      style={{ height: `${barHeight}%` }}
                    />
                  );
                })}
              </div>
            </div>
          </div>

          {/* Red Playhead Scrubber Line */}
          <div
            className="absolute top-0 bottom-0 z-30 pointer-events-none flex flex-col items-center"
            style={{
              left: `${(currentTime / duration) * 100}%`,
              transform: 'translateX(-50%)',
            }}
          >
            <div className="w-3.5 h-4 bg-red-500 rounded-b-sm shadow-md flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-white" />
            </div>
            <div className="w-0.5 flex-1 bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.8)]" />
          </div>
        </div>
      </div>
    </div>
  );
};
