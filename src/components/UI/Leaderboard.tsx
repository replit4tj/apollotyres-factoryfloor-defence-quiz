import useGameStore from '../../stores/gameStore';

export default function Leaderboard() {
  const leaderboard = useGameStore((state) => state.leaderboard);
  const resetGame = useGameStore((state) => state.resetGame);

  const handlePlayAgain = () => {
    resetGame();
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
      color: 'white',
      overflow: 'auto',
      padding: '20px'
    }}>
      <div style={{
        border: '3px solid #00ff00',
        padding: '40px',
        borderRadius: '10px',
        backgroundColor: 'rgba(0, 20, 0, 0.8)',
        minWidth: '700px',
        maxWidth: '900px',
        maxHeight: '90vh',
        overflow: 'auto'
      }}>
        <h1 style={{
          marginBottom: '30px',
          color: '#00ff00',
          textAlign: 'center',
          fontSize: '32px'
        }}>
          🏆 TOP PERFORMERS 🏆
        </h1>

        {leaderboard.length === 0 ? (
          <div style={{
            textAlign: 'center',
            padding: '40px',
            fontSize: '18px',
            color: '#888'
          }}>
            No scores yet. Be the first to play!
          </div>
        ) : (
          <div style={{
            marginBottom: '30px'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '60px 200px 150px 100px 100px',
              padding: '10px',
              backgroundColor: 'rgba(0, 255, 0, 0.1)',
              borderRadius: '5px',
              marginBottom: '10px',
              fontWeight: 'bold',
              fontSize: '14px'
            }}>
              <div>Rank</div>
              <div>Name</div>
              <div>Emp ID</div>
              <div>Score</div>
              <div>Boss</div>
            </div>

            {leaderboard.map((entry, index) => (
              <div
                key={index}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '60px 200px 150px 100px 100px',
                  padding: '10px',
                  backgroundColor: index < 3 ? 'rgba(255, 215, 0, 0.1)' : 'rgba(0, 0, 0, 0.3)',
                  borderRadius: '5px',
                  marginBottom: '5px',
                  border: index < 3 ? '1px solid #ffd700' : '1px solid #333',
                  fontSize: '14px'
                }}
              >
                <div style={{
                  color: index === 0 ? '#ffd700' : index === 1 ? '#c0c0c0' : index === 2 ? '#cd7f32' : 'white'
                }}>
                  {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                </div>
                <div>{entry.name}</div>
                <div>{entry.empId}</div>
                <div style={{ color: '#00ff00', fontWeight: 'bold' }}>{entry.score}%</div>
                <div>{entry.bossDefeated ? '✓' : '✗'}</div>
              </div>
            ))}
          </div>
        )}

        <div style={{
          display: 'flex',
          gap: '20px',
          justifyContent: 'center',
          marginTop: '30px'
        }}>
          <button
            onClick={handlePlayAgain}
            style={{
              padding: '15px 40px',
              fontSize: '18px',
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
