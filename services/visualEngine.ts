import * as THREE from 'three';
import { ParticleShape } from '../types';
import { PARTICLE_COUNT, ANIMATION_SPEED } from '../constants';

export class VisualEngine {
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private renderer: THREE.WebGLRenderer;
  private particles: THREE.Points;
  private geometry: THREE.BufferGeometry;
  private targetPositions: Float32Array;
  private animationId: number | null = null;
  private container: HTMLElement;
  
  // Interaction state
  private worldInteractionPos = new THREE.Vector3(0, 0, 0);
  private localInteractionPos = new THREE.Vector3(0, 0, 0);
  private interactionStrength = 0;

  // Visual feedback elements
  private interactionOrb: THREE.Mesh;
  private orbMaterial: THREE.MeshBasicMaterial;
  
  constructor(container: HTMLElement) {
    this.container = container;
    
    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.FogExp2(0x000000, 0.002);
    
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.z = 30;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);

    // Interaction Orb Setup
    const orbGeo = new THREE.SphereGeometry(0.8, 32, 32);
    this.orbMaterial = new THREE.MeshBasicMaterial({
      color: 0x00ffff,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending
    });
    this.interactionOrb = new THREE.Mesh(orbGeo, this.orbMaterial);
    this.scene.add(this.interactionOrb);

    // Particles Setup
    this.geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const colors = new Float32Array(PARTICLE_COUNT * 3);
    
    for (let i = 0; i < PARTICLE_COUNT * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 50;
      colors[i] = 1;
    }

    this.geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    this.targetPositions = new Float32Array(positions);

