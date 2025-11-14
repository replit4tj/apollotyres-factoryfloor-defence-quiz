import useGameStore from '../../stores/gameStore';

export default function HUD() {
  const player = useGameStore((state) => state.player);
  const droneHealth = useGameStore((state) => state.droneHealth);
  const bays = useGameStore((state) => state.bays);
  const gamePhase = useGameStore((state) => state.gamePhase);
  const bossActive = useGameStore((state) => state.bossActive);
  const bossHealth = useGameStore((state) => state.bossHealth);

  if (gamePhase !== 'playing' && gamePhase !== 'boss') return null;

  const savedCount = bays.filter(bay => bay.isSaved === true).length;
  const totalBays = bays.length;
  const healthBarWidth = Math.max(0, (droneHealth / 100) * 200);

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      padding: '20px',
      fontFamily: 'monospace',
      color: 'white',
      pointerEvents: 'none',
      zIndex: 100
    }}>
      {/* Top left - Score and progress */}
      <div style={{
        position: 'absolute',
        top: '20px',
        left: '20px',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: '15px',
        borderRadius: '5px',
        border: '2px solid #00ff00'
      }}>
        <div>Score: {player.score}/{totalBays}</div>
        <div>Bays Saved: {savedCount}/{totalBays}</div>
        <div style={{ marginTop: '10px', fontSize: '12px', color: '#888' }}>
          {player.name} ({player.empId})
        </div>
      </div>

      {/* Top right - Health bar */}
      <div style={{
        position: 'absolute',
        top: '20px',
        right: '20px',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: '15px',
        borderRadius: '5px',
        border: '2px solid #00ff00'
      }}>
        <div style={{ marginBottom: '5px' }}>Drone Health: {droneHealth}</div>
        <div style={{
          width: '200px',
          height: '20px',
          backgroundColor: '#333',
          border: '1px solid #00ff00',
          borderRadius: '3px',
          overflow: 'hidden'
        }}>
          <div style={{
            width: `${healthBarWidth}px`,
            height: '100%',
            backgroundColor: droneHealth > 50 ? '#00ff00' : droneHealth > 25 ? '#ffaa00' : '#ff0000',
            transition: 'width 0.3s, background-color 0.3s'
          }} />
        </div>
      </div>

      {/* Boss health bar (when boss active) */}
      {bossActive && (
        <div style={{
          position: 'absolute',
          top: '100px',
          left: '50%',
          transform: 'translateX(-50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.7)',
          padding: '15px',
          borderRadius: '5px',
          border: '2px solid #ff0000',
          minWidth: '300px',
          textAlign: 'center'
        }}>
          <div style={{ marginBottom: '5px', color: '#ff0000', fontWeight: 'bold' }}>
            BOSS HEALTH: {bossHealth}
          </div>
          <div style={{
            width: '300px',
            height: '30px',
            backgroundColor: '#333',
            border: '1px solid #ff0000',
            borderRadius: '3px',
            overflow: 'hidden'
          }}>
            <div style={{
              width: `${(bossHealth / 100) * 300}px`,
              height: '100%',
              backgroundColor: '#ff0000',
              transition: 'width 0.3s'
            }} />
          </div>
        </div>
      )}

      {/* Bottom center - Controls */}
      <div style={{
        position: 'absolute',
        bottom: '20px',
        left: '50%',
        transform: 'translateX(-50%)',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        padding: '10px 20px',
        borderRadius: '5px',
        border: '1px solid #00ff00',
        fontSize: '12px',
        textAlign: 'center'
      }}>
        WASD-Move | Mouse-Look | Space-Shoot | ESC-Pause
      </div>

      {/* Crosshair */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '20px',
        height: '20px',
        border: '2px solid rgba(255, 255, 255, 0.8)',
        borderRadius: '50%',
        pointerEvents: 'none'
      }}>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '2px',
          height: '2px',
          backgroundColor: 'rgba(255, 255, 255, 0.8)'
        }} />
      </div>
    </div>
  );
}
