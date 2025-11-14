import { create } from 'zustand';
import questionsData from '../data/questions.json';
import audioManager from '../utils/audioManager';

export interface Question {
  questionId: string;
  bayId: number;
  bayName: string;
  modelId: string;
  modelName: string;
  question: string;
  options: string[];
  correctIndex: number;
  note?: string;
}

export interface Bay {
  bayId: number;
  bayName: string;
  modelId: string;
  modelName: string;
  isUnderAttack: boolean;
  isSaved: boolean | null;
  question: Question;
  enemyDroneActive: boolean;
  position: [number, number, number];
  protectionTimer: number; // Countdown in seconds (30s)
  alarmActive: boolean; // Is alarm currently active
  alarmTimer: number; // Alarm countdown in seconds (15s)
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
  speedBoostActive: boolean;
  speedBoostCooldown: number; // seconds
  dashCooldown: number; // seconds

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

  // Timer and alarm state
  gameTime: number; // Total game time in seconds
  nextAlarmSpawnTime: number; // When next alarm should spawn
  alarmSpawnInterval: number; // Base interval between alarms (20-40s)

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

  // Timer and alarm actions
  updateGameTime: (deltaTime: number) => void;
  updateMachineTimers: (deltaTime: number) => void;
  spawnRandomAlarm: () => void;
  defuseAlarm: (bayId: number) => void;
  damageMachine: (bayId: number) => void;

  // Player ability actions
  activateSpeedBoost: () => void;
  updateCooldowns: (deltaTime: number) => void;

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
    modelId: q.modelId,
    modelName: q.modelName,
    isUnderAttack: true, // All bays start under attack
    isSaved: null, // null = not answered yet
    question: q as Question,
    enemyDroneActive: true,
    position: positions[index],
    protectionTimer: 30, // 30 seconds to save each machine
    alarmActive: false,
    alarmTimer: 0
  }));
};

const useGameStore = create<GameState>((set, get) => ({
  // Initial state
  player: { name: '', empId: '', score: 0 },
  droneHealth: 100,
  dronePosition: [0, 3, 0],
  speedBoostActive: false,
  speedBoostCooldown: 0,
  dashCooldown: 0,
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
  gameTime: 0,
  nextAlarmSpawnTime: 20, // First alarm after 20 seconds
  alarmSpawnInterval: 30, // Average 30 seconds between alarms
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
      gameTime: 0,
      nextAlarmSpawnTime: 20,
      speedBoostActive: false,
      speedBoostCooldown: 0,
      dashCooldown: 0,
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
      enemyDroneActive: false,
      protectionTimer: 0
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
    const bossQuestions = shuffled.slice(0, 3) as Question[];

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

  // Timer and alarm actions
  updateGameTime: (deltaTime) => {
    const state = get();
    const newGameTime = state.gameTime + deltaTime;
    set({ gameTime: newGameTime });

    // Check if we should spawn an alarm
    if (newGameTime >= state.nextAlarmSpawnTime && state.gamePhase === 'playing') {
      get().spawnRandomAlarm();
    }
  },

  updateMachineTimers: (deltaTime) => {
    const { bays, gamePhase } = get();
    if (gamePhase !== 'playing') return;

    const newBays = bays.map(bay => {
      if (bay.isUnderAttack && bay.isSaved === null) {
        const newProtectionTimer = Math.max(0, bay.protectionTimer - deltaTime);

        // If timer reaches 0, machine is lost
        if (newProtectionTimer === 0 && bay.protectionTimer > 0) {
          get().damageMachine(bay.bayId);
        }

        // Update alarm timer if alarm is active
        let newAlarmTimer = bay.alarmTimer;
        let newAlarmActive = bay.alarmActive;

        if (bay.alarmActive) {
          newAlarmTimer = Math.max(0, bay.alarmTimer - deltaTime);

          // If alarm timer reaches 0, damage machine
          if (newAlarmTimer === 0 && bay.alarmTimer > 0) {
            get().damageMachine(bay.bayId);
            newAlarmActive = false;
          }
        }

        return {
          ...bay,
          protectionTimer: newProtectionTimer,
          alarmTimer: newAlarmTimer,
          alarmActive: newAlarmActive
        };
      }
      return bay;
    });

    set({ bays: newBays });
  },

  spawnRandomAlarm: () => {
    const { bays } = get();

    // Find machines that are under attack and don't have an alarm yet
    const eligibleBays = bays.filter(
      bay => bay.isUnderAttack && bay.isSaved === null && !bay.alarmActive
    );

    if (eligibleBays.length === 0) return;

    // Pick a random eligible bay
    const randomBay = eligibleBays[Math.floor(Math.random() * eligibleBays.length)];

    // Activate alarm on that bay
    const newBays = bays.map(bay => {
      if (bay.bayId === randomBay.bayId) {
        return {
          ...bay,
          alarmActive: true,
          alarmTimer: 15 // 15 seconds to defuse
        };
      }
      return bay;
    });

    set({ bays: newBays });

    // Schedule next alarm spawn (randomize interval)
    const randomInterval = 20 + Math.random() * 20; // 20-40 seconds
    const newNextAlarmTime = get().gameTime + randomInterval;
    set({ nextAlarmSpawnTime: newNextAlarmTime });

    // Play alarm sound
    audioManager.playAlarmSound();
  },

  defuseAlarm: (bayId) => {
    const { bays } = get();

    const bay = bays.find(b => b.bayId === bayId);
    if (!bay || !bay.alarmActive) return;

    const newBays = bays.map(b => {
      if (b.bayId === bayId) {
        return {
          ...b,
          alarmActive: false,
          alarmTimer: 0
        };
      }
      return b;
    });

    set({ bays: newBays });

    // Play defuse success sound
    audioManager.playDefuseSuccess();

    // Award bonus points
    const { player } = get();
    set({ player: { ...player, score: player.score + 0.5 } });
  },

  damageMachine: (bayId) => {
    const { bays, player } = get();

    const newBays = bays.map(bay => {
      if (bay.bayId === bayId) {
        return {
          ...bay,
          isSaved: false,
          isUnderAttack: false,
          enemyDroneActive: false,
          alarmActive: false,
          protectionTimer: 0,
          alarmTimer: 0
        };
      }
      return bay;
    });

    set({ bays: newBays });

    // Play machine lost sound
    audioManager.playMachineLost();
  },

  // Player ability actions
  activateSpeedBoost: () => {
    const { speedBoostCooldown } = get();
    if (speedBoostCooldown > 0) return; // Still on cooldown

    set({
      speedBoostActive: true,
      speedBoostCooldown: 10 // 10 second cooldown
    });

    // Deactivate after 3 seconds
    setTimeout(() => {
      set({ speedBoostActive: false });
    }, 3000);

    audioManager.playSpeedBoost();
  },

  updateCooldowns: (deltaTime) => {
    const { speedBoostCooldown, dashCooldown } = get();

    set({
      speedBoostCooldown: Math.max(0, speedBoostCooldown - deltaTime),
      dashCooldown: Math.max(0, dashCooldown - deltaTime)
    });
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
      speedBoostActive: false,
      speedBoostCooldown: 0,
      dashCooldown: 0,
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
      gameTime: 0,
      nextAlarmSpawnTime: 20,
      player: { name: '', empId: '', score: 0 }
    });
  }
}));

export default useGameStore;
