import React from 'react';
import { ParticleShape } from '../types';
import { SHAPE_CONFIGS } from '../constants';
import { MousePointer2, Hand } from 'lucide-react';

interface ControlsProps {
  currentShape: ParticleShape;
  onShapeChange: (shape: ParticleShape) => void;
  interactionMode: 'MOUSE' | 'HAND';
  toggleMode: () => void;
}

export const Controls: React.FC<ControlsProps> = ({ currentShape, onShapeChange, interactionMode, toggleMode }) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 flex flex-col items-center justify-end pb-8 pointer-events-none">
      <div className="flex items-center gap-2 pointer-events-auto bg-black/50 backdrop-blur-md p-2 rounded-full border border-white/10 mb-4">
        {Object.values(ParticleShape).map((shape) => (
          <button
            key={shape}
            onClick={() => onShapeChange(shape)}
            className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
              currentShape === shape
                ? 'bg-white text-black shadow-[0_0_15px_rgba(255,255,255,0.4)]'
                : 'text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            {SHAPE_CONFIGS[shape].name}
          </button>
        ))}
      </div>

      <button 
        onClick={toggleMode}
        className="pointer-events-auto flex items-center gap-2 text-[10px] uppercase tracking-widest text-white/40 hover:text-white transition-colors"
      >
        Input Mode: 
        <span className="flex items-center gap-1 font-bold text-cyan-400">
          {interactionMode === 'HAND' ? <Hand size={12} /> : <MousePointer2 size={12} />}
          {interactionMode}
        </span>
      </button>
    </div>
  );
};