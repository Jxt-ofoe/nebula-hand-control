import { ParticleShape, ShapeConfig } from './types';

export const PARTICLE_COUNT = 15000;
export const ANIMATION_SPEED = 0.05; // Lerp speed for morphing

// Map shapes to human-readable configs
export const SHAPE_CONFIGS: Record<ParticleShape, ShapeConfig> = {
  [ParticleShape.SPHERE]: { name: 'Sphere', gesture: '1 Finger / Default', description: 'Equidistant distribution' },
  [ParticleShape.FLOWER]: { name: 'Flower', gesture: '2 Fingers', description: 'Mathematical rose curve' },
  [ParticleShape.SATURN]: { name: 'Saturn', gesture: '3 Fingers', description: 'Planetary ring system' },
  [ParticleShape.HEART]: { name: 'Heart', gesture: '4 Fingers', description: 'Parametric heart shape' },
  [ParticleShape.FIREWORKS]: { name: 'Fireworks', gesture: '5 Fingers (Open)', description: 'Explosive burst' },
};

export const COLORS = {
  primary: '#00ffff',
  secondary: '#ff00ff',
  tertiary: '#ffff00',
  base: '#ffffff'
};
