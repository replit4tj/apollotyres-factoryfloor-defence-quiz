import { useState } from 'react';
import useGameStore from '../../stores/gameStore';

export default function LoginScreen() {
  const [name, setName] = useState('');
  const [empId, setEmpId] = useState('');
  const setPlayer = useGameStore((state) => state.setPlayer);
  const startGame = useGameStore((state) => state.startGame);
  const loadLeaderboard = useGameStore((state) => state.loadLeaderboard);

  const handleStart = () => {
    if (name.trim() && empId.trim()) {
      setPlayer(name, empId);
      loadLeaderboard();
      startGame();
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
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      zIndex: 1000,
      fontFamily: 'monospace',
      color: 'white'
    }}>
      <div style={{
        border: '2px solid #00ff00',
        padding: '40px',
        borderRadius: '10px',
        backgroundColor: 'rgba(0, 20, 0, 0.8)',
        minWidth: '400px',
        textAlign: 'center'
      }}>
        <h1 style={{ marginBottom: '30px', color: '#00ff00' }}>
          FACTORY DEFENSE GAME
        </h1>

        <div style={{ marginBottom: '20px', textAlign: 'left' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleStart()}
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '16px',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              border: '1px solid #00ff00',
              borderRadius: '5px',
              fontFamily: 'monospace'
            }}
            autoFocus
          />
        </div>

        <div style={{ marginBottom: '30px', textAlign: 'left' }}>
          <label style={{ display: 'block', marginBottom: '5px' }}>Employee ID:</label>
          <input
            type="text"
            value={empId}
            onChange={(e) => setEmpId(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleStart()}
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '16px',
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              color: 'white',
              border: '1px solid #00ff00',
              borderRadius: '5px',
              fontFamily: 'monospace'
            }}
          />
        </div>

        <button
          onClick={handleStart}
          disabled={!name.trim() || !empId.trim()}
          style={{
            padding: '15px 40px',
            fontSize: '18px',
            backgroundColor: name.trim() && empId.trim() ? '#00ff00' : '#666',
            color: 'black',
            border: 'none',
            borderRadius: '5px',
            cursor: name.trim() && empId.trim() ? 'pointer' : 'not-allowed',
            fontFamily: 'monospace',
            fontWeight: 'bold'
          }}
        >
          START GAME
        </button>

        <div style={{ marginTop: '30px', fontSize: '14px', color: '#888' }}>
          <p>Controls:</p>
          <p>WASD - Move | Mouse - Look | Space - Shoot</p>
          <p>Gamepad/Joystick supported</p>
        </div>
      </div>
    </div>
  );
}
