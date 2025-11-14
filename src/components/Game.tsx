import { useEffect } from 'react';
import useGameStore from '../stores/gameStore';
import audioManager from '../utils/audioManager';

// UI Components
import LoginScreen from './UI/LoginScreen';
import HUD from './UI/HUD';
import QuizOverlay from './UI/QuizOverlay';
import ResultsScreen from './UI/ResultsScreen';
import Leaderboard from './UI/Leaderboard';
import PauseMenu from './UI/PauseMenu';

// 3D Scene
import Scene3D from './Scene3D';

export default function Game() {
  const gamePhase = useGameStore((state) => state.gamePhase);
  const quizActive = useGameStore((state) => state.quizActive);
  const activeQuiz = useGameStore((state) => state.activeQuiz);
  const loadLeaderboard = useGameStore((state) => state.loadLeaderboard);

  // Load leaderboard on mount
  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  // Play background music when playing
  useEffect(() => {
    if (gamePhase === 'playing') {
      audioManager.playBackgroundMusic();
    } else if (gamePhase === 'boss') {
      audioManager.playBossMusic();
    } else {
      audioManager.stopBackgroundMusic();
    }

    return () => {
      audioManager.stopBackgroundMusic();
    };
  }, [gamePhase]);

  // Play sound effects when quiz becomes active/inactive
  useEffect(() => {
    if (quizActive && activeQuiz) {
      // Quiz triggered
    }
  }, [quizActive, activeQuiz]);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      overflow: 'hidden',
      margin: 0,
      padding: 0
    }}>
      {/* 3D Scene */}
      <Scene3D />

      {/* UI Overlays based on game phase */}
      {gamePhase === 'login' && <LoginScreen />}
      {(gamePhase === 'playing' || gamePhase === 'boss') && (
        <>
          <HUD />
          <QuizOverlay />
        </>
      )}
      {gamePhase === 'paused' && <PauseMenu />}
      {gamePhase === 'results' && <ResultsScreen />}
      {gamePhase === 'leaderboard' && <Leaderboard />}
    </div>
  );
}
