import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import * as THREE from 'three';
import useGameStore from '../stores/gameStore';

export default function Boss() {
  const bossRef = useRef<THREE.Mesh>(null);
  const bossActive = useGameStore((state) => state.bossActive);
  const bossHealth = useGameStore((state) => state.bossHealth);

  // Animate the boss - slow rotation and pulsing
  useFrame(({ clock }) => {
    if (!bossRef.current || !bossActive) return;

    const time = clock.getElapsedTime();

    // Slow rotation
    bossRef.current.rotation.y = time * 0.3;
    bossRef.current.rotation.x = Math.sin(time * 0.5) * 0.1;

    // Pulsing scale
    const scale = 1 + Math.sin(time * 2) * 0.05;
    bossRef.current.scale.set(scale, scale, scale);
  });

  if (!bossActive) return null;

  return (
    <group position={[0, 10, 0]}>
      {/* Boss cube */}
      <mesh ref={bossRef} castShadow>
        <boxGeometry args={[15, 15, 15]} />
        <meshStandardMaterial
          color="#ff0000"
          emissive="#ff0000"
          emissiveIntensity={0.5}
          metalness={0.8}
          roughness={0.2}
        />
      </mesh>

      {/* Boss health indicator text */}
      <Text
        position={[0, 10, 0]}
        fontSize={1.5}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        BOSS
      </Text>

      <Text
        position={[0, 8.5, 0]}
        fontSize={0.8}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        HP: {bossHealth}
      </Text>

      {/* Rotating ring around boss */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[12, 0.3, 16, 32]} />
        <meshStandardMaterial
          color="#ff4400"
          emissive="#ff4400"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* Point light for dramatic effect */}
      <pointLight position={[0, 0, 0]} intensity={2} color="#ff0000" distance={30} />
    </group>
  );
}
