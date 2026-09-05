import React, { useState, useRef } from 'react';
import {
  Folder,
  Film,
  Image as ImageIcon,
  Upload,
  Sparkles,
  Layers,
  Music,
  Plus,
  Check,
} from 'lucide-react';
import { EditorMode, TimelineClip } from '../types';
import {
  SAMPLE_VIDEOS,
  SAMPLE_PHOTOS,
  DEFAULT_COLOR_GRADING,
  DEFAULT_CHROMA_KEY,
  DEFAULT_MASK,
} from '../constants/samples';

interface MediaLibraryRailProps {
  mode: EditorMode;
  onAddClip: (clip: TimelineClip) => void;
  onSetPhotoSrc: (url: string) => void;
}

export const MediaLibraryRail: React.FC<MediaLibraryRailProps> = ({
  mode,
  onAddClip,
  onSetPhotoSrc,
}) => {
  const [activePanel, setActivePanel] = useState<'media' | 'effects' | 'audio' | null>('media');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video');

    if (mode === 'photo' || !isVideo) {
      onSetPhotoSrc(fileUrl);
    } else {
      const newClip: TimelineClip = {
        id: `user-clip-${Date.now()}`,
        trackId: 'video1',
        name: file.name,
        type: 'video',
        src: fileUrl,
        startTime: 0,
        duration: 10,
        inPoint: 0,
        outPoint: 10,
        speed: 1.0,
        volume: 1.0,
        blendMode: 'source-over',
        keyframes: [{ id: `kf-${Date.now()}`, time: 0, positionX: 0, positionY: 0, scale: 1, rotation: 0, opacity: 1 }],
        colorGrade: { ...DEFAULT_COLOR_GRADING },
        chromaKey: { ...DEFAULT_CHROMA_KEY },
        mask: { ...DEFAULT_MASK },
      };
      onAddClip(newClip);
    }
  };

  const handleSelectSampleVideo = (sample: typeof SAMPLE_VIDEOS[0]) => {
    const newClip: TimelineClip = {
      id: `sample-clip-${Date.now()}`,
      trackId: 'video1',
      name: sample.title,
      type: 'video',
      src: sample.url,
      thumbnailUrl: sample.thumbnail,
      startTime: 0,
      duration: sample.duration,
      inPoint: 0,
      outPoint: sample.duration,
      speed: 1.0,
      volume: 0.9,
      blendMode: 'source-over',
      keyframes: [{ id: `kf-${Date.now()}`, time: 0, positionX: 0, positionY: 0, scale: 1, rotation: 0, opacity: 1 }],
      colorGrade: { ...DEFAULT_COLOR_GRADING },
      chromaKey: {
        ...DEFAULT_CHROMA_KEY,
        // If green screen sample, enable chroma key demo
        enabled: sample.id === 'green-screen-action',
      },
      mask: { ...DEFAULT_MASK },
    };
    onAddClip(newClip);
  };

  const handleSelectSamplePhoto = (sample: typeof SAMPLE_PHOTOS[0]) => {
    onSetPhotoSrc(sample.url);
  };

  return (
    <div className="flex h-full shrink-0 z-20 select-none">
      {/* Slim Left Icon Rail (CapCut / DaVinci desktop style) */}
      <div className="w-14 bg-[#101217] border-r border-[#222733] flex flex-col items-center py-3 gap-3">
        <button
          id="rail-media-btn"
          onClick={() => setActivePanel(activePanel === 'media' ? null : 'media')}
          title="Media Library & Import"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            activePanel === 'media'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1c202b]'
          }`}
        >
          <Folder className="w-4 h-4" />
        </button>

        <button
          id="rail-upload-btn"
          onClick={() => fileInputRef.current?.click()}
          title="Import Media (Video/Photo/Audio)"
          className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-400 hover:text-zinc-200 hover:bg-[#1c202b] transition-all"
        >
          <Upload className="w-4 h-4" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,image/*,audio/*"
          onChange={handleFileUpload}
          className="hidden"
        />

        <div className="w-8 h-px bg-[#222733] my-1" />

        <button
          id="rail-effects-btn"
          onClick={() => setActivePanel(activePanel === 'effects' ? null : 'effects')}
          title="Video Overlays & VFX"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            activePanel === 'effects'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1c202b]'
          }`}
        >
          <Sparkles className="w-4 h-4" />
        </button>

        <button
          id="rail-audio-btn"
          onClick={() => setActivePanel(activePanel === 'audio' ? null : 'audio')}
          title="Audio Engine & Soundtracks"
          className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${
            activePanel === 'audio'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'text-zinc-400 hover:text-zinc-200 hover:bg-[#1c202b]'
          }`}
        >
          <Music className="w-4 h-4" />
        </button>
      </div>

      {/* Flyout Sub-panel if open */}
      {activePanel && (
        <div className="w-64 bg-[#141720] border-r border-[#222733] flex flex-col h-full text-xs">
          {/* Header */}
          <div className="p-3 bg-[#171b26] border-b border-[#222733] flex items-center justify-between">
            <span className="font-semibold text-zinc-200 uppercase tracking-wider text-[11px]">
              {activePanel === 'media' && 'Media Assets'}
              {activePanel === 'effects' && 'Overlays & VFX'}
              {activePanel === 'audio' && 'Audio & Denoise'}
            </span>
            <button
              onClick={() => setActivePanel(null)}
              className="text-zinc-500 hover:text-zinc-300 text-xs"
            >
              ✕
            </button>
          </div>

          {/* Media Content */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {activePanel === 'media' && (
              <>
                {/* Upload Action Card */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#2b3346] hover:border-blue-500 rounded-xl p-3 text-center cursor-pointer transition-colors bg-[#11131a]"
                >
                  <Upload className="w-5 h-5 mx-auto text-blue-400 mb-1" />
                  <p className="font-semibold text-zinc-300">Import Media</p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">MP4, WebM, MOV, JPG, PNG</p>
                </div>

                {/* Built-in Sample Videos */}
                {mode === 'video' ? (
                  <div>
                    <span className="text-[10px] font-mono text-zinc-400 block mb-1.5 uppercase">
                      Sample 4K Video Footage
                    </span>
                    <div className="space-y-2">
                      {SAMPLE_VIDEOS.map((sample) => (
                        <div
                          key={sample.id}
                          onClick={() => handleSelectSampleVideo(sample)}
                          className="group relative rounded-lg overflow-hidden border border-[#262c3b] hover:border-blue-500 bg-[#11131a] cursor-pointer transition-all"
                        >
                          <img
                            src={sample.thumbnail}
                            alt=""
                            className="w-full h-20 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="p-2">
                            <div className="flex items-center justify-between">
                              <p className="font-semibold text-zinc-200 truncate text-[11px]">
                                {sample.title}
                              </p>
                              <span className="text-[9px] font-mono text-blue-400 px-1 py-0.5 rounded bg-blue-500/10">
                                {sample.resolution}
                              </span>
                            </div>
                            <p className="text-[10px] text-zinc-500 mt-0.5">{sample.duration}s • {sample.fps}fps</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>
                    <span className="text-[10px] font-mono text-zinc-400 block mb-1.5 uppercase">
                      Sample Studio Photos
                    </span>
                    <div className="space-y-2">
                      {SAMPLE_PHOTOS.map((sample) => (
                        <div
                          key={sample.id}
                          onClick={() => handleSelectSamplePhoto(sample)}
                          className="group relative rounded-lg overflow-hidden border border-[#262c3b] hover:border-blue-500 bg-[#11131a] cursor-pointer transition-all"
                        >
                          <img
                            src={sample.thumbnail}
                            alt=""
                            className="w-full h-24 object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="p-2">
                            <p className="font-semibold text-zinc-200 truncate text-[11px]">
                              {sample.title}
                            </p>
                            <span className="text-[10px] text-zinc-500">{sample.aspectRatio}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {activePanel === 'effects' && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-zinc-400 block uppercase">
                  Cinematic Light Leaks &amp; Overlays
                </span>
                <div
                  onClick={() => {
                    const overlayClip: TimelineClip = {
                      id: `overlay-${Date.now()}`,
                      trackId: 'overlay',
                      name: 'Warm Sun Flare Leak',
                      type: 'overlay',
                      src: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80',
                      startTime: 0,
                      duration: 6,
                      inPoint: 0,
                      outPoint: 6,
                      speed: 1,
                      volume: 0,
                      blendMode: 'screen',
                      keyframes: [
                        { id: `kf-1`, time: 0, positionX: 0, positionY: 0, scale: 1, rotation: 0, opacity: 0.2 },
                        { id: `kf-2`, time: 3, positionX: 10, positionY: -5, scale: 1.1, rotation: 2, opacity: 0.5 },
                        { id: `kf-3`, time: 6, positionX: 0, positionY: 0, scale: 1, rotation: 0, opacity: 0.1 },
                      ],
                      colorGrade: { ...DEFAULT_COLOR_GRADING },
                      chromaKey: { ...DEFAULT_CHROMA_KEY },
                      mask: { ...DEFAULT_MASK },
                    };
                    onAddClip(overlayClip);
                  }}
                  className="p-2 rounded-lg border border-[#282f40] hover:border-purple-500 bg-[#12141c] cursor-pointer flex items-center gap-2"
                >
                  <div className="w-10 h-10 rounded bg-gradient-to-tr from-amber-500 to-rose-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-zinc-200">Warm Sun Flare</p>
                    <p className="text-[10px] text-zinc-500">Screen blend • Dynamic pulse</p>
                  </div>
                </div>

                <div
                  onClick={() => {
                    const overlayClip: TimelineClip = {
                      id: `overlay-${Date.now()}`,
                      trackId: 'overlay',
                      name: 'Cyberpunk Smoke Dust',
                      type: 'overlay',
                      src: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=800&q=80',
                      startTime: 2,
                      duration: 6,
                      inPoint: 0,
                      outPoint: 6,
                      speed: 1,
                      volume: 0,
                      blendMode: 'screen',
                      keyframes: [
                        { id: `kf-1`, time: 2, positionX: 0, positionY: 0, scale: 1, rotation: 0, opacity: 0.3 },
                        { id: `kf-2`, time: 8, positionX: -15, positionY: 10, scale: 1.15, rotation: -3, opacity: 0.2 },
                      ],
                      colorGrade: { ...DEFAULT_COLOR_GRADING },
                      chromaKey: { ...DEFAULT_CHROMA_KEY },
                      mask: { ...DEFAULT_MASK },
                    };
                    onAddClip(overlayClip);
                  }}
                  className="p-2 rounded-lg border border-[#282f40] hover:border-purple-500 bg-[#12141c] cursor-pointer flex items-center gap-2"
                >
                  <div className="w-10 h-10 rounded bg-gradient-to-tr from-cyan-500 to-fuchsia-500 shrink-0" />
                  <div>
                    <p className="font-semibold text-zinc-200">Neon Particle Mist</p>
                    <p className="text-[10px] text-zinc-500">Screen blend • Ambient drift</p>
                  </div>
                </div>
              </div>
            )}

            {activePanel === 'audio' && (
              <div className="space-y-3">
                <span className="text-[10px] font-mono text-zinc-400 block uppercase">
                  Real-time Audio Graph
                </span>
                <div className="p-3 rounded-xl bg-[#101217] border border-[#282f40] space-y-2">
                  <div className="flex justify-between text-zinc-300">
                    <span>Neural High-Pass Filter</span>
                    <span className="font-mono text-emerald-400">80 Hz (Active)</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Dynamic Speech Leveler</span>
                    <span className="font-mono text-emerald-400">-24 dB (Active)</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Room HVAC Suppressor</span>
                    <span className="font-mono text-emerald-400">Auto</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
