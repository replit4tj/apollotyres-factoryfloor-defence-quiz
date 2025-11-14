import { useEffect, useRef } from 'react';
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
  const updateGameTime = useGameStore((state) => state.updateGameTime);
  const updateMachineTimers = useGameStore((state) => state.updateMachineTimers);
  const updateCooldowns = useGameStore((state) => state.updateCooldowns);

  const lastFrameTime = useRef<number>(Date.now());

  // Load leaderboard on mount
  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  // Game loop for timers and cooldowns
  useEffect(() => {
    let animationFrameId: number;

    const gameLoop = () => {
      const now = Date.now();
      const deltaTime = (now - lastFrameTime.current) / 1000; // Convert to seconds
      lastFrameTime.current = now;

      // Only update timers during active gameplay
      if (gamePhase === 'playing' || gamePhase === 'boss') {
        updateGameTime(deltaTime);
        updateMachineTimers(deltaTime);
        updateCooldowns(deltaTime);
      }

      animationFrameId = requestAnimationFrame(gameLoop);
    };

    animationFrameId = requestAnimationFrame(gameLoop);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [gamePhase, updateGameTime, updateMachineTimers, updateCooldowns]);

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
