import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleExplosionProps {
  position: [number, number, number];
  active: boolean;
}

export default function ParticleExplosion({ position, active }: ParticleExplosionProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const velocities = useRef<THREE.Vector3[]>([]);
  const lifetimes = useRef<number[]>([]);
  const startTime = useRef<number>(Date.now());

  const particleCount = 50;

  // Initialize particle velocities
  useMemo(() => {
    velocities.current = [];
    lifetimes.current = [];
    for (let i = 0; i < particleCount; i++) {
      const velocity = new THREE.Vector3(
        (Math.random() - 0.5) * 0.2,
        Math.random() * 0.3,
        (Math.random() - 0.5) * 0.2
      );
      velocities.current.push(velocity);
      lifetimes.current.push(Math.random() * 1 + 0.5);
    }
  }, [active]);

  // Create particle positions
  const positions = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;
    }
    return pos;
  }, [active]);

  // Animate particles
  useFrame(() => {
    if (!particlesRef.current || !active) return;

    const elapsed = (Date.now() - startTime.current) / 1000;
    const geometry = particlesRef.current.geometry;
    const posArray = geometry.attributes.position.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      if (elapsed < lifetimes.current[i]) {
        const vel = velocities.current[i];
        posArray[i * 3] += vel.x;
        posArray[i * 3 + 1] += vel.y - elapsed * 0.1; // Gravity
        posArray[i * 3 + 2] += vel.z;
      }
    }

    geometry.attributes.position.needsUpdate = true;
  });

  if (!active) return null;

  return (
    <points ref={particlesRef} position={position}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={particleCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.3}
        color="#ff6600"
        transparent
        opacity={0.8}
        sizeAttenuation
      />
    </points>
  );
}
