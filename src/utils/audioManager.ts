class AudioManager {
  private audioContext: AudioContext;
  private masterVolume: GainNode;
  private sfxVolume: number = 0.7;
  private musicVolume: number = 0.3;
  private muted: boolean = false;

  constructor() {
    this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.masterVolume = this.audioContext.createGain();
    this.masterVolume.connect(this.audioContext.destination);
  }

  private playTone(frequency: number, duration: number, volume: number = 0.3, type: OscillatorType = 'sine') {
    if (this.muted) return;

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterVolume);

    oscillator.frequency.value = frequency;
    oscillator.type = type;

    gainNode.gain.setValueAtTime(volume * this.sfxVolume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + duration);
  }

  private playChord(frequencies: number[], duration: number, volume: number = 0.2) {
    frequencies.forEach(freq => {
      this.playTone(freq, duration, volume / frequencies.length);
    });
  }

  // Sound effects
  playLaserShoot() {
    // Pew sound - quick descending tone
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterVolume);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.1);

    gainNode.gain.setValueAtTime(0.3 * this.sfxVolume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.1);
  }

  playCorrectAnswer() {
    // Success chime - ascending notes
    this.playTone(523.25, 0.1, 0.3); // C
    setTimeout(() => this.playTone(659.25, 0.1, 0.3), 100); // E
    setTimeout(() => this.playTone(783.99, 0.2, 0.3), 200); // G
  }

  playWrongAnswer() {
    // Buzzer sound - low harsh tone
    this.playTone(100, 0.3, 0.4, 'square');
  }

  playMachineSaved() {
    // Victory jingle
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C E G C
    notes.forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 0.15, 0.3), i * 100);
    });
  }

  playMachineLost() {
    // Explosion sound - noise burst
    const bufferSize = this.audioContext.sampleRate * 0.3;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize / 4));
    }

    const source = this.audioContext.createBufferSource();
    const gainNode = this.audioContext.createGain();

    source.buffer = buffer;
    source.connect(gainNode);
    gainNode.connect(this.masterVolume);

    gainNode.gain.setValueAtTime(0.5 * this.sfxVolume, this.audioContext.currentTime);

    source.start(this.audioContext.currentTime);
  }

  playBossHit() {
    // Heavy impact
    this.playTone(60, 0.2, 0.5, 'square');
    setTimeout(() => this.playTone(80, 0.15, 0.4, 'square'), 50);
  }

  playBossDefeat() {
    // Victory fanfare
    const melody = [
      { freq: 523.25, time: 0 },
      { freq: 659.25, time: 150 },
      { freq: 783.99, time: 300 },
      { freq: 1046.50, time: 450 },
      { freq: 1318.51, time: 600 }
    ];

    melody.forEach(note => {
      setTimeout(() => this.playTone(note.freq, 0.3, 0.3), note.time);
    });
  }

  playGameOver() {
    // Sad descending tones
    this.playTone(392, 0.4, 0.3); // G
    setTimeout(() => this.playTone(349.23, 0.4, 0.3), 300); // F
    setTimeout(() => this.playTone(293.66, 0.6, 0.3), 600); // D
  }

  // Alarm sounds
  playAlarmSound() {
    // Repeating beep pattern
    this.playTone(880, 0.1, 0.4, 'square'); // High beep
    setTimeout(() => this.playTone(880, 0.1, 0.4, 'square'), 200);
  }

  playDefuseSuccess() {
    // Success tone for defusing alarm
    this.playTone(1046.50, 0.15, 0.3); // C
    setTimeout(() => this.playTone(1318.51, 0.2, 0.3), 100); // E
  }

  playSpeedBoost() {
    // Whoosh sound for speed boost
    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.masterVolume);

    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(800, this.audioContext.currentTime + 0.3);

    gainNode.gain.setValueAtTime(0.4 * this.sfxVolume, this.audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);

    oscillator.start(this.audioContext.currentTime);
    oscillator.stop(this.audioContext.currentTime + 0.3);
  }

  // Background music (simple ambient loop)
  private backgroundMusicSource: OscillatorNode | null = null;
  private backgroundMusicGain: GainNode | null = null;

  playBackgroundMusic() {
    if (this.muted || this.backgroundMusicSource) return;

    this.backgroundMusicGain = this.audioContext.createGain();
    this.backgroundMusicSource = this.audioContext.createOscillator();

    this.backgroundMusicSource.type = 'sine';
    this.backgroundMusicSource.frequency.value = 110; // Low A

    this.backgroundMusicGain.gain.setValueAtTime(0.05 * this.musicVolume, this.audioContext.currentTime);

    this.backgroundMusicSource.connect(this.backgroundMusicGain);
    this.backgroundMusicGain.connect(this.masterVolume);

    this.backgroundMusicSource.start();
  }

  stopBackgroundMusic() {
    if (this.backgroundMusicSource) {
      this.backgroundMusicSource.stop();
      this.backgroundMusicSource = null;
      this.backgroundMusicGain = null;
    }
  }

  playBossMusic() {
    this.stopBackgroundMusic();
    // More intense background for boss fight
    // Using a simple implementation for now
    this.playBackgroundMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.stopBackgroundMusic();
    }
    return this.muted;
  }

  setMusicVolume(volume: number) {
    this.musicVolume = Math.max(0, Math.min(1, volume));
  }

  setSFXVolume(volume: number) {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }
}

export default new AudioManager();
