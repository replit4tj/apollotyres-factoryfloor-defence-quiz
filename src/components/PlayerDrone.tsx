import { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import useGameStore from '../stores/gameStore';
import inputHandler from '../utils/inputHandler';
import audioManager from '../utils/audioManager';

export default function PlayerDrone() {
  const droneRef = useRef<THREE.Mesh>(null);
  const cameraRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 5, -10));
  const rotationRef = useRef<THREE.Euler>(new THREE.Euler(0, 0, 0));
  const velocityRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 0, 0));
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());

  const { camera, scene } = useThree();
  const quizActive = useGameStore((state) => state.quizActive);
  const gamePhase = useGameStore((state) => state.gamePhase);
  const bays = useGameStore((state) => state.bays);
  const triggerQuiz = useGameStore((state) => state.triggerQuiz);
  const setGamePhase = useGameStore((state) => state.setGamePhase);
  const activeQuiz = useGameStore((state) => state.activeQuiz);
  const answerQuestion = useGameStore((state) => state.answerQuestion);
  const bossActive = useGameStore((state) => state.bossActive);
  const answerBossQuestion = useGameStore((state) => state.answerBossQuestion);
  const checkGameProgress = useGameStore((state) => state.checkGameProgress);

  useFrame(() => {
    if (!droneRef.current) return;

    const input = inputHandler.getInputState();

    // Handle pause
    if (input.pause && gamePhase === 'playing') {
      setGamePhase('paused');
    }

    // Only allow movement when not in quiz
    if (!quizActive && gamePhase === 'playing') {
      // Calculate movement direction based on rotation
      const moveSpeed = 0.15;
      const direction = new THREE.Vector3();

      if (input.moveForward) direction.z += 1;
      if (input.moveBackward) direction.z -= 1;
      if (input.moveLeft) direction.x += 1;
      if (input.moveRight) direction.x -= 1;

      if (direction.length() > 0) {
        direction.normalize();
        direction.applyEuler(rotationRef.current);
        velocityRef.current.x = direction.x * moveSpeed;
        velocityRef.current.z = direction.z * moveSpeed;
      } else {
        velocityRef.current.multiplyScalar(0.9); // Friction
      }

      // Apply velocity
      droneRef.current.position.x += velocityRef.current.x;
      droneRef.current.position.z += velocityRef.current.z;

      // Keep Y position locked
      droneRef.current.position.y = 3;

      // Clamp position to factory bounds
      droneRef.current.position.x = Math.max(-95, Math.min(95, droneRef.current.position.x));
      droneRef.current.position.z = Math.max(-95, Math.min(95, droneRef.current.position.z));

      // Apply rotation
      rotationRef.current.y -= input.rotateX;

      // Update drone rotation
      droneRef.current.rotation.y = rotationRef.current.y;

      // Check proximity to bays
      bays.forEach((bay) => {
        if (bay.isUnderAttack && bay.isSaved === null) {
          const distance = droneRef.current!.position.distanceTo(
            new THREE.Vector3(bay.position[0], bay.position[1], bay.position[2])
          );

          if (distance < 10) {
            triggerQuiz(bay.bayId);
          }
        }
      });
    }

    // Handle shooting when quiz is active
    if (input.shoot && quizActive && activeQuiz) {
      audioManager.playLaserShoot();

      // Raycast to check which answer cube was hit
      raycasterRef.current.setFromCamera(new THREE.Vector2(0, 0), camera);
      const intersects = raycasterRef.current.intersectObjects(scene.children, true);

      for (const intersect of intersects) {
        const userData = intersect.object.userData;
        if (userData.isAnswerCube !== undefined) {
          const answerIndex = userData.isAnswerCube;

          if (bossActive) {
            answerBossQuestion(answerIndex);
          } else {
            answerQuestion(answerIndex);
            checkGameProgress();
          }
          break;
        }
      }
    }

    // Update camera to follow drone (third-person view)
    const cameraOffset = new THREE.Vector3(0, 5, -10);
    cameraOffset.applyEuler(rotationRef.current);
    cameraRef.current.copy(droneRef.current.position).add(cameraOffset);

    camera.position.lerp(cameraRef.current, 0.1);

    // Look at drone
    const lookAtTarget = new THREE.Vector3().copy(droneRef.current.position);
    lookAtTarget.y += 2;
    camera.lookAt(lookAtTarget);
  });

  return (
    <mesh ref={droneRef} position={[0, 3, 0]} castShadow>
      <boxGeometry args={[2, 1, 2]} />
      <meshStandardMaterial
        color="#0088ff"
        emissive="#0088ff"
        emissiveIntensity={0.3}
      />
    </mesh>
  );
}
