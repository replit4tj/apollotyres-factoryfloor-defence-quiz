export interface InputState {
  moveForward: boolean;
  moveBackward: boolean;
  moveLeft: boolean;
  moveRight: boolean;
  rotateX: number; // -1 to 1
  rotateY: number; // -1 to 1
  shoot: boolean;
  pause: boolean;
  confirm: boolean;
  defuse: boolean; // F key to defuse alarms
  speedBoost: boolean; // Shift key for speed boost
}

class InputHandler {
  private keys: Set<string> = new Set();
  private mouseMovement = { x: 0, y: 0 };
  private gamepadIndex: number | null = null;
  private shootPressed = false;
  private pausePressed = false;
  private confirmPressed = false;
  private defusePressed = false;
  private speedBoostPressed = false;

  constructor() {
    this.setupKeyboardListeners();
    this.setupMouseListeners();
    this.setupGamepadListeners();
  }

  private setupKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      this.keys.add(e.code);

      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
    });
  }

  private setupMouseListeners() {
    window.addEventListener('mousemove', (e) => {
      this.mouseMovement.x += e.movementX;
      this.mouseMovement.y += e.movementY;
    });

    window.addEventListener('mousedown', (e) => {
      if (e.button === 0) {
        this.keys.add('MouseLeft');
      }
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) {
        this.keys.delete('MouseLeft');
      }
    });
  }

  private setupGamepadListeners() {
    window.addEventListener('gamepadconnected', (e) => {
      console.log('Gamepad connected:', e.gamepad.id);
      this.gamepadIndex = e.gamepad.index;
    });

    window.addEventListener('gamepaddisconnected', () => {
      console.log('Gamepad disconnected');
      this.gamepadIndex = null;
    });
  }

  private applyDeadzone(value: number, deadzone: number = 0.15): number {
    return Math.abs(value) < deadzone ? 0 : value;
  }

  getInputState(): InputState {
    const gamepads = navigator.getGamepads();
    const gamepad = this.gamepadIndex !== null ? gamepads[this.gamepadIndex] : null;

    // Movement from keyboard
    let moveForward = this.keys.has('KeyW');
    let moveBackward = this.keys.has('KeyS');
    let moveLeft = this.keys.has('KeyA');
    let moveRight = this.keys.has('KeyD');

    // Movement from gamepad left stick
    if (gamepad) {
      const leftStickX = this.applyDeadzone(gamepad.axes[0]);
      const leftStickY = this.applyDeadzone(gamepad.axes[1]);

      if (leftStickY < 0) moveForward = true;
      if (leftStickY > 0) moveBackward = true;
      if (leftStickX < 0) moveLeft = true;
      if (leftStickX > 0) moveRight = true;
    }

    // Rotation from mouse
    let rotateX = this.mouseMovement.x * 0.002;
    let rotateY = this.mouseMovement.y * 0.002;

    // Rotation from gamepad right stick
    if (gamepad) {
      const rightStickX = this.applyDeadzone(gamepad.axes[2]);
      const rightStickY = this.applyDeadzone(gamepad.axes[3]);

      rotateX += rightStickX * 0.05;
      rotateY += rightStickY * 0.05;
    }

    // Shoot from keyboard or gamepad
    const shootKey = this.keys.has('Space') || this.keys.has('MouseLeft');
    const shootGamepad = gamepad ? gamepad.buttons[0]?.pressed : false;
    const shoot = (shootKey || shootGamepad) && !this.shootPressed;

    if (shootKey || shootGamepad) {
      this.shootPressed = true;
    } else {
      this.shootPressed = false;
    }

    // Pause from keyboard or gamepad
    const pauseKey = this.keys.has('Escape');
    const pauseGamepad = gamepad ? gamepad.buttons[1]?.pressed : false;
    const pause = (pauseKey || pauseGamepad) && !this.pausePressed;

    if (pauseKey || pauseGamepad) {
      this.pausePressed = true;
    } else {
      this.pausePressed = false;
    }

    // Confirm from keyboard or gamepad
    const confirmKey = this.keys.has('Enter');
    const confirmGamepad = gamepad ? gamepad.buttons[9]?.pressed : false;
    const confirm = (confirmKey || confirmGamepad) && !this.confirmPressed;

    if (confirmKey || confirmGamepad) {
      this.confirmPressed = true;
    } else {
      this.confirmPressed = false;
    }

    // Defuse from keyboard (F key) or gamepad (X button / button 2)
    const defuseKey = this.keys.has('KeyF');
    const defuseGamepad = gamepad ? gamepad.buttons[2]?.pressed : false;
    const defuse = (defuseKey || defuseGamepad) && !this.defusePressed;

    if (defuseKey || defuseGamepad) {
      this.defusePressed = true;
    } else {
      this.defusePressed = false;
    }

    // Speed boost from keyboard (Shift key) or gamepad (L1 / button 4)
    const speedBoostKey = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    const speedBoostGamepad = gamepad ? gamepad.buttons[4]?.pressed : false;
    const speedBoost = (speedBoostKey || speedBoostGamepad) && !this.speedBoostPressed;

    if (speedBoostKey || speedBoostGamepad) {
      this.speedBoostPressed = true;
    } else {
      this.speedBoostPressed = false;
    }

    // Reset mouse movement after reading
    this.mouseMovement.x = 0;
    this.mouseMovement.y = 0;

    return {
      moveForward,
      moveBackward,
      moveLeft,
      moveRight,
      rotateX,
      rotateY,
      shoot,
      pause,
      confirm,
      defuse,
      speedBoost
    };
  }

  reset() {
    this.keys.clear();
    this.mouseMovement = { x: 0, y: 0 };
  }
}

export default new InputHandler();
