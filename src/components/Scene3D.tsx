import { Canvas } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import useGameStore from '../stores/gameStore';
import FactoryFloor from './FactoryFloor';
import MachineBay from './MachineBay';
import PlayerDrone from './PlayerDrone';
import EnemyDrone from './EnemyDrone';
import AnswerCubes from './AnswerCubes';
import Boss from './Boss';

export default function Scene3D() {
  const bays = useGameStore((state) => state.bays);
  const gamePhase = useGameStore((state) => state.gamePhase);

  // Only render 3D scene during gameplay and boss fight
  if (gamePhase !== 'playing' && gamePhase !== 'boss' && gamePhase !== 'paused') {
    return null;
  }

  return (
    <Canvas
      shadows
      style={{
        width: '100vw',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        background: 'linear-gradient(to bottom, #000000 0%, #1a1a1a 100%)'
      }}
    >
      {/* Camera */}
      <PerspectiveCamera
        makeDefault
        position={[0, 5, -10]}
        fov={75}
        near={0.1}
        far={1000}
      />

      {/* Factory floor and lighting */}
      <FactoryFloor />

      {/* Machine bays */}
      {bays.map((bay) => (
        <MachineBay key={bay.bayId} bay={bay} />
      ))}

      {/* Enemy drones */}
      {bays.map((bay) => (
        bay.enemyDroneActive && <EnemyDrone key={`enemy-${bay.bayId}`} bay={bay} />
      ))}

      {/* Player drone */}
      <PlayerDrone />

      {/* Answer cubes */}
      <AnswerCubes />

      {/* Boss */}
      <Boss />

      {/* Fog for depth */}
      <fog attach="fog" args={['#000000', 50, 150]} />
    </Canvas>
  );
}
