import { Text } from '@react-three/drei';
import { useMemo } from 'react';
import type { Bay } from '../stores/gameStore';

interface MachineBayProps {
  bay: Bay;
}

export default function MachineBay({ bay }: MachineBayProps) {
  const [x, y, z] = bay.position;

  // Determine machine color based on state
  const machineColor = useMemo(() => {
    if (bay.isSaved === true) return '#00ff00'; // Green - saved
    if (bay.isSaved === false) return '#ff0000'; // Red - lost
    if (bay.isUnderAttack) return '#ffaa00'; // Orange - under attack
    return '#888888'; // Gray - neutral
  }, [bay.isSaved, bay.isUnderAttack]);

  const fenceColor = '#666666';

  return (
    <group position={[x, y, z]}>
      {/* Machine (main cube) */}
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <boxGeometry args={[5, 5, 5]} />
        <meshStandardMaterial
          color={machineColor}
          emissive={bay.isUnderAttack ? '#ff6600' : '#000000'}
          emissiveIntensity={bay.isUnderAttack ? 0.3 : 0}
        />
      </mesh>

      {/* Bay number text on front face */}
      <Text
        position={[0, 2.5, 2.6]}
        fontSize={1.5}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        {bay.bayId}
      </Text>

      {/* Bay name text above machine */}
      <Text
        position={[0, 6, 0]}
        fontSize={0.4}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={10}
      >
        {bay.bayName}
      </Text>

      {/* Safety fence (4 posts forming a square perimeter) */}
      {/* Front left post */}
      <mesh position={[-3, 1.5, 3]} castShadow>
        <boxGeometry args={[0.3, 3, 0.3]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Front right post */}
      <mesh position={[3, 1.5, 3]} castShadow>
        <boxGeometry args={[0.3, 3, 0.3]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Back left post */}
      <mesh position={[-3, 1.5, -3]} castShadow>
        <boxGeometry args={[0.3, 3, 0.3]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Back right post */}
      <mesh position={[3, 1.5, -3]} castShadow>
        <boxGeometry args={[0.3, 3, 0.3]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Horizontal fence bars */}
      {/* Front bar */}
      <mesh position={[0, 1.5, 3]} castShadow>
        <boxGeometry args={[6, 0.2, 0.2]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Back bar */}
      <mesh position={[0, 1.5, -3]} castShadow>
        <boxGeometry args={[6, 0.2, 0.2]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Left bar */}
      <mesh position={[-3, 1.5, 0]} castShadow>
        <boxGeometry args={[0.2, 0.2, 6]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Right bar */}
      <mesh position={[3, 1.5, 0]} castShadow>
        <boxGeometry args={[0.2, 0.2, 6]} />
        <meshStandardMaterial color={fenceColor} />
      </mesh>

      {/* Collision trigger zone (invisible) - used for proximity detection */}
      <mesh position={[0, 5, 0]} userData={{ bayId: bay.bayId, isTrigger: true }} visible={false}>
        <sphereGeometry args={[10, 8, 8]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
    </group>
  );
}
