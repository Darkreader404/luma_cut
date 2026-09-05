import React, { useRef, useEffect } from 'react';
import { Activity, X } from 'lucide-react';
import { renderHistogram, renderWaveform, renderVectorscope } from '../services/scopeEngine';

interface ScopesModalProps {
  isOpen: boolean;
  onClose: () => void;
  sourceCanvas: HTMLCanvasElement | null;
  activeScopeTab: 'all' | 'waveform' | 'vectorscope' | 'histogram';
  onSelectScopeTab: (tab: 'all' | 'waveform' | 'vectorscope' | 'histogram') => void;
}

export const ScopesModal: React.FC<ScopesModalProps> = ({
  isOpen,
  onClose,
  sourceCanvas,
  activeScopeTab,
  onSelectScopeTab,
}) => {
  const waveformRef = useRef<HTMLCanvasElement>(null);
  const vectorscopeRef = useRef<HTMLCanvasElement>(null);
  const histogramRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!isOpen || !sourceCanvas) return;

    let animId: number;
    const updateScopes = () => {
      if (waveformRef.current) renderWaveform(sourceCanvas, waveformRef.current);
      if (vectorscopeRef.current) renderVectorscope(sourceCanvas, vectorscopeRef.current);
      if (histogramRef.current) renderHistogram(sourceCanvas, histogramRef.current);
      animId = requestAnimationFrame(updateScopes);
    };

    updateScopes();
    return () => cancelAnimationFrame(animId);
  }, [isOpen, sourceCanvas]);

  if (!isOpen) return null;

  return (
    <div className="fixed bottom-20 right-4 z-40 w-96 bg-[#13161f] border border-[#272c3d] rounded-xl shadow-2xl shadow-black/80 overflow-hidden flex flex-col text-xs select-none backdrop-blur-md">
      {/* Scope Header */}
      <div className="h-9 px-3 bg-[#181c27] border-b border-[#272c3d] flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-blue-400" />
          <span className="font-semibold text-zinc-200">Color Scopes (DaVinci)</span>
        </div>

        <div className="flex items-center gap-1">
          <div className="flex bg-[#12141a] p-0.5 rounded border border-[#232736]">
            {(['all', 'waveform', 'vectorscope', 'histogram'] as const).map((tab) => (
              <button
                key={tab}
                id={`scope-tab-${tab}`}
                onClick={() => onSelectScopeTab(tab)}
                className={`px-1.5 py-0.5 rounded text-[10px] capitalize transition-all ${
                  activeScopeTab === tab ? 'bg-blue-600 text-white' : 'text-zinc-400'
                }`}
              >
                {tab === 'all' ? 'All' : tab.slice(0, 4)}
              </button>
            ))}
          </div>

          <button
            id="scope-close-btn"
            onClick={onClose}
            className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Scope Canvases Display */}
      <div className="p-3 space-y-3 bg-[#0d0f14] max-h-96 overflow-y-auto">
        {/* Waveform */}
        {(activeScopeTab === 'all' || activeScopeTab === 'waveform') && (
          <div>
            <div className="flex justify-between text-[10px] text-zinc-400 mb-1 font-mono">
              <span>WAVEFORM (IRE Luma Distribution)</span>
              <span>100 IRE</span>
            </div>
            <div className="border border-[#232736] rounded-lg overflow-hidden bg-black">
              <canvas ref={waveformRef} width={340} height={120} className="w-full h-28 block" />
            </div>
          </div>
        )}

        {/* Vectorscope */}
        {(activeScopeTab === 'all' || activeScopeTab === 'vectorscope') && (
          <div>
            <div className="flex justify-between text-[10px] text-zinc-400 mb-1 font-mono">
              <span>VECTORSCOPE (Chrominance / Hue Saturation)</span>
              <span>75% Graticule</span>
            </div>
            <div className="border border-[#232736] rounded-lg overflow-hidden bg-black flex justify-center py-1">
              <canvas
                ref={vectorscopeRef}
                width={200}
                height={160}
                className="w-44 h-36 block object-contain"
              />
            </div>
          </div>
        )}

        {/* Histogram */}
        {(activeScopeTab === 'all' || activeScopeTab === 'histogram') && (
          <div>
            <div className="flex justify-between text-[10px] text-zinc-400 mb-1 font-mono">
              <span>HISTOGRAM (RGB + Luma Channels)</span>
              <span>0-255</span>
            </div>
            <div className="border border-[#232736] rounded-lg overflow-hidden bg-black">
              <canvas ref={histogramRef} width={340} height={90} className="w-full h-24 block" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
