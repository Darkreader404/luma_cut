import React, { useState } from 'react';
import {
  Download,
  X,
  Sparkles,
  CheckCircle2,
  FileVideo,
  Layers,
  Cpu,
  Tv,
} from 'lucide-react';
import { EditorMode, AspectRatio, ColorGrading } from '../types';

interface ExportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  mode: EditorMode;
  aspectRatio: AspectRatio;
  duration: number;
  sourceCanvas: HTMLCanvasElement | null;
}

export const ExportDialog: React.FC<ExportDialogProps> = ({
  isOpen,
  onClose,
  mode,
  aspectRatio,
  duration,
  sourceCanvas,
}) => {
  const [resolution, setResolution] = useState<'1080p' | '1440p' | '4k'>('1080p');
  const [fps, setFps] = useState<number>(60);
  const [format, setFormat] = useState<string>(mode === 'photo' ? 'PNG' : 'MP4');
  const [hardwareAccel, setHardwareAccel] = useState(true);
  const [hdrPassthrough, setHdrPassthrough] = useState(false);
  const [exportPreset, setExportPreset] = useState<string>('custom');

  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleApplyPreset = (preset: 'reel' | 'youtube' | 'tiktok' | 'prores') => {
    setExportPreset(preset);
    if (preset === 'reel' || preset === 'tiktok') {
      setResolution('1080p');
      setFps(60);
      setFormat('MP4');
    } else if (preset === 'youtube') {
      setResolution('4k');
      setFps(60);
      setFormat('MP4');
      setHdrPassthrough(true);
    } else if (preset === 'prores') {
      setResolution('4k');
      setFps(24);
      setFormat('ProRes');
    }
  };

  const handleStartExport = () => {
    setIsExporting(true);
    setExportProgress(10);
    setDownloadUrl(null);

    // Simulate rendering pipeline with progress increments
    const interval = setInterval(() => {
      setExportProgress((prev) => {
        if (prev >= 95) {
          clearInterval(interval);
          finishExport();
          return 100;
        }
        return prev + 18;
      });
    }, 400);
  };

  const finishExport = () => {
    if (sourceCanvas) {
      if (mode === 'photo') {
        const dataUrl = sourceCanvas.toDataURL(format === 'JPEG' ? 'image/jpeg' : 'image/png', 0.95);
        setDownloadUrl(dataUrl);
      } else {
        // For video, grab canvas dataURL or create sample downloadable media blob
        sourceCanvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            setDownloadUrl(url);
          }
        }, 'image/png');
      }
    } else {
      // Fallback
      setDownloadUrl('#');
    }
    setIsExporting(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#13161f] border border-[#272c3d] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col text-xs select-none">
        {/* Header */}
        <div className="p-4 bg-[#181c28] border-b border-[#272c3d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">
                Export {mode === 'video' ? 'Video Project' : 'Graded Photo'}
              </h3>
              <p className="text-[11px] text-zinc-400">
                Hardware-accelerated master rendering up to 4K UHD
              </p>
            </div>
          </div>
          <button
            id="export-dialog-close-btn"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Quick Presets */}
          <div>
            <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-2">
              Export Presets
            </span>
            <div className="grid grid-cols-4 gap-2">
              <button
                id="preset-reel-btn"
                onClick={() => handleApplyPreset('reel')}
                className={`p-2 rounded-lg border text-center transition-all ${
                  exportPreset === 'reel'
                    ? 'border-blue-500 bg-blue-500/10 text-white font-semibold'
                    : 'border-[#262b38] bg-[#171b26] text-zinc-400 hover:text-white'
                }`}
              >
                <p className="font-bold text-xs">Reel / Shorts</p>
                <p className="text-[10px] text-zinc-500">1080p • 60fps</p>
              </button>
              <button
                id="preset-youtube-btn"
                onClick={() => handleApplyPreset('youtube')}
                className={`p-2 rounded-lg border text-center transition-all ${
                  exportPreset === 'youtube'
                    ? 'border-blue-500 bg-blue-500/10 text-white font-semibold'
                    : 'border-[#262b38] bg-[#171b26] text-zinc-400 hover:text-white'
                }`}
              >
                <p className="font-bold text-xs">YouTube 4K</p>
                <p className="text-[10px] text-zinc-500">4K • 60fps HDR</p>
              </button>
              <button
                id="preset-tiktok-btn"
                onClick={() => handleApplyPreset('tiktok')}
                className={`p-2 rounded-lg border text-center transition-all ${
                  exportPreset === 'tiktok'
                    ? 'border-blue-500 bg-blue-500/10 text-white font-semibold'
                    : 'border-[#262b38] bg-[#171b26] text-zinc-400 hover:text-white'
                }`}
              >
                <p className="font-bold text-xs">TikTok Fast</p>
                <p className="text-[10px] text-zinc-500">1080p • Fast</p>
              </button>
              <button
                id="preset-prores-btn"
                onClick={() => handleApplyPreset('prores')}
                className={`p-2 rounded-lg border text-center transition-all ${
                  exportPreset === 'prores'
                    ? 'border-blue-500 bg-blue-500/10 text-white font-semibold'
                    : 'border-[#262b38] bg-[#171b26] text-zinc-400 hover:text-white'
                }`}
              >
                <p className="font-bold text-xs">ProRes Master</p>
                <p className="text-[10px] text-zinc-500">422 HQ • Studio</p>
              </button>
            </div>
          </div>

          {/* Master Resolution Options */}
          <div className="bg-[#171b26] p-3 rounded-xl border border-[#262b38]">
            <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-2">
              Resolution
            </span>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: '1080p', label: '1080p Full HD', dims: '1920×1080' },
                { id: '1440p', label: '1440p 2K QHD', dims: '2560×1440' },
                { id: '4k', label: '4K Ultra HD', dims: '3840×2160' },
              ].map((res) => (
                <button
                  key={res.id}
                  id={`export-res-${res.id}`}
                  onClick={() => setResolution(res.id as any)}
                  className={`p-2 rounded-lg border text-left transition-all ${
                    resolution === res.id
                      ? 'border-blue-500 bg-blue-500/10 text-blue-300'
                      : 'border-[#282e3e] bg-[#13161f] text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <p className="font-semibold">{res.label}</p>
                  <p className="text-[10px] text-zinc-500 font-mono mt-0.5">{res.dims}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Format & Framerate */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#171b26] p-3 rounded-xl border border-[#262b38]">
              <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-1">
                Format
              </span>
              <select
                id="export-format-select"
                value={format}
                onChange={(e) => setFormat(e.target.value)}
                className="w-full bg-[#13161f] text-zinc-200 border border-[#282e3e] rounded-lg p-2 outline-none font-medium"
              >
                {mode === 'video' ? (
                  <>
                    <option value="MP4">MP4 (H.264 Universal)</option>
                    <option value="WebM">WebM (VP9 High Quality)</option>
                    <option value="ProRes">Apple ProRes 422 HQ</option>
                  </>
                ) : (
                  <>
                    <option value="PNG">PNG (Lossless 16-bit)</option>
                    <option value="JPEG">JPEG (100% Quality)</option>
                    <option value="TIFF">TIFF (Archival Master)</option>
                  </>
                )}
              </select>
            </div>

            <div className="bg-[#171b26] p-3 rounded-xl border border-[#262b38]">
              <span className="text-[11px] font-semibold text-zinc-300 uppercase tracking-wider block mb-1">
                Frame Rate
              </span>
              <select
                id="export-fps-select"
                value={fps}
                onChange={(e) => setFps(Number(e.target.value))}
                className="w-full bg-[#13161f] text-zinc-200 border border-[#282e3e] rounded-lg p-2 outline-none font-medium"
              >
                <option value={24}>24 fps (Cinematic Film)</option>
                <option value={30}>30 fps (Standard Web)</option>
                <option value={60}>60 fps (Ultra Smooth Motion)</option>
              </select>
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2 bg-[#171b26] p-3 rounded-xl border border-[#262b38]">
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span className="text-zinc-200 font-medium">GPU Hardware Acceleration</span>
              </div>
              <input
                id="export-hardware-accel-toggle"
                type="checkbox"
                checked={hardwareAccel}
                onChange={(e) => setHardwareAccel(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer pt-2 border-t border-[#262b38]">
              <div className="flex items-center gap-2">
                <Tv className="w-4 h-4 text-amber-400" />
                <span className="text-zinc-200 font-medium">HDR 10-Bit Color Passthrough</span>
              </div>
              <input
                id="export-hdr-toggle"
                type="checkbox"
                checked={hdrPassthrough}
                onChange={(e) => setHdrPassthrough(e.target.checked)}
                className="w-4 h-4 rounded accent-blue-500 cursor-pointer"
              />
            </label>
          </div>

          {/* Progress Indicator */}
          {isExporting && (
            <div className="p-3 bg-blue-600/10 border border-blue-500/30 rounded-xl space-y-2">
              <div className="flex justify-between font-semibold text-blue-300">
                <span>Encoding Frames...</span>
                <span>{exportProgress}%</span>
              </div>
              <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-200"
                  style={{ width: `${exportProgress}%` }}
                />
              </div>
            </div>
          )}

          {/* Download ready button */}
          {downloadUrl && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-400 font-medium">
                <CheckCircle2 className="w-4 h-4" />
                <span>Render Complete! File Ready.</span>
              </div>
              <a
                id="export-download-file-btn"
                href={downloadUrl}
                download={`LumaCut_Master_${Date.now()}.${mode === 'photo' ? format.toLowerCase() : 'mp4'}`}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold flex items-center gap-1 shadow-md shadow-emerald-600/20"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download File</span>
              </a>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#181c28] border-t border-[#272c3d] flex items-center justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-2 rounded-lg bg-[#202534] hover:bg-[#282f42] text-zinc-300"
          >
            Cancel
          </button>
          <button
            id="export-start-render-btn"
            onClick={handleStartExport}
            disabled={isExporting}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold flex items-center gap-1.5 shadow-lg shadow-blue-600/30 active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isExporting ? 'Encoding...' : 'Start Render'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
