import useGameStore from '../../stores/gameStore';

export default function QuizOverlay() {
  const activeQuiz = useGameStore((state) => state.activeQuiz);
  const quizActive = useGameStore((state) => state.quizActive);
  const activeBayId = useGameStore((state) => state.activeBayId);
  const bossActive = useGameStore((state) => state.bossActive);

  if (!quizActive || !activeQuiz) return null;

  return (
    <div style={{
      position: 'fixed',
      top: '30%',
      left: '50%',
      transform: 'translate(-50%, -50%)',
      backgroundColor: 'rgba(0, 0, 0, 0.9)',
      padding: '30px',
      borderRadius: '10px',
      border: '3px solid #00ff00',
      minWidth: '600px',
      maxWidth: '800px',
      fontFamily: 'monospace',
      color: 'white',
      zIndex: 200,
      textAlign: 'center'
    }}>
      <h2 style={{
        color: bossActive ? '#ff0000' : '#00ff00',
        marginBottom: '20px',
        fontSize: '24px'
      }}>
        {bossActive ? '⚠️ BOSS QUESTION ⚠️' : `Bay ${activeBayId}: ${activeQuiz.bayName}`}
      </h2>

      <div style={{
        fontSize: '20px',
        marginBottom: '30px',
        lineHeight: '1.6'
      }}>
        {activeQuiz.question}
      </div>

      <div style={{
        padding: '20px',
        backgroundColor: 'rgba(0, 255, 0, 0.1)',
        borderRadius: '5px',
        marginBottom: '20px'
      }}>
        <div style={{ fontSize: '16px', marginBottom: '10px', fontWeight: 'bold' }}>
          Aim at the correct cube and shoot!
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: '20px' }}>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '18px', color: '#00ff00', marginBottom: '5px' }}>◄ A</div>
            <div style={{ fontSize: '14px' }}>{activeQuiz.options[0]}</div>
          </div>
          <div style={{ flex: 1, textAlign: 'center' }}>
            <div style={{ fontSize: '18px', color: '#00ff00', marginBottom: '5px' }}>B ►</div>
            <div style={{ fontSize: '14px' }}>{activeQuiz.options[1]}</div>
          </div>
        </div>
      </div>

      {bossActive && (
        <div style={{
          fontSize: '14px',
          color: '#ff6600',
          fontWeight: 'bold'
        }}>
          Correct answer damages boss | Wrong answer damages you!
        </div>
      )}
    </div>
  );
}
