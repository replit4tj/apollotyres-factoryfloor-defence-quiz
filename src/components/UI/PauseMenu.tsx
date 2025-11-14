import useGameStore from '../../stores/gameStore';

export default function PauseMenu() {
  const setGamePhase = useGameStore((state) => state.setGamePhase);
  const resetGame = useGameStore((state) => state.resetGame);

  const handleResume = () => {
    setGamePhase('playing');
  };

  const handleRestart = () => {
    if (confirm('Are you sure you want to restart? All progress will be lost.')) {
      resetGame();
    }
  };

  const handleExit = () => {
    if (confirm('Are you sure you want to exit? All progress will be lost.')) {
      resetGame();
    }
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
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      zIndex: 1000,
      fontFamily: 'monospace',
      color: 'white'
    }}>
      <div style={{
        border: '3px solid #00ff00',
        padding: '50px',
        borderRadius: '10px',
        backgroundColor: 'rgba(0, 20, 0, 0.9)',
        minWidth: '400px',
        textAlign: 'center'
      }}>
        <h1 style={{
          marginBottom: '40px',
          color: '#00ff00',
          fontSize: '36px'
        }}>
          PAUSED
        </h1>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px'
        }}>
          <button
            onClick={handleResume}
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
            Resume
          </button>

          <button
            onClick={handleRestart}
            style={{
              padding: '15px 40px',
              fontSize: '18px',
              backgroundColor: '#ff6600',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontWeight: 'bold'
            }}
          >
            Restart Game
          </button>

          <button
            onClick={handleExit}
            style={{
              padding: '15px 40px',
              fontSize: '18px',
              backgroundColor: '#ff0000',
              color: 'white',
              border: 'none',
              borderRadius: '5px',
              cursor: 'pointer',
              fontFamily: 'monospace',
              fontWeight: 'bold'
            }}
          >
            Exit to Menu
          </button>
        </div>

        <div style={{
          marginTop: '30px',
          fontSize: '14px',
          color: '#888'
        }}>
          Press ESC to resume
        </div>
      </div>
    </div>
  );
}
