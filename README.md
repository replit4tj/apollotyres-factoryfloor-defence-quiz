# Factory Defense Quiz Game

A complete offline 3D browser-based game built with React Three Fiber (R3F). Defend the factory by patrolling 10 machine bays, answering quiz questions, and defeating the final boss!

## Features

- **Full 3D Environment**: Factory floor with 10 machine bays rendered as placeholder cubes
- **Interactive Gameplay**: Patrol bays, trigger quizzes, and shoot answers to save machines
- **Dual Input Support**: Keyboard/mouse AND gamepad/joystick controls
- **Boss Fight**: Face a final boss after saving 7+ machines
- **Local Persistence**: Leaderboard stored in browser localStorage (top 100 players)
- **5 Question Sets**: Each playthrough randomly selects one of 5 quiz sets
- **Audio System**: Synthesized sound effects and background music
- **Offline Ready**: Runs entirely in the browser with no server required

## Tech Stack

- React 18+
- TypeScript
- Vite
- React Three Fiber (@react-three/fiber)
- Drei (@react-three/drei)
- Three.js
- Zustand (state management)

## Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## How to Play

### Controls

**Keyboard & Mouse:**
- `WASD` - Move drone
- `Mouse` - Look around
- `Space` / `Left Click` - Shoot
- `ESC` - Pause menu
- `Enter` - Confirm menu selections

**Gamepad/Joystick:**
- `Left Stick` - Move drone
- `Right Stick` - Look around
- `A/X Button` - Shoot
- `B/Circle Button` - Pause menu
- `Start Button` - Confirm selections

### Gameplay

1. **Login**: Enter your name and employee ID
2. **Patrol**: Navigate to machine bays under attack (orange cubes)
3. **Answer Questions**: Get close to trigger quiz, aim at correct answer cube (A or B), and shoot
4. **Save Machines**: Correct answers save the machine (green), wrong answers lose it (red)
5. **Boss Fight**: If you save 7+ machines, face the final boss
6. **Victory**: Answer boss questions correctly to damage it and win!

### Scoring

- Each correct answer = 1 point
- Save at least 7/10 machines to unlock boss fight
- Boss has 3 questions (33 HP damage each)
- Wrong boss answers damage your drone (25 HP)
- Final score = (machines saved / 10) × 100%

## Game Structure

```
src/
├── components/
│   ├── Game.tsx                 # Main game orchestrator
│   ├── Scene3D.tsx              # 3D scene container
│   ├── FactoryFloor.tsx         # Ground plane with grid
│   ├── MachineBay.tsx           # Individual bay (cube + fence)
│   ├── PlayerDrone.tsx          # Controllable player drone
│   ├── EnemyDrone.tsx           # Attacking enemy drones
│   ├── AnswerCubes.tsx          # Quiz answer options (3D)
│   ├── Boss.tsx                 # Final boss cube
│   └── UI/
│       ├── LoginScreen.tsx      # Name/ID entry
│       ├── HUD.tsx              # Score, health, controls
│       ├── QuizOverlay.tsx      # Question display
│       ├── ResultsScreen.tsx    # Game over stats
│       ├── Leaderboard.tsx      # Top 100 scores
│       └── PauseMenu.tsx        # Pause options
├── data/
│   └── questions.json           # 5 sets × 10 questions
├── stores/
│   └── gameStore.ts             # Zustand state management
├── utils/
│   ├── inputHandler.ts          # Keyboard + gamepad input
│   └── audioManager.ts          # Web Audio API sounds
└── App.tsx                      # Root component
```

## Question Sets

The game includes 5 question sets (Basics Alpha, Beta, Gamma, Delta, Epsilon), each with 10 questions covering:

1. Raw Material & Mixing
2. Extrusion
3. Calendering
4. Bead Winding
5. Tyre Building
6. Curing & Moulds
7. Visual Inspection
8. X-Ray & Uniformity Lab
9. Warehouse & Dispatch
10. Control Room & QMS

Each playthrough randomly selects ONE set for all 10 bays.

## Factory Layout

```
Grid layout (2 rows × 5 columns):
[B1] [B2] [B3] [B4] [B5]
[B6] [B7] [B8] [B9] [B10]

Each bay spacing: 20 units apart
Factory floor: 200×200 units
```

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest with WebGL support)

Requires WebGL-enabled browser.

## Performance

- Target: 60 FPS on mid-range laptops
- Optimizations: Frustum culling, geometry reuse, minimal particles

## License

MIT

## Credits

Built with React Three Fiber and Three.js
Sound effects generated using Web Audio API
