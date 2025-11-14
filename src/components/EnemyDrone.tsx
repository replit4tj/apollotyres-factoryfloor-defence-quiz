import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { Bay } from '../stores/gameStore';

interface EnemyDroneProps {
  bay: Bay;
}

export default function EnemyDrone({ bay }: EnemyDroneProps) {
  const droneRef = useRef<THREE.Mesh>(null);
  const [x, y, z] = bay.position;

  // Animate the drone - rotate and bob up/down
  useFrame(({ clock }) => {
    if (!droneRef.current) return;

    const time = clock.getElapsedTime();

    // Circular motion around the bay
    const radius = 3;
    const speed = 1;
    const offsetX = Math.cos(time * speed) * radius;
    const offsetZ = Math.sin(time * speed) * radius;

    // Bob up and down
    const bobHeight = Math.sin(time * 2) * 0.5;

    droneRef.current.position.set(x + offsetX, 8 + bobHeight, z + offsetZ);

    // Rotate the drone
    droneRef.current.rotation.y = time;
  });

  // Don't render if not active
  if (!bay.enemyDroneActive) return null;

  return (
    <mesh ref={droneRef} castShadow>
      <boxGeometry args={[1.5, 1.5, 1.5]} />
      <meshStandardMaterial
        color="#ff0000"
        emissive="#ff0000"
        emissiveIntensity={0.5}
      />
    </mesh>
  );
}
