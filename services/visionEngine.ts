import { HandGestureState } from '../types';

export class VisionEngine {
  private hands: any;
  private camera: any;
  private videoElement: HTMLVideoElement;
  private onResultsCallback: (state: HandGestureState) => void;
  private fingerConfidenceBuffer: number[] = [];
  private pinchConfidenceBuffer: boolean[] = [];
  
  constructor(videoElement: HTMLVideoElement, onResults: (state: HandGestureState) => void) {
    this.videoElement = videoElement;
    this.onResultsCallback = onResults;
  }

  async init() {
    if (!window.Hands) {
      console.error('MediaPipe Hands not loaded');
      throw new Error('MediaPipe Hands not loaded');
    }

    this.hands = new window.Hands({
      locateFile: (file: string) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      },
    });

    this.hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5,
    });

    this.hands.onResults(this.handleResults);

    if (window.Camera) {
      this.camera = new window.Camera(this.videoElement, {
        onFrame: async () => {
          if (this.hands) {
             await this.hands.send({ image: this.videoElement });
          }
        },
        width: 640,
        height: 480,
      });
      await this.camera.start();
    } else {
      console.error('MediaPipe Camera not loaded');
      throw new Error('MediaPipe Camera not loaded');
    }
  }

  private dist(p1: any, p2: any) {
    return Math.hypot(p1.x - p2.x, p1.y - p2.y);
  }

  handleResults = (results: any) => {
    let fingersUp = 0;
    let isPinching = false;
    let handDetected = false;
    let position = { x: 0.5, y: 0.5 };

    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      handDetected = true;
      const landmarks = results.multiHandLandmarks[0];

      // Finger tip landmarks: 8, 12, 16, 20
      // Finger PIP landmarks: 6, 10, 14, 18
      const isFingerUp = (tipIdx: number, pipIdx: number) => landmarks[tipIdx].y < landmarks[pipIdx].y;
      
      if (isFingerUp(8, 6)) fingersUp++;
      if (isFingerUp(12, 10)) fingersUp++;
      if (isFingerUp(16, 14)) fingersUp++;
      if (isFingerUp(20, 18)) fingersUp++;

      // Thumb Tip (4) vs Index Knuckle (5)
      const thumbTip = landmarks[4];
      const indexKnuckle = landmarks[5];
      const wrist = landmarks[0];
      const middleKnuckle = landmarks[9];

      // Robust Thumb detection
      const thumbDist = this.dist(thumbTip, indexKnuckle);
      if (thumbDist > 0.1) fingersUp++;

      // Interaction Point: Index Tip (8)
      position = { x: landmarks[8].x, y: landmarks[8].y };

      // ROBUST PINCH DETECTION
      // Calculate hand scale (Wrist to Middle Knuckle)
      const handScale = this.dist(wrist, middleKnuckle);
      
      // Calculate pinch distance (Thumb tip to Index tip)
      const indexTip = landmarks[8];
      const rawPinchDist = this.dist(thumbTip, indexTip);
      
      // Normalize pinch distance by hand scale
      // Usually, if thumb and index tip distance is less than 40-50% of palm size, they are touching
      const normalizedPinchDist = rawPinchDist / Math.max(handScale, 0.01);
      const isExplicitPinching = normalizedPinchDist < 0.45;
      
      // Fist Detection (0 fingers up)
      const isFist = fingersUp === 0;

      // Temporary pinch state
      const rawIsPinching = isExplicitPinching || isFist;

      // TEMPORAL SMOOTHING for fingers count
      this.fingerConfidenceBuffer.push(fingersUp);
      if (this.fingerConfidenceBuffer.length > 10) this.fingerConfidenceBuffer.shift();
      const fingerCounts = this.fingerConfidenceBuffer.reduce((acc, val) => {
        acc[val] = (acc[val] || 0) + 1;
        return acc;
      }, {} as Record<number, number>);
      let maxFingers = 0;
      let fingerMode = fingersUp;
      for (const k in fingerCounts) {
        if (fingerCounts[k] > maxFingers) {
          maxFingers = fingerCounts[k];
          fingerMode = parseInt(k);
        }
      }
      fingersUp = fingerMode;

      // TEMPORAL SMOOTHING for pinch state
      this.pinchConfidenceBuffer.push(rawIsPinching);
      if (this.pinchConfidenceBuffer.length > 5) this.pinchConfidenceBuffer.shift();
      const pinchTrueCount = this.pinchConfidenceBuffer.filter(v => v).length;
      isPinching = pinchTrueCount > (this.pinchConfidenceBuffer.length / 2);

    } else {
        this.fingerConfidenceBuffer = [];
        this.pinchConfidenceBuffer = [];
    }

    this.onResultsCallback({
      fingersUp,
      isPinching,
      handDetected,
      position,
    });
  };

  async stop() {
    if (this.camera) {
      await this.camera.stop();
    }
    if (this.hands) {
      this.hands.close();
      this.hands = null;
    }
  }
}