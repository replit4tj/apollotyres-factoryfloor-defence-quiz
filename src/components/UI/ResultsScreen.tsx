import { useEffect } from 'react';
import useGameStore from '../../stores/gameStore';

export default function ResultsScreen() {
  const player = useGameStore((state) => state.player);
  const bays = useGameStore((state) => state.bays);
  const droneHealth = useGameStore((state) => state.droneHealth);
  const bossHealth = useGameStore((state) => state.bossHealth);
  const setGamePhase = useGameStore((state) => state.setGamePhase);
  const resetGame = useGameStore((state) => state.resetGame);
  const addToLeaderboard = useGameStore((state) => state.addToLeaderboard);

  const savedCount = bays.filter(bay => bay.isSaved === true).length;
  const totalBays = bays.length;
  const bossDefeated = bossHealth === 0 && droneHealth > 0;
  const finalScore = Math.round((savedCount / totalBays) * 100);

  useEffect(() => {
    // Add to leaderboard when results screen loads
    addToLeaderboard({
      name: player.name,
      empId: player.empId,
      score: finalScore,
      timestamp: new Date().toISOString(),
      bossDefeated
    });
  }, []);

  const handlePlayAgain = () => {
    resetGame();
  };

  const handleViewLeaderboard = () => {
    setGamePhase('leaderboard');
  };

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: 'rgba(0, 0, 0, 0.95)',
      zIndex: 1000,
      fontFamily: 'monospace',
      color: 'white'
    }}>
      <div style={{
        border: `3px solid ${bossDefeated ? '#00ff00' : '#ff6600'}`,
        padding: '50px',
        borderRadius: '10px',
        backgroundColor: 'rgba(0, 20, 0, 0.8)',
        minWidth: '500px',
        textAlign: 'center'
      }}>
        <h1 style={{
          marginBottom: '30px',
          color: bossDefeated ? '#00ff00' : savedCount >= 7 ? '#ffaa00' : '#ff0000',
          fontSize: '36px'
        }}>
          {bossDefeated ? '🎉 VICTORY! 🎉' : savedCount >= 7 ? 'MISSION FAILED' : 'GAME OVER'}
        </h1>

        <div style={{
          marginBottom: '30px',
          fontSize: '18px',
          lineHeight: '2'
        }}>
          <div><strong>Player:</strong> {player.name} ({player.empId})</div>
          <div><strong>Machines Saved:</strong> {savedCount}/{totalBays}</div>
          <div><strong>Boss Defeated:</strong> {bossDefeated ? 'YES ✓' : 'NO ✗'}</div>
          <div><strong>Final Score:</strong> <span style={{ color: '#00ff00', fontSize: '24px' }}>{finalScore}%</span></div>
        </div>

        {bossDefeated && (
          <div style={{
            padding: '20px',
            backgroundColor: 'rgba(0, 255, 0, 0.1)',
            borderRadius: '5px',
            marginBottom: '30px',
            border: '1px solid #00ff00'
          }}>
            <div style={{ fontSize: '20px', color: '#00ff00' }}>
              Congratulations! You saved the factory!
            </div>
          </div>
        )}

        {!bossDefeated && savedCount >= 7 && (
          <div style={{
            padding: '20px',
            backgroundColor: 'rgba(255, 100, 0, 0.1)',
            borderRadius: '5px',
            marginBottom: '30px',
            border: '1px solid #ff6600'
          }}>
            <div style={{ fontSize: '16px', color: '#ff6600' }}>
              {droneHealth === 0 ? 'Your drone was destroyed by the boss!' : 'The boss was not defeated!'}
            </div>
          </div>
        )}

        {savedCount < 7 && (
          <div style={{
            padding: '20px',
            backgroundColor: 'rgba(255, 0, 0, 0.1)',
            borderRadius: '5px',
            marginBottom: '30px',
            border: '1px solid #ff0000'
          }}>
            <div style={{ fontSize: '16px', color: '#ff0000' }}>
              Not enough machines saved. You needed at least 7 to face the boss.
            </div>
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '20px',
          justifyContent: 'center'
        }}>
          <button
            onClick={handleViewLeaderboard}
            style={{
              padding: '15px 30px',
              fontSize: '16px',
              backgroundColor: '#0088ff',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontWeight: 'bold'
            }}
          >
            View Leaderboard
          </button>

          <button
            onClick={handlePlayAgain}
            style={{
              padding: '15px 30px',
              fontSize: '16px',
              backgroundColor: '#00ff00',
              color: 'black',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontWeight: 'bold'
            }}
          >
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
}
