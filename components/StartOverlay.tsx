
import React from 'react';
import { Play } from 'lucide-react';
import '../types';

interface StartOverlayProps {
  onStart: () => void;
  loading: boolean;
}

export const StartOverlay: React.FC<StartOverlayProps> = ({ onStart, loading }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm text-white">
      <div className="text-center max-w-lg p-8 border border-white/10 rounded-2xl bg-black/50 shadow-[0_0_50px_rgba(0,255,255,0.1)]">
        <h1 className="text-5xl font-bold mb-4 tracking-tighter bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
          NEBULA
        </h1>
        <p className="text-gray-400 mb-8 text-lg">
          Immersive Hand Control Experience
        </p>
        
        <div className="space-y-4 mb-8 text-left text-sm text-gray-500 bg-white/5 p-4 rounded-lg">
          <p>• Enable Camera for Hand Tracking</p>
          <p>• Enable Audio for Generative Sound</p>
          <p>• Use Gestures (1-5 fingers) to Morph Shapes</p>
          <p>• Pinch to Interact with Particles</p>
        </div>

        <button
          onClick={onStart}
          disabled={loading}
          className="group relative px-8 py-4 bg-white text-black font-bold rounded-full transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(255,255,255,0.5)] disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="flex items-center gap-2">
            {loading ? 'INITIALIZING...' : (
              <>
                ENTER EXPERIENCE <Play size={16} fill="currentColor" />
              </>
            )}
          </span>
        </button>
      </div>
    </div>
  );
};
