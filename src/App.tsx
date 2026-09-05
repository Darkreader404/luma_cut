import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from './components/Header';
import { Viewport } from './components/Viewport';
import { Timeline } from './components/Timeline';
import { InspectorPanel } from './components/InspectorPanel';
import { MediaLibraryRail } from './components/MediaLibraryRail';
import { ScopesModal } from './components/ScopesModal';
import { BatchExportModal } from './components/BatchExportModal';
import { ExportDialog } from './components/ExportDialog';
import { OnboardingGuide } from './components/OnboardingGuide';
import {
  EditorMode,
  AspectRatio,
  TimelineClip,
  TextOverlay,
  AISuggestion,
  EnhancementSettings,
  BatchItem,
  ColorGrading,
} from './types';
import {
  INITIAL_CLIPS,
  INITIAL_SUGGESTIONS,
  DEFAULT_COLOR_GRADING,
  SAMPLE_PHOTOS,
} from './constants/samples';
import { audioEngine } from './services/audioEngine';

export default function App() {
  // Mode & Project State
  const [mode, setMode] = useState<EditorMode>('video');
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('16:9');
  const [isProMode, setIsProMode] = useState<boolean>(true); // Default to pro DaVinci features
  const [duration, setDuration] = useState<number>(10);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [showScopes, setShowScopes] = useState<boolean>(false);
  const [activeScopeTab, setActiveScopeTab] = useState<'all' | 'waveform' | 'vectorscope' | 'histogram'>('all');
  const [snapToClips, setSnapToClips] = useState<boolean>(true);

  // Clips & Layers
  const [clips, setClips] = useState<TimelineClip[]>(INITIAL_CLIPS);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(INITIAL_CLIPS[0].id);
  const [textOverlays, setTextOverlays] = useState<TextOverlay[]>([
    {
      id: 'text-1',
      text: 'PACIFIC COASTLINE • 4K',
      startTime: 1,
      duration: 4,
      x: 50,
      y: 82,
      fontSize: 22,
      fontFamily: 'JetBrains Mono',
      color: '#ffffff',
      strokeColor: '#000000',
      strokeWidth: 3,
      animation: 'pop',
    },
  ]);

  // AI Suggestions & Enhancements
  const [suggestions, setSuggestions] = useState<AISuggestion[]>(INITIAL_SUGGESTIONS);
  const [enhancements, setEnhancements] = useState<EnhancementSettings>({
    aiUpscale: true,
    upscaleFactor: 4,
    stabilization: true,
    frameInterpolation: false,
    audioDenoise: true,
    voiceIsolation: true,
    autoLevelAudio: true,
  });

  // Batch Render Queue
  const [batchQueue, setBatchQueue] = useState<BatchItem[]>([
    {
      id: 'batch-init-1',
      fileName: 'Coastal_Aerial_Raw_4K.mp4',
      thumbnail: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=200&q=80',
      sizeMb: 480,
      status: 'completed',
      progress: 100,
      appliedLut: 'Teal & Orange Hollywood',
      exportFormat: 'MP4',
      resolution: '4K',
    },
    {
      id: 'batch-init-2',
      fileName: 'Tokyo_Dusk_Cinematic.mp4',
      thumbnail: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=200&q=80',
      sizeMb: 620,
      status: 'queued',
      progress: 0,
      appliedLut: 'Teal & Orange Hollywood',
      exportFormat: 'MP4',
      resolution: '4K',
    },
  ]);

  // Modals
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Undo / Redo History stack
  const [history, setHistory] = useState<TimelineClip[][]>([INITIAL_CLIPS]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Canvas Reference for scopes and export
  const viewportCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Playhead update animation loop
  useEffect(() => {
    let animId: number;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const delta = (now - lastTime) / 1000;
      lastTime = now;

      if (isPlaying) {
        setCurrentTime((prev) => {
          const next = prev + delta;
          if (next >= duration) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, duration]);

  // Handle Play/Pause
  const togglePlay = useCallback(() => {
    audioEngine.init();
    audioEngine.resume();
    setIsPlaying((prev) => !prev);
  }, []);

  // Keyboard Shortcuts (Space for Play/Pause, C for Split)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlay();
      } else if (e.code === 'KeyC') {
        // Split trigger
      } else if (e.code === 'KeyZ' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [togglePlay]);

  // Undo / Redo logic
  const handleUpdateClips = (newClips: TimelineClip[]) => {
    setClips(newClips);
    const newHistory = history.slice(0, historyIndex + 1);
    setHistory([...newHistory, newClips]);
    setHistoryIndex(newHistory.length);
  };

  const handleUndo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setClips(history[historyIndex - 1]);
    }
  };

  const handleRedo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setClips(history[historyIndex + 1]);
    }
  };

  // Switch to Photo Mode
  const handleModeChange = (newMode: EditorMode) => {
    setMode(newMode);
    if (newMode === 'photo') {
      setIsPlaying(false);
      // If no photo clip, load rich sample portrait
      const photoClip = clips.find((c) => c.type === 'photo');
      if (!photoClip) {
        const newPhotoClip: TimelineClip = {
          id: `photo-${Date.now()}`,
          trackId: 'video1',
          name: 'Cyberpunk Portrait RAW',
          type: 'photo',
          src: SAMPLE_PHOTOS[0].url,
          thumbnailUrl: SAMPLE_PHOTOS[0].thumbnail,
          startTime: 0,
          duration: 10,
          inPoint: 0,
          outPoint: 10,
          speed: 1,
          volume: 0,
          blendMode: 'source-over',
          keyframes: [{ id: 'kf-p1', time: 0, positionX: 0, positionY: 0, scale: 1, rotation: 0, opacity: 1 }],
          colorGrade: { ...DEFAULT_COLOR_GRADING },
          chromaKey: { enabled: false, targetColor: '#00d33b', similarity: 45, smoothness: 25, spillSuppression: 50, edgeFeather: 6, backgroundReplace: 'none' },
          mask: { enabled: false, type: 'none', inverted: false, feather: 15, x: 50, y: 50, width: 60, height: 60 },
        };
        handleUpdateClips([newPhotoClip, ...clips]);
        setSelectedClipId(newPhotoClip.id);
      }
    }
  };

  // AI Suggestion Handler
  const handleApplySuggestion = (sug: AISuggestion) => {
    if (!selectedClipId) return;
    const clip = clips.find((c) => c.id === selectedClipId);
    if (!clip) return;

    if (sug.changes.suggestedAspectRatio) {
      setAspectRatio(sug.changes.suggestedAspectRatio);
    }

    const updatedGrade: ColorGrading = {
      ...clip.colorGrade,
      ...(sug.changes as any),
    };

    const updatedClips = clips.map((c) =>
      c.id === selectedClipId ? { ...c, colorGrade: updatedGrade } : c
    );
    handleUpdateClips(updatedClips);

    setSuggestions((prev) =>
      prev.map((s) => (s.id === sug.id ? { ...s, applied: true } : s))
    );
  };

  const handleDismissSuggestion = (id: string) => {
    setSuggestions((prev) => prev.filter((s) => s.id !== id));
  };

  // One-tap intelligent Auto-Grade
  const handleTriggerAutoGrade = () => {
    if (!selectedClipId) return;
    const updatedClips = clips.map((c) => {
      if (c.id === selectedClipId) {
        return {
          ...c,
          colorGrade: {
            ...c.colorGrade,
            exposure: 8,
            contrast: 14,
            warmth: 10,
            vibrance: 16,
            highlights: -18,
            shadows: 20,
            lift: { r: -0.04, g: 0.02, b: 0.08, y: -0.02 },
            gain: { r: 0.12, g: 0.06, b: -0.05, y: 0.04 },
          },
        };
      }
      return c;
    });
    handleUpdateClips(updatedClips);
  };

  const activeClip = clips.find((c) => c.id === selectedClipId) || clips[0] || null;

  return (
    <div className="flex flex-col h-screen w-screen bg-[#090a0d] text-[#e1e4ea] overflow-hidden select-none">
      {/* Top Main Navigation Bar */}
      <Header
        mode={mode}
        onModeChange={handleModeChange}
        isProMode={isProMode}
        onToggleProMode={() => setIsProMode(!isProMode)}
        aspectRatio={aspectRatio}
        onAspectRatioChange={setAspectRatio}
        compareMode={compareMode}
        onToggleCompare={() => setCompareMode(!compareMode)}
        showScopes={showScopes}
        onToggleScopes={() => setShowScopes(!showScopes)}
        batchQueueCount={batchQueue.filter((q) => q.status === 'queued').length}
        onOpenBatch={() => setIsBatchOpen(true)}
        onOpenExport={() => setIsExportOpen(true)}
        onOpenTour={() => setIsOnboardingOpen(true)}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {/* Center Workspace (Left Rail + Canvas Viewport + Right Inspector) */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Media Library Rail */}
        <MediaLibraryRail
          mode={mode}
          onAddClip={(newClip) => {
            handleUpdateClips([...clips, newClip]);
            setSelectedClipId(newClip.id);
          }}
          onSetPhotoSrc={(url) => {
            if (activeClip) {
              const updated = clips.map((c) =>
                c.id === activeClip.id ? { ...c, src: url, thumbnailUrl: url } : c
              );
              handleUpdateClips(updated);
            }
          }}
        />

        {/* Center Viewport */}
        <Viewport
          mode={mode}
          aspectRatio={aspectRatio}
          currentTime={currentTime}
          duration={duration}
          isPlaying={isPlaying}
          compareMode={compareMode}
          onSeek={setCurrentTime}
          onTogglePlay={togglePlay}
          clips={clips}
          textOverlays={textOverlays}
          selectedClipId={selectedClipId}
          onCanvasRefReady={(canvas) => {
            viewportCanvasRef.current = canvas;
          }}
        />

        {/* Right Context-Aware Inspector */}
        <InspectorPanel
          mode={mode}
          isProMode={isProMode}
          activeClip={activeClip}
          onUpdateClip={(updated) => {
            handleUpdateClips(clips.map((c) => (c.id === updated.id ? updated : c)));
          }}
          suggestions={suggestions}
          onApplySuggestion={handleApplySuggestion}
          onDismissSuggestion={handleDismissSuggestion}
          enhancements={enhancements}
          onUpdateEnhancements={setEnhancements}
          currentTime={currentTime}
          onSelectAspectRatio={setAspectRatio}
          onTriggerAutoGrade={handleTriggerAutoGrade}
        />
      </div>

      {/* Bottom Premiere / Final Cut Multi-Track Timeline (Active in Video Mode) */}
      {mode === 'video' && (
        <Timeline
          duration={duration}
          currentTime={currentTime}
          onSeek={setCurrentTime}
          clips={clips}
          onClipsChange={handleUpdateClips}
          selectedClipId={selectedClipId}
          onSelectClip={setSelectedClipId}
          textOverlays={textOverlays}
          onTextOverlaysChange={setTextOverlays}
          snapToClips={snapToClips}
          onToggleSnap={() => setSnapToClips(!snapToClips)}
        />
      )}

      {/* Live Color Scopes Floating Panel */}
      <ScopesModal
        isOpen={showScopes}
        onClose={() => setShowScopes(false)}
        sourceCanvas={viewportCanvasRef.current}
        activeScopeTab={activeScopeTab}
        onSelectScopeTab={setActiveScopeTab}
      />

      {/* Batch Grade & Render Queue Modal */}
      <BatchExportModal
        isOpen={isBatchOpen}
        onClose={() => setIsBatchOpen(false)}
        queue={batchQueue}
        onUpdateQueue={setBatchQueue}
        activeGrade={activeClip?.colorGrade || DEFAULT_COLOR_GRADING}
      />

      {/* Master Export Dialog */}
      <ExportDialog
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        mode={mode}
        aspectRatio={aspectRatio}
        duration={duration}
        sourceCanvas={viewportCanvasRef.current}
      />

      {/* 3-Step Guided Tour */}
      <OnboardingGuide
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
      />
    </div>
  );
}
