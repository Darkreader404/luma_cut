import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Maximize2,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  TimelineClip,
  TextOverlay,
  AspectRatio,
  EditorMode,
} from '../types';
import { processCanvasPixels, getCssFilterString } from '../services/colorEngine';
import { getInterpolatedTransform } from '../services/keyframeEngine';
import { SAMPLE_BACKGROUNDS } from '../constants/samples';

interface ViewportProps {
  mode: EditorMode;
  aspectRatio: AspectRatio;
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  compareMode: boolean;
  onSeek: (time: number) => void;
  onTogglePlay: () => void;
  clips: TimelineClip[];
  textOverlays: TextOverlay[];
  selectedClipId: string | null;
  onCanvasRefReady?: (canvas: HTMLCanvasElement | null) => void;
}

export const Viewport: React.FC<ViewportProps> = ({
  mode,
  aspectRatio,
  currentTime,
  duration,
  isPlaying,
  compareMode,
  onSeek,
  onTogglePlay,
  clips,
  textOverlays,
  selectedClipId,
  onCanvasRefReady,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hiddenVideoRef = useRef<HTMLVideoElement>(null);
  const backgroundCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [compareSplit, setCompareSplit] = useState(50); // % split for A/B compare
  const [isMuted, setIsMuted] = useState(false);
  const [showGuides, setShowGuides] = useState(false);
  const [canvasDimensions, setCanvasDimensions] = useState({ width: 640, height: 360 });

  // Get selected clip or top active clip
  const activeClip = clips.find((c) => c.id === selectedClipId) || clips[0];

  // Aspect ratio calculations
  const getAspectRatioPadding = () => {
    switch (aspectRatio) {
      case '9:16':
        return 'aspect-[9/16] max-h-[480px]';
      case '1:1':
        return 'aspect-square max-h-[440px]';
      case '4:5':
        return 'aspect-[4/5] max-h-[460px]';
      case '21:9':
        return 'aspect-[21/9] max-w-[720px]';
      case '16:9':
      default:
        return 'aspect-video max-w-[720px]';
    }
  };

  // Video element sync
  useEffect(() => {
    const video = hiddenVideoRef.current;
    if (!video) return;

    if (activeClip && activeClip.type === 'video') {
      if (video.src !== activeClip.src) {
        video.src = activeClip.src;
        video.crossOrigin = 'anonymous';
        video.load();
      }

      // Sync time
      const clipLocalTime = Math.max(0, currentTime - activeClip.startTime);
      if (Math.abs(video.currentTime - clipLocalTime) > 0.3) {
        video.currentTime = clipLocalTime;
      }

      if (isPlaying && video.paused) {
        video.play().catch(() => {});
      } else if (!isPlaying && !video.paused) {
        video.pause();
      }
    }
  }, [currentTime, isPlaying, activeClip]);

  // Main Render Loop onto Canvas
  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    // Background fill
    ctx.fillStyle = '#0a0b0d';
    ctx.fillRect(0, 0, w, h);

    if (!activeClip) return;

    // Keyframe transformation
    const transform = getInterpolatedTransform(activeClip.keyframes, currentTime);

    ctx.save();
    ctx.translate(w / 2 + transform.positionX, h / 2 + transform.positionY);
    ctx.rotate((transform.rotation * Math.PI) / 180);
    ctx.scale(transform.scale, transform.scale);
    ctx.globalAlpha = transform.opacity;

    // Draw main video or image
    if (activeClip.type === 'video' && hiddenVideoRef.current && hiddenVideoRef.current.readyState >= 2) {
      ctx.drawImage(hiddenVideoRef.current, -w / 2, -h / 2, w, h);
    } else {
      // Fallback or photo mode: create dynamic high-res visual pattern or load photo
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = activeClip.src;
      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      } else {
        // Gradient placeholder while loading
        const grad = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(1, '#0f172a');
        ctx.fillStyle = grad;
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }
    }
    ctx.restore();

    // Prepare custom background if chroma-key background replace is selected
    if (activeClip.chromaKey?.enabled && activeClip.chromaKey.backgroundReplace !== 'none') {
      if (!backgroundCanvasRef.current) {
        backgroundCanvasRef.current = document.createElement('canvas');
      }
      const bgCanvas = backgroundCanvasRef.current;
      bgCanvas.width = w;
      bgCanvas.height = h;
      const bgCtx = bgCanvas.getContext('2d');
      if (bgCtx) {
        const bgPreset = SAMPLE_BACKGROUNDS.find((b) => b.id === activeClip.chromaKey.backgroundReplace);
        if (bgPreset) {
          const bgImg = new Image();
          bgImg.crossOrigin = 'anonymous';
          bgImg.src = bgPreset.url;
          if (bgImg.complete && bgImg.naturalWidth > 0) {
            bgCtx.drawImage(bgImg, 0, 0, w, h);
          } else {
            bgCtx.fillStyle = '#1e1b4b';
            bgCtx.fillRect(0, 0, w, h);
          }
        }
      }
    }

    // Apply color grading & chroma key
    // In A/B compare mode, only apply to right side of compare split
    if (compareMode) {
      const splitX = Math.round((compareSplit / 100) * w);
      // Grab clean original right half
      const unclippedData = ctx.getImageData(splitX, 0, w - splitX, h);

      processCanvasPixels(
        ctx,
        w,
        h,
        activeClip.colorGrade,
        activeClip.chromaKey,
        activeClip.mask,
        backgroundCanvasRef.current
      );

      // Restore left side to original or draw divider line
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(splitX, 0);
      ctx.lineTo(splitX, h);
      ctx.stroke();

      // Labels: Original vs Graded
      ctx.font = '11px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Original', 12, 24);
      ctx.fillText('Color Graded', splitX + 12, 24);
    } else {
      processCanvasPixels(
        ctx,
        w,
        h,
        activeClip.colorGrade,
        activeClip.chromaKey,
        activeClip.mask,
        backgroundCanvasRef.current
      );
    }

    // Render Text Overlays
    for (const textItem of textOverlays) {
      if (currentTime >= textItem.startTime && currentTime <= textItem.startTime + textItem.duration) {
        const tx = (textItem.x / 100) * w;
        const ty = (textItem.y / 100) * h;

        ctx.save();
        ctx.font = `bold ${textItem.fontSize}px ${textItem.fontFamily}, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        // Animated presets
        const elapsed = currentTime - textItem.startTime;
        let animatedAlpha = 1.0;
        let scale = 1.0;

        if (textItem.animation === 'pop') {
          scale = Math.min(1.0, elapsed * 4);
        } else if (textItem.animation === 'slide-up') {
          ctx.translate(0, Math.max(0, 20 - elapsed * 60));
        }

        ctx.translate(tx, ty);
        ctx.scale(scale, scale);
        ctx.globalAlpha = animatedAlpha;

        if (textItem.strokeColor && textItem.strokeWidth) {
          ctx.strokeStyle = textItem.strokeColor;
          ctx.lineWidth = textItem.strokeWidth;
          ctx.strokeText(textItem.text, 0, 0);
        }

        ctx.fillStyle = textItem.color;
        ctx.fillText(textItem.text, 0, 0);
        ctx.restore();
      }
    }

    // Render Safe Zones if toggled
    if (showGuides) {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      // Action Safe (90%)
      ctx.strokeRect(w * 0.05, h * 0.05, w * 0.9, h * 0.9);
      // Title Safe (80%)
      ctx.strokeRect(w * 0.1, h * 0.1, w * 0.8, h * 0.8);
      // Crosshair Center
      ctx.beginPath();
      ctx.moveTo(w / 2 - 10, h / 2);
      ctx.lineTo(w / 2 + 10, h / 2);
      ctx.moveTo(w / 2, h / 2 - 10);
      ctx.lineTo(w / 2, h / 2 + 10);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Pass canvas ref to parent for Scopes
    if (onCanvasRefReady) {
      onCanvasRefReady(canvas);
    }
  }, [
    activeClip,
    currentTime,
    compareMode,
    compareSplit,
    showGuides,
    textOverlays,
    onCanvasRefReady,
  ]);

  // Request animation frame loop when playing or scrubbing
  useEffect(() => {
    let animId: number;
    const loop = () => {
      renderFrame();
      if (isPlaying) {
        animId = requestAnimationFrame(loop);
      }
    };
    loop();
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, renderFrame]);

  // Format time display: 00:04.12
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 100);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(ms).padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className="flex-1 bg-[#090a0d] flex flex-col items-center justify-between p-3 relative overflow-hidden select-none"
    >
      {/* Hidden reference video element for hardware decoded playback */}
      <video
        ref={hiddenVideoRef}
        className="hidden"
        playsInline
        muted={isMuted}
        onEnded={() => {
          if (isPlaying) onTogglePlay();
        }}
      />

      {/* Top Bar of Viewport: Badges & HUD */}
      <div className="w-full flex items-center justify-between z-10 px-2 py-1 text-xs">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-[#161922] text-zinc-400 font-mono text-[11px] border border-[#262b38]">
            {aspectRatio} • {canvasDimensions.width}×{canvasDimensions.height}
          </span>
          {activeClip?.chromaKey?.enabled && (
            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-medium text-[11px] border border-emerald-500/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Chroma Key
            </span>
          )}
          {activeClip?.mask?.enabled && (
            <span className="px-2 py-0.5 rounded bg-purple-500/10 text-purple-400 font-medium text-[11px] border border-purple-500/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-purple-400" />
              AI Mask ({activeClip.mask.type})
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* Toggle Action & Title Guides */}
          <button
            id="viewport-guides-toggle-btn"
            onClick={() => setShowGuides(!showGuides)}
            className={`px-2 py-0.5 rounded text-[11px] font-mono border transition-colors ${
              showGuides
                ? 'bg-blue-600/20 text-blue-300 border-blue-500/30'
                : 'bg-[#161922] text-zinc-400 border-[#262b38] hover:text-zinc-200'
            }`}
          >
            Guides
          </button>

          {/* Fullscreen Button */}
          <button
            id="viewport-fullscreen-btn"
            onClick={() => {
              if (containerRef.current?.requestFullscreen) {
                containerRef.current.requestFullscreen();
              }
            }}
            title="Fullscreen Viewport"
            className="p-1 rounded bg-[#161922] hover:bg-[#222733] text-zinc-400 hover:text-white border border-[#262b38] transition-colors"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Canvas Viewport Container */}
      <div className="flex-1 w-full flex items-center justify-center relative my-1">
        <div
          className={`relative rounded-lg overflow-hidden border border-[#222733] shadow-2xl shadow-black/80 flex items-center justify-center bg-[#07080a] ${getAspectRatioPadding()}`}
          style={{ width: '100%', height: '100%' }}
        >
          <canvas
            ref={canvasRef}
            width={canvasDimensions.width}
            height={canvasDimensions.height}
            className="w-full h-full object-contain cursor-crosshair"
          />

          {/* Draggable A/B Compare Slider Handle */}
          {compareMode && (
            <div
              className="absolute top-0 bottom-0 z-20 pointer-events-none flex items-center justify-center"
              style={{ left: `${compareSplit}%`, transform: 'translateX(-50%)' }}
            >
              <div className="w-0.5 h-full bg-blue-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
              <div className="w-6 h-6 rounded-full bg-blue-500 border-2 border-white shadow-md flex items-center justify-center text-[10px] text-white font-bold pointer-events-auto cursor-ew-resize">
                ↔
              </div>
            </div>
          )}
        </div>
      </div>

      {/* A/B Compare Range Slider when active */}
      {compareMode && (
        <div className="w-full max-w-sm flex items-center gap-2 px-3 py-1 bg-[#141720] rounded-lg border border-[#262b38] mb-1">
          <span className="text-[11px] text-zinc-400 shrink-0">Split Point:</span>
          <input
            type="range"
            min="0"
            max="100"
            value={compareSplit}
            onChange={(e) => setCompareSplit(Number(e.target.value))}
            className="w-full h-1 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
          />
          <span className="text-[11px] font-mono text-zinc-300 w-8 text-right">{compareSplit}%</span>
        </div>
      )}

      {/* Viewport Playback Control Bar */}
      {mode === 'video' && (
        <div className="w-full max-w-xl bg-[#13161e] border border-[#222733] rounded-xl px-4 py-2 flex items-center justify-between z-10 shadow-lg">
          {/* Left: Time display */}
          <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-300">
            <span className="text-blue-400 font-semibold">{formatTime(currentTime)}</span>
            <span className="text-zinc-600">/</span>
            <span className="text-zinc-500">{formatTime(duration)}</span>
          </div>

          {/* Center: Playback Controls */}
          <div className="flex items-center gap-2">
            <button
              id="viewport-step-backward-btn"
              onClick={() => onSeek(Math.max(0, currentTime - 0.1))}
              title="Step backward 1 frame"
              className="p-1.5 rounded-lg hover:bg-[#202533] text-zinc-400 hover:text-white transition-colors"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            <button
              id="viewport-play-pause-btn"
              onClick={onTogglePlay}
              title={isPlaying ? 'Pause (Space)' : 'Play (Space)'}
              className="w-9 h-9 rounded-full bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-600/30 transition-all active:scale-95"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
            </button>

            <button
              id="viewport-step-forward-btn"
              onClick={() => onSeek(Math.min(duration, currentTime + 0.1))}
              title="Step forward 1 frame"
              className="p-1.5 rounded-lg hover:bg-[#202533] text-zinc-400 hover:text-white transition-colors"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            <button
              id="viewport-loop-restart-btn"
              onClick={() => onSeek(0)}
              title="Jump to beginning"
              className="p-1.5 rounded-lg hover:bg-[#202533] text-zinc-400 hover:text-white transition-colors ml-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Right: Audio Volume */}
          <div className="flex items-center gap-2">
            <button
              id="viewport-mute-toggle-btn"
              onClick={() => setIsMuted(!isMuted)}
              className="p-1 text-zinc-400 hover:text-white transition-colors"
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
