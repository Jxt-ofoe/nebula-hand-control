import React, { useRef, useEffect } from 'react';
import { ParticleShape } from '../types';
import { HandGestureState } from '../types';

interface HUDProps {
  currentShape: ParticleShape;
  gestureState: HandGestureState;
  videoRef: React.RefObject<HTMLVideoElement>;
  isCameraActive: boolean;
  visible: boolean;
}

export const HUD: React.FC<HUDProps> = ({ currentShape, gestureState, videoRef, isCameraActive, visible }) => {
  return (
    <div className={`pointer-events-none fixed inset-0 z-10 p-6 flex flex-col justify-between transition-opacity duration-500 ${visible ? 'opacity-100' : 'opacity-0'}`}>
      {/* Header Info */}
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold tracking-widest text-white/80">NEBULA CONTROL</h2>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-2 h-2 rounded-full ${gestureState.handDetected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
            <span className="text-xs font-mono text-white/50">
              {gestureState.handDetected ? 'SYSTEM ONLINE' : 'SEARCHING INPUT...'}
            </span>
          </div>
        </div>
        
        <div className="text-right">
          <div className="text-4xl font-black text-white/10">{currentShape}</div>
          {gestureState.handDetected && (
            <div className="text-sm font-mono text-cyan-400 mt-1">
              FINGERS: {gestureState.fingersUp} | ACTION: {gestureState.isPinching ? 'FIST/PINCH (ATTRACT)' : 'OPEN (FLOAT)'}
            </div>
          )}
        </div>
      </div>

      {/* Camera Feed Preview - Bottom Left */}
      <div className="absolute bottom-6 left-6 w-32 h-24 rounded-lg overflow-hidden border border-white/10 bg-black/50 backdrop-blur-sm transition-all duration-300">
        {!isCameraActive && (
           <div className="w-full h-full flex items-center justify-center text-xs text-white/30 text-center p-2">
             Camera Disabled / Mouse Mode
           </div>
        )}
        <video
          ref={videoRef}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity ${!isCameraActive ? 'opacity-0' : (gestureState.handDetected ? 'opacity-80' : 'opacity-40 grayscale')}`}
          style={{ transform: 'scaleX(-1)' }}
          playsInline
          autoPlay
          muted
          width="640"
          height="480"
        />
        {gestureState.handDetected && (
           <div className="absolute inset-0 border-2 border-green-500/50 rounded-lg animate-pulse" />
        )}
      </div>
    </div>
  );
};