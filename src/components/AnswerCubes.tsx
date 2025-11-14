import { Text } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useMemo } from 'react';
import * as THREE from 'three';
import useGameStore from '../stores/gameStore';

export default function AnswerCubes() {
  const { camera } = useThree();
  const activeQuiz = useGameStore((state) => state.activeQuiz);
  const quizActive = useGameStore((state) => state.quizActive);

  const positions = useMemo(() => {
    if (!quizActive || !activeQuiz) return null;

    // Get camera forward direction
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);

    // Get camera position
    const cameraPos = camera.position.clone();

    // Calculate positions for answer cubes in front of camera
    const distance = 8;
    const centerPos = cameraPos.clone().add(cameraDirection.multiplyScalar(distance));

    // Calculate right vector
    const up = new THREE.Vector3(0, 1, 0);
    const right = new THREE.Vector3().crossVectors(cameraDirection, up).normalize();

    // Position cubes to the left and right
    const spacing = 5;
    const leftPos = centerPos.clone().add(right.clone().multiplyScalar(-spacing));
    const rightPos = centerPos.clone().add(right.clone().multiplyScalar(spacing));

    return { left: leftPos, right: rightPos };
  }, [quizActive, activeQuiz, camera]);

  if (!quizActive || !activeQuiz || !positions) {
    return null;
  }

  return (
    <>
      {/* Option A cube (left) */}
      <group position={positions.left}>
        <mesh userData={{ isAnswerCube: 0 }}>
          <boxGeometry args={[3, 3, 3]} />
          <meshStandardMaterial
            color="#00ff00"
            wireframe
            emissive="#00ff00"
            emissiveIntensity={0.2}
          />
        </mesh>

        {/* Option A text */}
        <Text
          position={[0, 0, 1.6]}
          fontSize={0.4}
          color="white"
          anchorX="center"
          anchorY="middle"
          maxWidth={2.5}
        >
          A
        </Text>

        <Text
          position={[0, -0.5, 1.6]}
          fontSize={0.25}
          color="white"
          anchorX="center"
          anchorY="middle"
          maxWidth={2.5}
        >
          {activeQuiz.options[0]}
        </Text>

        {/* Glowing center point for aiming */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial
            color="#00ff00"
            emissive="#00ff00"
            emissiveIntensity={1}
          />
        </mesh>
      </group>

      {/* Option B cube (right) */}
      <group position={positions.right}>
        <mesh userData={{ isAnswerCube: 1 }}>
          <boxGeometry args={[3, 3, 3]} />
          <meshStandardMaterial
            color="#00ff00"
            wireframe
            emissive="#00ff00"
            emissiveIntensity={0.2}
          />
        </mesh>

        {/* Option B text */}
        <Text
          position={[0, 0, 1.6]}
          fontSize={0.4}
          color="white"
          anchorX="center"
          anchorY="middle"
          maxWidth={2.5}
        >
          B
        </Text>

        <Text
          position={[0, -0.5, 1.6]}
          fontSize={0.25}
          color="white"
          anchorX="center"
          anchorY="middle"
          maxWidth={2.5}
        >
          {activeQuiz.options[1]}
        </Text>

        {/* Glowing center point for aiming */}
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshStandardMaterial
            color="#00ff00"
            emissive="#00ff00"
            emissiveIntensity={1}
          />
        </mesh>
      </group>

      {/* Crosshair helper */}
      <group position={camera.position.clone().add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(5))}>
        <mesh>
          <sphereGeometry args={[0.05, 8, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
    </>
  );
}
