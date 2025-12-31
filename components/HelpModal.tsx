
import React from 'react';
import { X } from 'lucide-react';
import { SHAPE_CONFIGS } from '../constants';
import '../types';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-800 rounded-xl p-6 shadow-2xl">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-zinc-500 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        <h3 className="text-xl font-bold text-white mb-6">Gesture Guide</h3>

        <div className="space-y-4">
          {Object.values(SHAPE_CONFIGS).map((config) => (
            <div key={config.name} className="flex items-center justify-between p-3 bg-zinc-800/50 rounded-lg">
              <div>
                <p className="font-bold text-cyan-400">{config.name}</p>
                <p className="text-xs text-zinc-400">{config.description}</p>
              </div>
              <div className="text-right">
                <span className="inline-block px-2 py-1 bg-zinc-700 rounded text-xs font-mono text-white">
                  {config.gesture}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-6 border-t border-zinc-800">
          <h4 className="text-sm font-bold text-white mb-2">Interaction</h4>
          <div className="grid grid-cols-2 gap-4 text-xs text-zinc-400">
            <div>
              <span className="block text-white mb-1">Fist / Pinch</span>
              Attract particles strongly
            </div>
            <div>
              <span className="block text-white mb-1">Open Hand</span>
              Gentle swirl / float
            </div>
            <div>
              <span className="block text-white mb-1">Click (Mouse)</span>
              Attract particles
            </div>
            <div>
              <span className="block text-white mb-1">Move</span>
              Influence flow
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
