import React, { useState, useEffect } from 'react';
import {
  FolderArchive,
  Play,
  Pause,
  Trash2,
  Download,
  Plus,
  X,
  CheckCircle2,
  Clock,
  Sparkles,
  HardDrive,
} from 'lucide-react';
import { BatchItem, ColorGrading } from '../types';
import { BUILTIN_LUTS } from '../constants/samples';

interface BatchExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  queue: BatchItem[];
  onUpdateQueue: React.Dispatch<React.SetStateAction<BatchItem[]>>;
  activeGrade: ColorGrading;
}

export const BatchExportModal: React.FC<BatchExportModalProps> = ({
  isOpen,
  onClose,
  queue,
  onUpdateQueue,
  activeGrade,
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedBatchLut, setSelectedBatchLut] = useState<string>('teal-orange');

  // Background render queue simulator
  useEffect(() => {
    if (!isProcessing) return;

    const interval = setInterval(() => {
      onUpdateQueue((prevQueue) => {
        let hasActive = false;
        const next = prevQueue.map((item) => {
          if (item.status === 'rendering') {
            hasActive = true;
            const newProg = item.progress + 15;
            if (newProg >= 100) {
              return { ...item, progress: 100, status: 'completed' as const };
            }
            return { ...item, progress: newProg };
          }
          return item;
        });

        // If no active item is rendering, find first queued item and start it
        if (!hasActive) {
          const firstQueuedIndex = next.findIndex((item) => item.status === 'queued');
          if (firstQueuedIndex !== -1) {
            next[firstQueuedIndex] = {
              ...next[firstQueuedIndex],
              status: 'rendering',
              progress: 5,
            };
          } else {
            // all done
            setIsProcessing(false);
          }
        }
        return next;
      });
    }, 600);

    return () => clearInterval(interval);
  }, [isProcessing, onUpdateQueue]);

  if (!isOpen) return null;

  const totalSizeMb = queue.reduce((acc, curr) => acc + curr.sizeMb, 0);

  const handleAddSampleBatch = () => {
    const newItems: BatchItem[] = [
      {
        id: `batch-${Date.now()}-1`,
        fileName: 'Drone_Coastal_Take_01.mp4',
        thumbnail:
          'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=300&q=80',
        sizeMb: 420,
        status: 'queued',
        progress: 0,
        appliedLut: selectedBatchLut,
        exportFormat: 'MP4',
        resolution: '4K',
      },
      {
        id: `batch-${Date.now()}-2`,
        fileName: 'Tokyo_Street_Night_Broll.mp4',
        thumbnail:
          'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=300&q=80',
        sizeMb: 580,
        status: 'queued',
        progress: 0,
        appliedLut: selectedBatchLut,
        exportFormat: 'MP4',
        resolution: '4K',
      },
      {
        id: `batch-${Date.now()}-3`,
        fileName: 'Portrait_Fashion_Still_RAW.jpg',
        thumbnail:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
        sizeMb: 45,
        status: 'queued',
        progress: 0,
        appliedLut: selectedBatchLut,
        exportFormat: 'JPEG',
        resolution: '4K',
      },
    ];
    onUpdateQueue([...queue, ...newItems]);
  };

  const handleClearCompleted = () => {
    onUpdateQueue(queue.filter((item) => item.status !== 'completed'));
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#13161f] border border-[#272c3d] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] text-xs select-none">
        {/* Modal Header */}
        <div className="p-4 bg-[#181c28] border-b border-[#272c3d] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <FolderArchive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-white">Batch Grade &amp; Render Queue</h3>
              <p className="text-[11px] text-zinc-400">
                Apply active color grading across entire media folders (Supports up to 10 GB)
              </p>
            </div>
          </div>
          <button
            id="batch-modal-close-btn"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Batch Controls Bar */}
        <div className="p-3 bg-[#151924] border-b border-[#242938] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 text-[11px]">Apply Grade / LUT:</span>
            <select
              id="batch-lut-select"
              value={selectedBatchLut}
              onChange={(e) => setSelectedBatchLut(e.target.value)}
              className="bg-[#1c2130] text-zinc-200 border border-[#2d3448] rounded px-2 py-1 text-xs outline-none"
            >
              <option value="active">Active Project Grade</option>
              {BUILTIN_LUTS.map((lut) => (
                <option key={lut.id} value={lut.id}>
                  {lut.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="batch-add-sample-btn"
              onClick={handleAddSampleBatch}
              className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#202636] hover:bg-[#2b3347] text-zinc-300 border border-[#2d3448] transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-blue-400" />
              <span>+ Add Media Files</span>
            </button>

            <button
              id="batch-start-queue-btn"
              onClick={() => setIsProcessing(!isProcessing)}
              disabled={queue.length === 0}
              className={`flex items-center gap-1.5 px-3 py-1 rounded font-semibold text-white transition-all disabled:opacity-40 ${
                isProcessing ? 'bg-amber-600 hover:bg-amber-500' : 'bg-blue-600 hover:bg-blue-500'
              }`}
            >
              {isProcessing ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Queue</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Render All ({queue.length})</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Queue Items List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {queue.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-zinc-500 text-center">
              <HardDrive className="w-10 h-10 mb-2 opacity-30" />
              <p className="text-sm font-medium text-zinc-400">Queue is empty</p>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm">
                Add video clips or photos to batch-process with identical color science in the background.
              </p>
              <button
                onClick={handleAddSampleBatch}
                className="mt-3 px-3 py-1.5 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 hover:bg-blue-600/30"
              >
                Load Sample Batch Clips
              </button>
            </div>
          ) : (
            queue.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-[#171b26] border border-[#242938] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.thumbnail}
                    alt=""
                    className="w-12 h-10 rounded-lg object-cover border border-[#2d3448] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="font-semibold text-zinc-200 truncate">{item.fileName}</p>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-500 mt-0.5">
                      <span>{item.sizeMb} MB</span>
                      <span>•</span>
                      <span>{item.resolution}</span>
                      <span>•</span>
                      <span className="text-blue-400 capitalize">{item.appliedLut}</span>
                    </div>
                  </div>
                </div>

                {/* Progress bar and status */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="w-28 text-right">
                    <div className="flex items-center justify-between text-[11px] mb-1">
                      <span className="capitalize text-zinc-400 flex items-center gap-1">
                        {item.status === 'completed' && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        )}
                        {item.status === 'rendering' && (
                          <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
                        )}
                        {item.status}
                      </span>
                      <span className="font-mono text-zinc-300">{item.progress}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          item.status === 'completed' ? 'bg-emerald-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => onUpdateQueue(queue.filter((q) => q.id !== item.id))}
                    className="p-1 rounded text-zinc-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info bar */}
        <div className="p-3 bg-[#181c28] border-t border-[#272c3d] flex items-center justify-between text-zinc-400 text-[11px]">
          <div>
            <span>Total Batch Size: </span>
            <span className="font-mono text-zinc-200 font-semibold">{totalSizeMb} MB / 10,000 MB</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleClearCompleted}
              className="px-2.5 py-1 rounded bg-[#202534] hover:bg-[#282f42] text-zinc-300"
            >
              Clear Completed
            </button>
            <button
              onClick={onClose}
              className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-white font-medium"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
