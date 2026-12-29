(() => {
  'use strict';

  /**
   * Core configuration and design constants for SECURITY SHIFT.
   */
  const CONFIG = Object.freeze({
    TILE_SIZE: 48,
    GRID_COLS: 20,
    GRID_ROWS: 12,
    CANVAS_WIDTH: 960,
    CANVAS_HEIGHT: 576,
    MOVE_DURATION_SEC: 0.115,
    BUMP_DURATION_SEC: 0.16,
    MAX_DT_SEC: 0.05,
    TILES: Object.freeze({
      FLOOR: 0,
      WALL: 1,
      PILLAR: 2,
      TERMINAL: 3,
      HAZARD: 4,
    }),
    STATES: Object.freeze({
      MAIN_MENU: 'MAIN_MENU',
      PLAYING: 'PLAYING',
      PAUSED: 'PAUSED',
      COMPLETE: 'COMPLETE',
    }),
    COLORS: Object.freeze({
      FLOOR_A: '#0b121e',
      FLOOR_B: '#0d1524',
      GRID_LINE: 'rgba(56, 189, 248, 0.08)',
      WALL_BASE: '#1a2639',
      WALL_TOP: '#25354d',
      WALL_TRIM: '#38bdf8',
      PILLAR_BASE: '#152033',
      HAZARD_STRIPE: 'rgba(251, 191, 36, 0.16)',
      TERMINAL_GLOW: 'rgba(52, 211, 153, 0.22)',
      TERMINAL_CORE: '#34d399',
      PLAYER_BODY: '#38bdf8',
      PLAYER_VISOR: '#e0f2fe',
      PLAYER_SHADOW: 'rgba(0, 0, 0, 0.45)',
      BUMP_FLASH: '#ff3b5c',
    }),
  });

  /**
   * Playable facility sectors selectable from the Main Menu.
   */
  const LEVELS = [
    {
      id: 0,
      code: '01 // PERIMETER',
      name: 'Perimeter Gate',
      description: 'Outer security wing with server pillars and hazard airlocks.',
      start: { col: 2, row: 9 },
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 2, 0, 0, 1, 0, 2, 0, 0, 0, 2, 0, 1, 0, 0, 2, 3, 0, 1],
        [1, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 1, 4, 4, 1, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 1, 4, 1, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 4, 4, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 2, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 2, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
    {
      id: 1,
      code: '02 // SERVER CORE',
      name: 'Data Nexus',
      description: 'Dense server rack maze protecting the central terminal.',
      start: { col: 1, row: 2 },
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 2, 0, 0, 2, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 2, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 2, 0, 1],
        [1, 0, 0, 0, 4, 0, 1, 0, 2, 3, 2, 0, 0, 1, 0, 4, 0, 0, 0, 1],
        [1, 1, 4, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 1, 4, 1, 1],
        [1, 0, 0, 0, 0, 0, 1, 1, 4, 1, 1, 4, 1, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 2, 2, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 2, 0, 0, 0, 0, 2, 0, 1, 0, 0, 0, 0, 1],
        [1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 0, 1],
        [1, 0, 0, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 2, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
    {
      id: 2,
      code: '03 // REACTOR VAULT',
      name: 'Reactor Vault',
      description: 'High-security containment corridor with narrow choke points.',
      start: { col: 1, row: 10 },
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 3, 1],
        [1, 0, 1, 1, 1, 0, 1, 0, 2, 1, 1, 2, 0, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 4, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 0, 2, 1, 1, 1, 4, 1, 1, 4, 1, 1, 1, 2, 0, 1, 0, 1],
        [1, 0, 4, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 1],
        [1, 0, 1, 1, 1, 0, 2, 0, 1, 4, 4, 1, 0, 2, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 1, 4, 0, 1, 1, 4, 1, 1, 0, 0, 1, 1, 4, 1, 1, 0, 4, 1, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 2, 0, 0, 1, 0, 0, 2, 0, 0, 2, 0, 0, 1, 0, 0, 2, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
  ];

  const DIRECTION_VECTORS = Object.freeze({
    UP: { dx: 0, dy: -1 },
    DOWN: { dx: 0, dy: 1 },
    LEFT: { dx: -1, dy: 0 },
    RIGHT: { dx: 1, dy: 0 },
  });

  const KEY_TO_DIRECTION = Object.freeze({
    ArrowUp: 'UP',
    KeyW: 'UP',
    ArrowDown: 'DOWN',
    KeyS: 'DOWN',
    ArrowLeft: 'LEFT',
    KeyA: 'LEFT',
    ArrowRight: 'RIGHT',
    KeyD: 'RIGHT',
  });

  /**
   * Lightweight Web Audio API synthesizer for UI and gameplay SFX.
   */
  class SoundManager {
    constructor() {
      this.enabled = true;
      this.sfxVolume = 0.7;
      this.uiVolume = 0.6;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    playTone(freq, duration, type, volume) {
      const ctx = this.ensureContext();
      if (!ctx || volume <= 0) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume * 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    playHover() {
      this.playTone(640, 0.045, 'sine', this.uiVolume * 0.5);
    }

    playClick() {
      this.playTone(880, 0.07, 'triangle', this.uiVolume);
    }

    playMove() {
      this.playTone(320, 0.04, 'sine', this.sfxVolume * 0.45);
    }

    playBump() {
      this.playTone(135, 0.11, 'sawtooth', this.sfxVolume * 0.7);
    }

    playComplete() {
      this.playTone(523.25, 0.12, 'triangle', this.sfxVolume);
      setTimeout(() => this.playTone(659.25, 0.14, 'triangle', this.sfxVolume), 90);
      setTimeout(() => this.playTone(783.99, 0.2, 'triangle', this.sfxVolume), 180);
    }
  }

  /**
   * Tracks keyboard state and queues directional inputs for crisp grid traversal.
   */
  class InputManager {
    constructor() {
      this.heldDirections = [];
      this.bufferedDirection = null;
      this.onActionCallback = null;

      this.handleKeyDown = this.handleKeyDown.bind(this);
      this.handleKeyUp = this.handleKeyUp.bind(this);
      this.clear = this.clear.bind(this);
    }

    attach(onAction) {
      this.onActionCallback = onAction;
      window.addEventListener('keydown', this.handleKeyDown);
      window.addEventListener('keyup', this.handleKeyUp);
      window.addEventListener('blur', this.clear);
    }

    handleKeyDown(event) {
      const direction = KEY_TO_DIRECTION[event.code];
      if (direction) {
        event.preventDefault();
        if (!this.heldDirections.includes(direction)) {
          this.heldDirections.push(direction);
        }
        this.bufferedDirection = direction;
        return;
      }

      if (event.repeat) return;

      if (event.code === 'KeyP' || event.code === 'Escape') {
        event.preventDefault();
        this.onActionCallback?.('TOGGLE_PAUSE');
      } else if (event.code === 'KeyR') {
        event.preventDefault();
        this.onActionCallback?.('RESET');
      } else if (event.code === 'Enter' || event.code === 'Space') {
        if (document.activeElement?.tagName === 'BUTTON') return;
        event.preventDefault();
        this.onActionCallback?.('CONFIRM');
      }
    }

    handleKeyUp(event) {
      const direction = KEY_TO_DIRECTION[event.code];
      if (!direction) return;
      this.heldDirections = this.heldDirections.filter((d) => d !== direction);
    }

    consumeDirection() {
      if (this.bufferedDirection) {
        const dir = this.bufferedDirection;
        this.bufferedDirection = null;
        return dir;
      }
      return this.heldDirections.at(-1) ?? null;
    }

    clear() {
      this.heldDirections.length = 0;
      this.bufferedDirection = null;
    }
  }

  /**
   * Represents the facility grid, tile collision rules, and environment rendering.
   */
  class FacilityMap {
    constructor(layout) {
      this.loadLayout(layout);
    }

    loadLayout(layout) {
      this.grid = layout.map((row) => [...row]);
      this.rows = this.grid.length;
      this.cols = this.grid[0].length;
    }

    isInside(col, row) {
      return col >= 0 && col < this.cols && row >= 0 && row < this.rows;
    }

    getTile(col, row) {
      if (!this.isInside(col, row)) return CONFIG.TILES.WALL;
      return this.grid[row][col];
    }

    isWalkable(col, row) {
      const tile = this.getTile(col, row);
      return tile !== CONFIG.TILES.WALL && tile !== CONFIG.TILES.PILLAR;
    }

    render(ctx, elapsedSec) {
      const size = CONFIG.TILE_SIZE;

      for (let row = 0; row < this.rows; row++) {
        for (let col = 0; col < this.cols; col++) {
          const tile = this.grid[row][col];
          const x = col * size;
          const y = row * size;

          this.drawFloorTile(ctx, x, y, size, (row + col) % 2 === 0);

          if (tile === CONFIG.TILES.HAZARD) {
            this.drawHazardTile(ctx, x, y, size);
          } else if (tile === CONFIG.TILES.WALL) {
            this.drawWallTile(ctx, x, y, size);
          } else if (tile === CONFIG.TILES.PILLAR) {
            this.drawPillarTile(ctx, x, y, size, elapsedSec, row + col);
          } else if (tile === CONFIG.TILES.TERMINAL) {
            this.drawTerminalTile(ctx, x, y, size, elapsedSec);
          }
        }
      }
    }

    drawFloorTile(ctx, x, y, size, isEven) {
      ctx.fillStyle = isEven ? CONFIG.COLORS.FLOOR_A : CONFIG.COLORS.FLOOR_B;
      ctx.fillRect(x, y, size, size);

      ctx.strokeStyle = CONFIG.COLORS.GRID_LINE;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 0.5, y + 0.5, size - 1, size - 1);
    }

    drawHazardTile(ctx, x, y, size) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, size, size);
      ctx.clip();

      ctx.strokeStyle = CONFIG.COLORS.HAZARD_STRIPE;
      ctx.lineWidth = 6;
      for (let offset = -size; offset < size * 2; offset += 14) {
        ctx.beginPath();
        ctx.moveTo(x + offset, y);
        ctx.lineTo(x + offset + size, y + size);
        ctx.stroke();
      }
      ctx.restore();
    }

    drawWallTile(ctx, x, y, size) {
      ctx.fillStyle = CONFIG.COLORS.WALL_BASE;
      ctx.fillRect(x, y, size, size);

      ctx.fillStyle = CONFIG.COLORS.WALL_TOP;
      ctx.fillRect(x + 3, y + 3, size - 6, size - 10);

      ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
      ctx.fillRect(x + 3, y + 3, size - 6, 2);
    }

    drawPillarTile(ctx, x, y, size, elapsedSec, phaseOffset) {
      const pad = 7;
      ctx.fillStyle = CONFIG.COLORS.PILLAR_BASE;
      ctx.fillRect(x + pad, y + pad, size - pad * 2, size - pad * 2);

      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + pad + 0.5, y + pad + 0.5, size - pad * 2 - 1, size - pad * 2 - 1);

      const pulse = Math.sin(elapsedSec * 3.5 + phaseOffset) > 0;
      ctx.fillStyle = pulse ? CONFIG.COLORS.WALL_TRIM : '#1e3a5f';
      ctx.fillRect(x + size * 0.5 - 3, y + pad + 6, 6, 3);
    }

    drawTerminalTile(ctx, x, y, size, elapsedSec) {
      const pulse = 0.65 + 0.35 * Math.sin(elapsedSec * 4);
      const cx = x + size / 2;
      const cy = y + size / 2;

      ctx.fillStyle = CONFIG.COLORS.TERMINAL_GLOW;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.42, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(52, 211, 153, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 11, y + 11, size - 22, size - 22);

      ctx.fillStyle = CONFIG.COLORS.TERMINAL_CORE;
      ctx.fillRect(cx - 5, cy - 5, 10, 10);
    }
  }

  /**
   * Grid-locked player operative with smooth visual interpolation and collision bump feedback.
   */
  class Player {
    constructor(startCol, startRow) {
      this.setSpawn(startCol, startRow);
    }

    setSpawn(startCol, startRow) {
      this.startCol = startCol;
      this.startRow = startRow;
      this.reset();
    }

    reset() {
      this.col = this.startCol;
      this.row = this.startRow;
      this.fromCol = this.startCol;
      this.fromRow = this.startRow;
      this.facing = 'RIGHT';
      this.isMoving = false;
      this.moveProgress = 0;

      this.bumpTimer = 0;
      this.bumpVec = { dx: 0, dy: 0 };
    }

    tryMove(direction, map, sound) {
      if (this.isMoving || !direction) return false;

      this.facing = direction;
      const vec = DIRECTION_VECTORS[direction];
      const nextCol = this.col + vec.dx;
      const nextRow = this.row + vec.dy;

      if (!map.isWalkable(nextCol, nextRow)) {
        this.bumpTimer = CONFIG.BUMP_DURATION_SEC;
        this.bumpVec = vec;
        sound?.playBump();
        return false;
      }

      this.fromCol = this.col;
      this.fromRow = this.row;
      this.col = nextCol;
      this.row = nextRow;
      this.isMoving = true;
      this.moveProgress = 0;
      sound?.playMove();
      return true;
    }

    update(dt, input, map, sound, onStepComplete) {
      if (this.bumpTimer > 0) {
        this.bumpTimer = Math.max(0, this.bumpTimer - dt);
      }

      if (this.isMoving) {
        this.moveProgress += dt / CONFIG.MOVE_DURATION_SEC;
        if (this.moveProgress >= 1) {
          this.moveProgress = 0;
          this.fromCol = this.col;
          this.fromRow = this.row;
          this.isMoving = false;
          onStepComplete?.(this.col, this.row);
        }
      }

      if (!this.isMoving) {
        const nextDir = input.consumeDirection();
        if (nextDir) {
          this.tryMove(nextDir, map, sound);
        }
      }
    }

    getRenderPosition() {
      const t = this.isMoving ? this.moveProgress : 0;
      const eased = 1 - (1 - t) * (1 - t);
      const interpCol = this.fromCol + (this.col - this.fromCol) * eased;
      const interpRow = this.fromRow + (this.row - this.fromRow) * eased;

      let bumpOffsetX = 0;
      let bumpOffsetY = 0;
      if (this.bumpTimer > 0) {
        const bumpRatio = Math.sin((this.bumpTimer / CONFIG.BUMP_DURATION_SEC) * Math.PI);
        bumpOffsetX = this.bumpVec.dx * bumpRatio * 6;
        bumpOffsetY = this.bumpVec.dy * bumpRatio * 6;
      }

      return {
        x: (interpCol + 0.5) * CONFIG.TILE_SIZE + bumpOffsetX,
        y: (interpRow + 0.5) * CONFIG.TILE_SIZE + bumpOffsetY,
      };
    }

    render(ctx) {
      const { x, y } = this.getRenderPosition();
      const radius = CONFIG.TILE_SIZE * 0.31;
      const isBumping = this.bumpTimer > 0;

      ctx.fillStyle = CONFIG.COLORS.PLAYER_SHADOW;
      ctx.beginPath();
      ctx.ellipse(x, y + radius * 0.72, radius * 0.9, radius * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = isBumping ? CONFIG.COLORS.BUMP_FLASH : CONFIG.COLORS.PLAYER_BODY;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 2;
      ctx.stroke();

      const vec = DIRECTION_VECTORS[this.facing];
      ctx.fillStyle = CONFIG.COLORS.PLAYER_VISOR;
      ctx.beginPath();
      ctx.arc(
        x + vec.dx * (radius * 0.45),
        y + vec.dy * (radius * 0.45),
        radius * 0.28,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
  }

  /**
   * Manages the Main Menu views, level selection, sound controls, and HUD sync.
   */
  class InterfaceController {
    constructor(sound) {
      this.sound = sound;

      // HUD
      this.levelEl = document.getElementById('hud-level');
      this.statusEl = document.getElementById('hud-status');
      this.objectiveEl = document.getElementById('hud-objective');
      this.coordsEl = document.getElementById('hud-coords');
      this.stateEl = document.getElementById('hud-state');

      // Main Menu
      this.mainMenuEl = document.getElementById('main-menu');
      this.menuSelectedLevelEl = document.getElementById('menu-selected-level');
      this.menuSoundBadgeEl = document.getElementById('menu-sound-badge');
      this.panels = [...this.mainMenuEl.querySelectorAll('[data-panel]')];
      this.levelGridEl = document.getElementById('level-grid');

      // Sound controls
      this.toggleAudioBtn = document.getElementById('toggle-audio');
      this.sfxSlider = document.getElementById('slider-sfx');
      this.uiSlider = document.getElementById('slider-ui');
      this.sfxVolLabel = document.getElementById('sfx-vol-label');
      this.uiVolLabel = document.getElementById('ui-vol-label');
      this.testSoundBtn = document.getElementById('btn-test-sound');

      // In-game Overlay
      this.overlayEl = document.getElementById('game-overlay');
      this.overlayTagEl = document.getElementById('overlay-tag');
      this.overlayTitleEl = document.getElementById('overlay-title');
      this.overlayMessageEl = document.getElementById('overlay-message');
      this.overlayActionEl = document.getElementById('overlay-action');
      this.overlayMenuEl = document.getElementById('overlay-menu');
    }

    init({ onPlay, onSelectLevel, onOverlayAction, onReturnToMenu }) {
      this.buildLevelCards(onSelectLevel);
      this.bindMenuNavigation(onPlay);
      this.bindSoundSettings();

      this.overlayActionEl.addEventListener('click', () => {
        this.sound.playClick();
        onOverlayAction();
      });
      this.overlayMenuEl.addEventListener('click', () => {
        this.sound.playClick();
        onReturnToMenu();
      });

      this.mainMenuEl.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('mouseenter', () => this.sound.playHover());
      });
    }

    buildLevelCards(onSelectLevel) {
      const cards = LEVELS.map((level, index) => {
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'level-card';
        card.dataset.levelId = String(level.id);
        card.dataset.selected = index === 0 ? 'true' : 'false';

        const code = document.createElement('span');
        code.className = 'level-code';
        code.textContent = level.code;

        const name = document.createElement('span');
        name.className = 'level-name';
        name.textContent = level.name;

        const desc = document.createElement('span');
        desc.className = 'level-desc';
        desc.textContent = level.description;

        card.append(code, name, desc);
        card.addEventListener('click', () => {
          this.sound.playClick();
          onSelectLevel(level.id);
          this.setSelectedLevel(level);
          this.showMenuView('home');
        });
        return card;
      });

      this.levelGridEl.replaceChildren(...cards);
    }

    bindMenuNavigation(onPlay) {
      document.getElementById('btn-play').addEventListener('click', () => {
        this.sound.playClick();
        onPlay();
      });
      document.getElementById('btn-levels').addEventListener('click', () => {
        this.sound.playClick();
        this.showMenuView('levels');
      });
      document.getElementById('btn-howto').addEventListener('click', () => {
        this.sound.playClick();
        this.showMenuView('howto');
      });
      document.getElementById('btn-sound').addEventListener('click', () => {
        this.sound.playClick();
        this.showMenuView('sound');
      });
      document.getElementById('btn-credits').addEventListener('click', () => {
        this.sound.playClick();
        this.showMenuView('credits');
      });

      this.mainMenuEl.querySelectorAll('[data-back]').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.sound.playClick();
          this.showMenuView('home');
        });
      });
    }

    bindSoundSettings() {
      this.toggleAudioBtn.addEventListener('click', () => {
        this.sound.enabled = !this.sound.enabled;
        this.toggleAudioBtn.setAttribute('aria-pressed', String(this.sound.enabled));
        this.toggleAudioBtn.textContent = this.sound.enabled ? 'ENABLED' : 'MUTED';
        this.menuSoundBadgeEl.textContent = this.sound.enabled ? 'AUDIO ON' : 'MUTED';
        if (this.sound.enabled) this.sound.playClick();
      });

      this.sfxSlider.addEventListener('input', () => {
        this.sound.sfxVolume = Number(this.sfxSlider.value) / 100;
        this.sfxVolLabel.textContent = `${this.sfxSlider.value}%`;
      });

      this.uiSlider.addEventListener('input', () => {
        this.sound.uiVolume = Number(this.uiSlider.value) / 100;
        this.uiVolLabel.textContent = `${this.uiSlider.value}%`;
      });

      this.testSoundBtn.addEventListener('click', () => {
        this.sound.playComplete();
      });
    }

    showMenuView(viewName) {
      this.mainMenuEl.dataset.view = viewName;
      for (const panel of this.panels) {
        panel.hidden = panel.dataset.panel !== viewName;
      }
    }

    setSelectedLevel(level) {
      this.levelEl.textContent = level.code;
      this.menuSelectedLevelEl.textContent = level.code;
      for (const card of this.levelGridEl.querySelectorAll('.level-card')) {
        card.dataset.selected = card.dataset.levelId === String(level.id) ? 'true' : 'false';
      }
    }

    updateTelemetry(player, state) {
      const colText = String(player.col).padStart(2, '0');
      const rowText = String(player.row).padStart(2, '0');
      this.coordsEl.textContent = `[${colText}, ${rowText}]`;
      this.stateEl.textContent = state;
    }

    syncState(state, level) {
      this.levelEl.textContent = level.code;
      this.stateEl.textContent = state;

      if (state === CONFIG.STATES.MAIN_MENU) {
        this.setStatus('STANDBY', 'ready');
        this.objectiveEl.textContent = 'Select Operation';
        this.mainMenuEl.dataset.visible = 'true';
        this.overlayEl.dataset.visible = 'false';
        this.showMenuView('home');
      } else if (state === CONFIG.STATES.PLAYING) {
        this.setStatus('ACTIVE', 'active');
        this.objectiveEl.textContent = 'Access Security Terminal';
        this.mainMenuEl.dataset.visible = 'false';
        this.overlayEl.dataset.visible = 'false';
      } else if (state === CONFIG.STATES.PAUSED) {
        this.setStatus('PAUSED', 'paused');
        this.showOverlay(
          'SHIFT SUSPENDED',
          'PAUSED',
          'Facility systems are on hold. Resume your patrol when ready.',
          'RESUME SHIFT',
        );
      } else if (state === CONFIG.STATES.COMPLETE) {
        this.setStatus('VERIFIED', 'complete');
        this.objectiveEl.textContent = 'Terminal Accessed — Sector Clear';
        this.showOverlay(
          'OBJECTIVE COMPLETE',
          'SHIFT CLEARED',
          `${level.name} verified. Replay sector or return to Main Menu.`,
          'REPLAY SECTOR',
        );
      }
    }

    setStatus(label, stateAttr) {
      this.statusEl.textContent = label;
      this.statusEl.dataset.state = stateAttr;
    }

    showOverlay(tag, title, message, buttonLabel) {
      this.overlayTagEl.textContent = tag;
      this.overlayTitleEl.textContent = title;
      this.overlayMessageEl.textContent = message;
      this.overlayActionEl.textContent = buttonLabel;
      this.overlayEl.dataset.visible = 'true';
    }
  }

  /**
   * Coordinates the game loop, state transitions, and canvas rendering.
   */
  class GameEngine {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');

      this.currentLevelIndex = 0;
      const initialLevel = LEVELS[this.currentLevelIndex];

      this.sound = new SoundManager();
      this.input = new InputManager();
      this.map = new FacilityMap(initialLevel.layout);
      this.player = new Player(initialLevel.start.col, initialLevel.start.row);
      this.ui = new InterfaceController(this.sound);

      this.state = CONFIG.STATES.MAIN_MENU;
      this.elapsedSec = 0;
      this.lastFrameTime = 0;

      this.loop = this.loop.bind(this);
      this.handleAction = this.handleAction.bind(this);
      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    }

    init() {
      this.configureCanvasResolution();
      this.input.attach(this.handleAction);
      this.ui.init({
        onPlay: () => this.startShift(),
        onSelectLevel: (levelId) => this.selectLevel(levelId),
        onOverlayAction: () => this.handleAction('CONFIRM'),
        onReturnToMenu: () => this.setState(CONFIG.STATES.MAIN_MENU),
      });
      document.addEventListener('visibilitychange', this.handleVisibilityChange);

      this.setState(CONFIG.STATES.MAIN_MENU);

      requestAnimationFrame((timestamp) => {
        this.lastFrameTime = timestamp;
        requestAnimationFrame(this.loop);
      });
    }

    configureCanvasResolution() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = CONFIG.CANVAS_WIDTH * dpr;
      this.canvas.height = CONFIG.CANVAS_HEIGHT * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    selectLevel(levelId) {
      this.currentLevelIndex = levelId;
      const level = LEVELS[levelId];
      this.map.loadLayout(level.layout);
      this.player.setSpawn(level.start.col, level.start.row);
      this.ui.updateTelemetry(this.player, this.state);
    }

    startShift() {
      const level = LEVELS[this.currentLevelIndex];
      this.map.loadLayout(level.layout);
      this.player.setSpawn(level.start.col, level.start.row);
      this.input.clear();
      this.setState(CONFIG.STATES.PLAYING);
    }

    setState(nextState) {
      this.state = nextState;
      const level = LEVELS[this.currentLevelIndex];
      this.ui.syncState(nextState, level);
      this.ui.updateTelemetry(this.player, nextState);
    }

    handleAction(action) {
      if (action === 'CONFIRM') {
        if (this.state === CONFIG.STATES.MAIN_MENU) {
          this.startShift();
        } else if (this.state === CONFIG.STATES.PAUSED) {
          this.setState(CONFIG.STATES.PLAYING);
        } else if (this.state === CONFIG.STATES.COMPLETE) {
          this.startShift();
        }
        return;
      }

      if (action === 'TOGGLE_PAUSE') {
        if (this.state === CONFIG.STATES.PLAYING) {
          this.setState(CONFIG.STATES.PAUSED);
        } else if (this.state === CONFIG.STATES.PAUSED) {
          this.setState(CONFIG.STATES.PLAYING);
        } else if (this.state === CONFIG.STATES.MAIN_MENU) {
          this.ui.showMenuView('home');
        }
        return;
      }

      if (action === 'RESET' && this.state === CONFIG.STATES.PLAYING) {
        this.startShift();
      }
    }

    handleVisibilityChange() {
      if (document.hidden && this.state === CONFIG.STATES.PLAYING) {
        this.setState(CONFIG.STATES.PAUSED);
      }
    }

    update(dt) {
      this.elapsedSec += dt;

      if (this.state !== CONFIG.STATES.PLAYING) return;

      this.player.update(dt, this.input, this.map, this.sound, (col, row) => {
        this.ui.updateTelemetry(this.player, this.state);
        if (this.map.getTile(col, row) === CONFIG.TILES.TERMINAL) {
          this.sound.playComplete();
          this.setState(CONFIG.STATES.COMPLETE);
        }
      });
    }

    render() {
      this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      this.map.render(this.ctx, this.elapsedSec);
      this.player.render(this.ctx);
    }

    loop(timestamp) {
      const rawDt = (timestamp - this.lastFrameTime) / 1000;
      this.lastFrameTime = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DT_SEC);

      this.update(dt);
      this.render();

      requestAnimationFrame(this.loop);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const game = new GameEngine();
    game.init();
  });
})();
