
// Global type definitions and namespace augmentations
import React from 'react';

export enum ParticleShape {
  SPHERE = 'SPHERE',
  HEART = 'HEART',
  FLOWER = 'FLOWER',
  SATURN = 'SATURN',
  FIREWORKS = 'FIREWORKS',
}

export enum InteractionMode {
  MOUSE = 'MOUSE',
  HAND = 'HAND',
}

export interface HandGestureState {
  fingersUp: number;
  isPinching: boolean;
  handDetected: boolean;
  position: { x: number; y: number }; // Normalized 0-1
}

// Global types for MediaPipe and Browser APIs
declare global {
  interface Window {
    Hands: any;
    Camera: any;
    drawConnectors: any;
    drawLandmarks: any;
    HAND_CONNECTIONS: any;
    webkitAudioContext: typeof AudioContext;
  }

  /**
   * Augment the global JSX namespace to fix "Property '...' does not exist on type 'JSX.IntrinsicElements'"
   * This ensures standard HTML tags are recognized globally across all TSX files.
   */
  namespace JSX {
    interface IntrinsicElements {
      div: any;
      h1: any;
      h2: any;
      h3: any;
      h4: any;
      p: any;
      span: any;
      button: any;
      video: any;
      canvas: any;
      section: any;
      header: any;
      footer: any;
      [elemName: string]: any;
    }
  }
}

/**
 * Augment the 'react' module specifically. 
 * Modern JSX transforms (like react-jsx) look for IntrinsicElements within the React namespace.
 */
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      div: any;
      h1: any;
      h2: any;
      h3: any;
      h4: any;
      p: any;
      span: any;
      button: any;
      video: any;
      canvas: any;
      section: any;
      header: any;
      footer: any;
      [elemName: string]: any;
    }
  }
}

export interface ShapeConfig {
  name: string;
  gesture: string;
  description: string;
}
