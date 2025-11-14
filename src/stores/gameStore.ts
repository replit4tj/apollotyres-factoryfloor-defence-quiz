import { create } from 'zustand';
import questionsData from '../data/questions.json';
import audioManager from '../utils/audioManager';

export interface Question {
  bayId: number;
  bayName: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface Bay {
  bayId: number;
  bayName: string;
  isUnderAttack: boolean;
  isSaved: boolean | null;
  question: Question;
  enemyDroneActive: boolean;
  position: [number, number, number];
}

export interface Player {
  name: string;
  empId: string;
  score: number;
}

export interface LeaderboardEntry {
  name: string;
  empId: string;
  score: number;
  timestamp: string;
  bossDefeated: boolean;
}

export type GamePhase = 'login' | 'playing' | 'boss' | 'results' | 'leaderboard' | 'paused';

interface GameState {
  // Player data
  player: Player;
  droneHealth: number;
  dronePosition: [number, number, number];

  // Game phase
  gamePhase: GamePhase;

  // Bay states
  bays: Bay[];

  // Selected question set
  selectedSetId: number | null;
  selectedSetName: string;

  // Quiz state
  activeQuiz: Question | null;
  activeBayId: number | null;
  quizActive: boolean;

  // Boss state
  bossHealth: number;
  bossActive: boolean;
  bossQuestions: Question[];
  bossCurrentQuestionIndex: number;

  // Leaderboard
  leaderboard: LeaderboardEntry[];

  // Actions
  setPlayer: (name: string, empId: string) => void;
  startGame: () => void;
  setGamePhase: (phase: GamePhase) => void;
  setDronePosition: (position: [number, number, number]) => void;

  // Quiz actions
  triggerQuiz: (bayId: number) => void;
  closeQuiz: () => void;
  answerQuestion: (answerIndex: number) => void;

  // Boss actions
  startBossFight: () => void;
  damageBoss: (damage: number) => void;
  damageDrone: (damage: number) => void;
  answerBossQuestion: (answerIndex: number) => void;

  // Leaderboard actions
  addToLeaderboard: (entry: LeaderboardEntry) => void;
  loadLeaderboard: () => void;

  // Game flow
  resetGame: () => void;
  checkGameProgress: () => void;
}

// Calculate bay positions in a 2x5 grid
const calculateBayPositions = (): [number, number, number][] => {
  const positions: [number, number, number][] = [];
  const spacing = 20;
  const startX = -50;
  const startZ = -10;

  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const x = startX + col * spacing;
      const z = startZ + row * spacing;
      positions.push([x, 0, z]);
    }
  }

  return positions;
};

// Initialize bays with questions from a random set
const initializeBays = (setId: number): Bay[] => {
  const questionSet = questionsData.questionSets.find(set => set.setId === setId);
  if (!questionSet) throw new Error('Question set not found');

  const positions = calculateBayPositions();

  return questionSet.questions.map((q, index) => ({
    bayId: q.bayId,
    bayName: q.bayName,
    isUnderAttack: true, // All bays start under attack
    isSaved: null, // null = not answered yet
    question: q,
    enemyDroneActive: true,
    position: positions[index]
  }));
};