    const material = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      transparent: true,
      opacity: 0.8
    });

    this.particles = new THREE.Points(this.geometry, material);
    this.scene.add(this.particles);

    this.setShape(ParticleShape.SPHERE);

    window.addEventListener('resize', this.handleResize);
  }

  handleResize = () => {
    if (!this.camera || !this.renderer) return;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  };

  calculateShapePositions(shape: ParticleShape) {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const r = 10;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      let x = 0, y = 0, z = 0;

      switch (shape) {
        case ParticleShape.SPHERE: {
          const phi = Math.acos(-1 + (2 * i) / PARTICLE_COUNT);
          const theta = Math.sqrt(PARTICLE_COUNT * Math.PI) * phi;
          x = r * Math.cos(theta) * Math.sin(phi);
          y = r * Math.sin(theta) * Math.sin(phi);
          z = r * Math.cos(phi);
          break;
        }
        case ParticleShape.HEART: {
          const t = (i / PARTICLE_COUNT) * Math.PI * 2;
          const scale = 0.5;
          x = scale * 16 * Math.pow(Math.sin(t), 3);
          y = scale * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          z = (Math.random() - 0.5) * 5;
          x += (Math.random() - 0.5);
          y += (Math.random() - 0.5);
          break;
        }
        case ParticleShape.FLOWER: {
          const u = (i / PARTICLE_COUNT) * Math.PI * 12;
          const k = 4;
          const rad = r * Math.cos(k * u);
          x = rad * Math.cos(u);
          y = rad * Math.sin(u);
          z = (Math.random() - 0.5) * 5;
          break;
        }
        case ParticleShape.SATURN: {
          if (i < PARTICLE_COUNT * 0.3) {
             const phi = Math.acos(-1 + (2 * i) / (PARTICLE_COUNT * 0.3));
             const theta = Math.sqrt((PARTICLE_COUNT * 0.3) * Math.PI) * phi;
             x = (r * 0.4) * Math.cos(theta) * Math.sin(phi);
             y = (r * 0.4) * Math.sin(theta) * Math.sin(phi);
             z = (r * 0.4) * Math.cos(phi);
          } else {
            const angle = Math.random() * Math.PI * 2;
            const dist = r * 1.2 + Math.random() * 5;
            x = Math.cos(angle) * dist;
            y = (Math.random() - 0.5) * 0.5;
            z = Math.sin(angle) * dist;
            const tempY = y;
            const tempZ = z;
            const tilt = Math.PI / 6;
            y = tempY * Math.cos(tilt) - tempZ * Math.sin(tilt);
            z = tempY * Math.sin(tilt) + tempZ * Math.cos(tilt);
          }
          break;
        }
        case ParticleShape.FIREWORKS: {
          const theta = Math.random() * Math.PI * 2;
          const phi = Math.acos((Math.random() * 2) - 1);
          const dist = Math.random() * r * 2;
          x = dist * Math.sin(phi) * Math.cos(theta);
          y = dist * Math.sin(phi) * Math.sin(theta);
          z = dist * Math.cos(phi);
          break;
        }
      }

      positions[idx] = x;
      positions[idx + 1] = y;
      positions[idx + 2] = z;
    }
    return positions;
  }

  setShape(shape: ParticleShape) {
    const newPositions = this.calculateShapePositions(shape);
    for (let i = 0; i < newPositions.length; i++) {
      this.targetPositions[i] = newPositions[i];
    }
  }

  updateInteraction(x: number, y: number, isAttracting: boolean) {
    const vector = new THREE.Vector3();
    vector.set((x * 2) - 1, -(y * 2) + 1, 0.5);
    vector.unproject(this.camera);
    const dir = vector.sub(this.camera.position).normalize();
    const distance = -this.camera.position.z / dir.z;
    const pos = this.camera.position.clone().add(dir.multiplyScalar(distance));
    
    this.worldInteractionPos.copy(pos);
    this.interactionStrength = isAttracting ? 1 : 0;
  }

  animate = () => {
    this.animationId = requestAnimationFrame(this.animate);
    
    const positions = this.geometry.attributes.position.array as Float32Array;
    const colors = this.geometry.attributes.color.array as Float32Array;
    const time = Date.now() * 0.001;
    
    this.particles.rotation.y += 0.002;
    this.particles.rotation.z += 0.001;

    // Interaction Orb Feedback
    this.interactionOrb.position.copy(this.worldInteractionPos);
    const targetOpacity = this.interactionStrength > 0.5 ? 0.6 + Math.sin(time * 10) * 0.2 : 0;
    this.orbMaterial.opacity += (targetOpacity - this.orbMaterial.opacity) * 0.2;
    const orbScale = 1.0 + Math.sin(time * 15) * 0.2;
    this.interactionOrb.scale.set(orbScale, orbScale, orbScale);

    // Transform world interaction position to local space of the particle system
    this.localInteractionPos.copy(this.worldInteractionPos);
    this.particles.worldToLocal(this.localInteractionPos);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const idx = i * 3;
      
      positions[idx] += (this.targetPositions[idx] - positions[idx]) * ANIMATION_SPEED;
      positions[idx + 1] += (this.targetPositions[idx + 1] - positions[idx + 1]) * ANIMATION_SPEED;
      positions[idx + 2] += (this.targetPositions[idx + 2] - positions[idx + 2]) * ANIMATION_SPEED;

      const px = positions[idx];
      const py = positions[idx + 1];
      const pz = positions[idx + 2];
      
      const dx = px - this.localInteractionPos.x;
      const dy = py - this.localInteractionPos.y;
      const dz = pz - this.localInteractionPos.z;
      const distSq = dx*dx + dy*dy + dz*dz;
      
      if (this.interactionStrength > 0.5) {
        if (distSq < 100) {
          const force = (10 - Math.sqrt(distSq)) * 0.05;
          positions[idx] -= dx * force;
          positions[idx + 1] -= dy * force;
          positions[idx + 2] -= dz * force;
        }
      } else {
        if (distSq < 25) {
          const force = (5 - Math.sqrt(distSq)) * 0.02;
          positions[idx] += dx * force;
          positions[idx + 1] += dy * force;
          positions[idx + 2] += dz * force;
        }
      }

      const h = (i / PARTICLE_COUNT + time * 0.1) % 1;
      const s = 0.8;
      const l = 0.5 + (positions[idx + 2] / 20) * 0.2;
      
      const color = new THREE.Color().setHSL(h, s, l);
      colors[idx] = color.r;
      colors[idx + 1] = color.g;
      colors[idx + 2] = color.b;
    }

    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.color.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  };

  dispose() {
    if (this.animationId) cancelAnimationFrame(this.animationId);
    window.removeEventListener('resize', this.handleResize);
    this.renderer.dispose();
    this.geometry.dispose();
    if (this.container.contains(this.renderer.domElement)) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}