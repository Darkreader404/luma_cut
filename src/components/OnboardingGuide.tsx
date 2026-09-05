import React, { useState } from 'react';
import { Sparkles, Video, Palette, Check, ArrowRight, X } from 'lucide-react';

interface OnboardingGuideProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OnboardingGuide: React.FC<OnboardingGuideProps> = ({ isOpen, onClose }) => {
  const [step, setStep] = useState(1);

  if (!isOpen) return null;

  const steps = [
    {
      step: 1,
      title: 'Dual Mode: Video & Photo in One App',
      icon: <Video className="w-6 h-6 text-blue-400" />,
      description:
        'Seamlessly toggle between Video and Photo editing with a shared engine. Simple mode keeps it clean with 5 essential sliders, while Pro mode unlocks full DaVinci Resolve color wheels, curves, and scopes.',
      badge: 'Step 1 of 3 • Workspace',
    },
    {
      step: 2,
      title: 'Premiere Timeline + Alight Keyframing',
      icon: <Sparkles className="w-6 h-6 text-purple-400" />,
      description:
        'Trim and split clips with the razor tool (C), animate smooth position, scale, rotation, and opacity transforms using diamond keyframes on each track, and stack overlays with screen blend modes.',
      badge: 'Step 2 of 3 • Timeline & Motion',
    },
    {
      step: 3,
      title: 'DaVinci Color Science & AI Magic',
      icon: <Palette className="w-6 h-6 text-amber-400" />,
      description:
        'Fine-tune Lift/Gamma/Gain color wheels, apply cinematic 3D LUTs, use green-screen chroma keying with edge spill suppression, and accept non-destructive Lightroom AI suggestions with one tap.',
      badge: 'Step 3 of 3 • Color & AI',
    },
  ];

  const currentStepData = steps[step - 1];

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 select-none">
      <div className="bg-[#13161f] border border-[#272c3d] rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col text-xs">
        {/* Top Header */}
        <div className="p-4 bg-[#181c28] border-b border-[#272c3d] flex items-center justify-between">
          <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {currentStepData.badge}
          </span>
          <button
            id="onboarding-close-btn"
            onClick={onClose}
            className="p-1 rounded text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-[#1d2230] border border-[#2b3245] flex items-center justify-center mx-auto shadow-lg">
            {currentStepData.icon}
          </div>

          <h3 className="font-bold text-lg text-white">{currentStepData.title}</h3>
          <p className="text-zinc-400 text-xs leading-relaxed max-w-sm mx-auto">
            {currentStepData.description}
          </p>

          {/* Dots */}
          <div className="flex justify-center gap-1.5 pt-2">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  i === step ? 'w-6 bg-blue-500' : 'w-1.5 bg-zinc-700'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#181c28] border-t border-[#272c3d] flex items-center justify-between">
          <button
            id="onboarding-skip-btn"
            onClick={onClose}
            className="px-3 py-1.5 text-zinc-400 hover:text-zinc-200"
          >
            Skip Tour
          </button>
          <button
            id="onboarding-next-btn"
            onClick={handleNext}
            className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/30"
          >
            <span>{step === 3 ? "Let's Create" : 'Next'}</span>
            {step === 3 ? <Check className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
};
