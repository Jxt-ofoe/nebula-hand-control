export class AudioEngine {
  private context: AudioContext | null = null;
  private droneOscillator: OscillatorNode | null = null;
  private droneGain: GainNode | null = null;
  private filter: BiquadFilterNode | null = null;
  private isInitialized = false;

  constructor() {}

  async init() {
    if (this.isInitialized) return;

    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    this.context = new AudioContextClass();

    // Drone setup (Low frequency ambient)
    this.droneOscillator = this.context.createOscillator();
    this.droneOscillator.type = 'sine';
    this.droneOscillator.frequency.setValueAtTime(55, this.context.currentTime); // A1

    this.droneGain = this.context.createGain();
    this.droneGain.gain.setValueAtTime(0.1, this.context.currentTime);

    this.filter = this.context.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.setValueAtTime(200, this.context.currentTime);

    // Connect graph
    this.droneOscillator.connect(this.filter);
    this.filter.connect(this.droneGain);
    this.droneGain.connect(this.context.destination);

    this.droneOscillator.start();
    this.isInitialized = true;
  }

  setIntensity(intensity: number) {
    // Intensity is 0 (idle) to 1 (active interaction)
    if (!this.context || !this.filter || !this.droneGain || !this.droneOscillator) return;

    const now = this.context.currentTime;
    
    // Modulate Filter Frequency
    // 200Hz -> 2000Hz
    const targetFreq = 200 + (intensity * 1800);
    this.filter.frequency.setTargetAtTime(targetFreq, now, 0.1);

    // Modulate Volume
    // 0.1 -> 0.3
    const targetGain = 0.1 + (intensity * 0.2);
    this.droneGain.gain.setTargetAtTime(targetGain, now, 0.1);

    // Slight Pitch modulation
    // 55Hz -> 60Hz
    const targetPitch = 55 + (intensity * 5);
    this.droneOscillator.frequency.setTargetAtTime(targetPitch, now, 0.1);
  }

  triggerWhoosh() {
    if (!this.context) return;

    // Create noise buffer
    const bufferSize = this.context.sampleRate * 1.5; // 1.5 seconds
    const buffer = this.context.createBuffer(1, bufferSize, this.context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.context.createBufferSource();
    noise.buffer = buffer;

    const noiseFilter = this.context.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(400, this.context.currentTime);
    noiseFilter.Q.value = 1;

    // Automate filter sweep
    noiseFilter.frequency.exponentialRampToValueAtTime(1200, this.context.currentTime + 1);

    const noiseGain = this.context.createGain();
    noiseGain.gain.setValueAtTime(0.2, this.context.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, this.context.currentTime + 1.2);

    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.context.destination);

    noise.start();
  }

  resume() {
    if (this.context && this.context.state === 'suspended') {
      this.context.resume();
    }
  }
}

export const audioEngine = new AudioEngine();