const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  player: { name: '', empId: '', score: 0 },
  droneHealth: 100,
  dronePosition: [0, 3, 0],
  gamePhase: 'login',
  bays: [],
  selectedSetId: null,
  selectedSetName: '',
  activeQuiz: null,
  activeBayId: null,
  quizActive: false,
  bossHealth: 100,
  bossActive: false,
  bossQuestions: [],
  bossCurrentQuestionIndex: 0,
  leaderboard: [],

  // Actions
  setPlayer: (name, empId) => {
    set({ player: { name, empId, score: 0 } });
  },

  startGame: () => {
    // Select a random question set (1-5)
    const randomSetId = Math.floor(Math.random() * 5) + 1;
    const questionSet = questionsData.questionSets.find(set => set.setId === randomSetId);

    if (!questionSet) {
      console.error('Failed to load question set');
      return;
    }

    const bays = initializeBays(randomSetId);

    set({
      selectedSetId: randomSetId,
      selectedSetName: questionSet.setName,
      bays,
      gamePhase: 'playing',
      droneHealth: 100,
      dronePosition: [0, 3, 0],
      bossHealth: 100,
      bossActive: false,
      player: { ...get().player, score: 0 }
    });
  },

  setGamePhase: (phase) => {
    set({ gamePhase: phase });
  },

  setDronePosition: (position) => {
    set({ dronePosition: position });
  },

  // Quiz actions
  triggerQuiz: (bayId) => {
    const bay = get().bays.find(b => b.bayId === bayId);
    if (!bay || bay.isSaved !== null) return; // Already answered

    set({
      activeQuiz: bay.question,
      activeBayId: bayId,
      quizActive: true
    });
  },

  closeQuiz: () => {
    set({
      activeQuiz: null,
      activeBayId: null,
      quizActive: false
    });
  },

  answerQuestion: (answerIndex) => {
    const { activeBayId, bays, player } = get();
    if (activeBayId === null) return;

    const bayIndex = bays.findIndex(b => b.bayId === activeBayId);
    if (bayIndex === -1) return;

    const bay = bays[bayIndex];
    const isCorrect = answerIndex === bay.question.correctIndex;

    // Play sound effects
    if (isCorrect) {
      audioManager.playCorrectAnswer();
      audioManager.playMachineSaved();
    } else {
      audioManager.playWrongAnswer();
      audioManager.playMachineLost();
    }

    // Update bay state
    const newBays = [...bays];
    newBays[bayIndex] = {
      ...bay,
      isSaved: isCorrect,
      isUnderAttack: false,
      enemyDroneActive: false
    };

    // Update score
    const newScore = isCorrect ? player.score + 1 : player.score;

    set({
      bays: newBays,
      player: { ...player, score: newScore },
      quizActive: false,
      activeQuiz: null,
      activeBayId: null
    });
  },

  // Boss actions
  startBossFight: () => {
    const { bays, selectedSetId } = get();

    // Get 3 random questions from the current set for the boss fight
    const questionSet = questionsData.questionSets.find(set => set.setId === selectedSetId);
    if (!questionSet) return;

    const allQuestions = questionSet.questions;
    const shuffled = [...allQuestions].sort(() => Math.random() - 0.5);
    const bossQuestions = shuffled.slice(0, 3);

    set({
      gamePhase: 'boss',
      bossActive: true,
      bossHealth: 100,
      bossQuestions,
      bossCurrentQuestionIndex: 0,
      activeQuiz: bossQuestions[0],
      quizActive: true
    });
  },

  damageBoss: (damage) => {
    const newHealth = Math.max(0, get().bossHealth - damage);
    set({ bossHealth: newHealth });

    if (newHealth <= 0) {
      // Boss defeated!
      set({
        bossActive: false,
        quizActive: false,
        activeQuiz: null
      });

      // Go to results after a short delay
      setTimeout(() => {
        get().setGamePhase('results');
      }, 1000);
    }
  },

  damageDrone: (damage) => {
    const newHealth = Math.max(0, get().droneHealth - damage);
    set({ droneHealth: newHealth });

    if (newHealth <= 0) {
      // Player died!
      set({
        bossActive: false,
        quizActive: false,
        activeQuiz: null,
        gamePhase: 'results'
      });
    }
  },

  answerBossQuestion: (answerIndex) => {
    const { bossQuestions, bossCurrentQuestionIndex, activeQuiz } = get();
    if (!activeQuiz) return;

    const isCorrect = answerIndex === activeQuiz.correctIndex;

    if (isCorrect) {
      // Play success sounds
      audioManager.playCorrectAnswer();
      audioManager.playBossHit();

      // Damage boss (33 HP per correct answer)
      get().damageBoss(33);

      // Check if boss is defeated
      if (get().bossHealth <= 0) {
        audioManager.playBossDefeat();
      }

      // Move to next question if boss still alive
      if (get().bossHealth > 0) {
        const nextIndex = bossCurrentQuestionIndex + 1;
        if (nextIndex < bossQuestions.length) {
          set({
            bossCurrentQuestionIndex: nextIndex,
            activeQuiz: bossQuestions[nextIndex]
          });
        } else {
          // No more questions but boss still alive - just close quiz
          set({ quizActive: false, activeQuiz: null });
        }
      }
    } else {
      // Play wrong answer sound
      audioManager.playWrongAnswer();

      // Wrong answer - damage player
      get().damageDrone(25);

      // Check if player died
      if (get().droneHealth <= 0) {
        audioManager.playGameOver();
      }

      // Close quiz and wait a moment before next question
      set({ quizActive: false, activeQuiz: null });

      if (get().droneHealth > 0 && get().bossHealth > 0) {
        setTimeout(() => {
          const nextIndex = bossCurrentQuestionIndex + 1;
          if (nextIndex < bossQuestions.length) {
            set({
              bossCurrentQuestionIndex: nextIndex,
              activeQuiz: bossQuestions[nextIndex],
              quizActive: true
            });
          }
        }, 2000);
      }
    }
  },

  // Leaderboard actions
  addToLeaderboard: (entry) => {
    const { leaderboard } = get();
    const newLeaderboard = [...leaderboard, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 100); // Keep only top 100

    set({ leaderboard: newLeaderboard });

    // Save to localStorage
    try {
      localStorage.setItem('factoryDefenseLeaderboard', JSON.stringify(newLeaderboard));
    } catch (e) {
      console.error('Failed to save leaderboard to localStorage', e);
    }
  },

  loadLeaderboard: () => {
    try {
      const saved = localStorage.getItem('factoryDefenseLeaderboard');
      if (saved) {
        const leaderboard = JSON.parse(saved);
        set({ leaderboard });
      }
    } catch (e) {
      console.error('Failed to load leaderboard from localStorage', e);
    }
  },

  // Game flow
  checkGameProgress: () => {
    const { bays, gamePhase } = get();

    if (gamePhase !== 'playing') return;

    // Check if all bays have been answered
    const allAnswered = bays.every(bay => bay.isSaved !== null);

    if (allAnswered) {
      const savedCount = bays.filter(bay => bay.isSaved === true).length;

      if (savedCount >= 7) {
        // Proceed to boss fight
        get().startBossFight();
      } else {
        // Game over - not enough machines saved
        get().setGamePhase('results');
      }
    }
  },

  resetGame: () => {
    set({
      droneHealth: 100,
      dronePosition: [0, 3, 0],
      gamePhase: 'login',
      bays: [],
      selectedSetId: null,
      selectedSetName: '',
      activeQuiz: null,
      activeBayId: null,
      quizActive: false,
      bossHealth: 100,
      bossActive: false,
      bossQuestions: [],
      bossCurrentQuestionIndex: 0,
      player: { name: '', empId: '', score: 0 }
    });
  }
}));

export default useGameStore;
