import React, { useEffect, useRef, useState, useCallback } from 'react';
import { HelpCircle } from 'lucide-react';
import { VisualEngine } from './services/visualEngine';
import { VisionEngine } from './services/visionEngine';
import { AudioEngine, audioEngine } from './services/audioEngine';
import { StartOverlay } from './components/StartOverlay';
import { HUD } from './components/HUD';
import { Controls } from './components/Controls';
import { HelpModal } from './components/HelpModal';
import { ParticleShape, HandGestureState, InteractionMode } from './types';

function App() {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  
  const [visualEngine, setVisualEngine] = useState<VisualEngine | null>(null);
  const [visionEngine, setVisionEngine] = useState<VisionEngine | null>(null);
  
  const [hasStarted, setHasStarted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  
  const [interactionMode, setInteractionMode] = useState<InteractionMode>(InteractionMode.MOUSE);
  const [currentShape, setCurrentShape] = useState<ParticleShape>(ParticleShape.SPHERE);
  const [gestureState, setGestureState] = useState<HandGestureState>({
    fingersUp: 0,
    isPinching: false,
    handDetected: false,
    position: { x: 0.5, y: 0.5 }
  });

  // Handle shape changes from Gestures
  useEffect(() => {
    if (interactionMode === InteractionMode.HAND && gestureState.handDetected) {
      let newShape = currentShape;
      // Simple mapping logic
      switch(gestureState.fingersUp) {
        case 2: newShape = ParticleShape.FLOWER; break;
        case 3: newShape = ParticleShape.SATURN; break;
        case 4: newShape = ParticleShape.HEART; break;
        case 5: newShape = ParticleShape.FIREWORKS; break;
        // Case 0 or 1 usually keeps current or defaults to sphere, let's keep it sticky
      }
      
      if (newShape !== currentShape) {
        changeShape(newShape);
      }
    }
  }, [gestureState.fingersUp, gestureState.handDetected, interactionMode]);

  // Update Visual Engine with Interaction Data
  useEffect(() => {
    if (!visualEngine) return;

    if (interactionMode === InteractionMode.HAND) {
      // Use gesture position
      // MediaPipe coords are 0-1, y is top-down. ThreeJS logic handles projection in engine.
      visualEngine.updateInteraction(gestureState.position.x, gestureState.position.y, gestureState.isPinching);
      
      // Update Audio intensity based on pinch
      audioEngine.setIntensity(gestureState.isPinching ? 1.0 : 0.0);
    } 
    // Mouse interaction is handled via event listeners on window in App component below
  }, [gestureState, interactionMode, visualEngine]);


  const changeShape = useCallback((shape: ParticleShape) => {
    setCurrentShape(shape);
    visualEngine?.setShape(shape);
    audioEngine.triggerWhoosh();
  }, [visualEngine]);

  const handleStart = async () => {
    setIsLoading(true);
    await audioEngine.init();
    
    // Init Vision
    if (videoRef.current) {
      const vEngine = new VisionEngine(videoRef.current, (state) => {
        setGestureState(state);
      });
      try {
        await vEngine.init();
        setVisionEngine(vEngine);
        setInteractionMode(InteractionMode.HAND);
      } catch (e) {
        console.error("Camera init failed, falling back to mouse", e);
        setInteractionMode(InteractionMode.MOUSE);
      }
    } else {
      console.warn("Video ref missing during init");
      setInteractionMode(InteractionMode.MOUSE);
    }

    // Init Visuals
    if (containerRef.current && !visualEngine) {
      const vEngine = new VisualEngine(containerRef.current);
      vEngine.animate();
      setVisualEngine(vEngine);
    }

    setIsLoading(false);
    setHasStarted(true);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (interactionMode !== InteractionMode.MOUSE || !visualEngine) return;
    const x = e.clientX / window.innerWidth;
    const y = e.clientY / window.innerHeight;
    const isClicking = e.buttons > 0;
    
    visualEngine.updateInteraction(x, y, isClicking);
    audioEngine.setIntensity(isClicking ? 0.8 : 0.2); // Mouse always has slight intensity if moving? Or just clicking.
  }, [interactionMode, visualEngine]);

  useEffect(() => {
    if (hasStarted) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mousedown', handleMouseMove);
      window.addEventListener('mouseup', handleMouseMove);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseMove);
    };
  }, [hasStarted, handleMouseMove]);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      {/* 3D Container */}
      <div ref={containerRef} className="absolute inset-0 z-0" />

      {!hasStarted && <StartOverlay onStart={handleStart} loading={isLoading} />}

      {/* Always render HUD to ensure videoRef is available for initialization */}
      <HUD 
        currentShape={currentShape} 
        gestureState={gestureState} 
        videoRef={videoRef}
        isCameraActive={interactionMode === InteractionMode.HAND}
        visible={hasStarted}
      />
          
      {hasStarted && (
        <>
          <Controls 
            currentShape={currentShape} 
            onShapeChange={changeShape}
            interactionMode={interactionMode}
            toggleMode={() => setInteractionMode(prev => prev === 'HAND' ? 'MOUSE' : 'HAND')}
          />

          <button 
            onClick={() => setIsHelpOpen(true)}
            className="fixed top-6 right-6 z-30 text-white/50 hover:text-white transition-colors p-2 bg-black/20 rounded-full backdrop-blur-sm"
          >
            <HelpCircle size={24} />
          </button>
        </>
      )}

      <HelpModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />
    </div>
  );
}

export default App;