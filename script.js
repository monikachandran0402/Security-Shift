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
      TITLE: 'TITLE',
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
      PILLAR_CORE: '#0f172a',
      HAZARD_STRIPE: 'rgba(251, 191, 36, 0.16)',
      TERMINAL_GLOW: 'rgba(52, 211, 153, 0.22)',
      TERMINAL_CORE: '#34d399',
      PLAYER_BODY: '#38bdf8',
      PLAYER_VISOR: '#e0f2fe',
      PLAYER_SHADOW: 'rgba(0, 0, 0, 0.45)',
      BUMP_FLASH: '#fb7185',
    }),
  });

  /**
   * Sector 01 layout (20 cols x 12 rows).
   * 0 = Floor, 1 = Wall, 2 = Server Pillar, 3 = Security Terminal, 4 = Hazard Strip
   */
  const SECTOR_01_LAYOUT = [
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

      // Blinking server rack indicator LED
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

    tryMove(direction, map) {
      if (this.isMoving || !direction) return false;

      this.facing = direction;
      const vec = DIRECTION_VECTORS[direction];
      const nextCol = this.col + vec.dx;
      const nextRow = this.row + vec.dy;

      if (!map.isWalkable(nextCol, nextRow)) {
        this.bumpTimer = CONFIG.BUMP_DURATION_SEC;
        this.bumpVec = vec;
        return false;
      }

      this.fromCol = this.col;
      this.fromRow = this.row;
      this.col = nextCol;
      this.row = nextRow;
      this.isMoving = true;
      this.moveProgress = 0;
      return true;
    }

    update(dt, input, map, onStepComplete) {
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
          this.tryMove(nextDir, map);
        }
      }
    }

    getRenderPosition() {
      const t = this.isMoving ? this.moveProgress : 0;
      // Ease-out quad for crisp grid snap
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

      // Ground shadow
      ctx.fillStyle = CONFIG.COLORS.PLAYER_SHADOW;
      ctx.beginPath();
      ctx.ellipse(x, y + radius * 0.72, radius * 0.9, radius * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Operative chassis
      ctx.fillStyle = isBumping ? CONFIG.COLORS.BUMP_FLASH : CONFIG.COLORS.PLAYER_BODY;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Directional visor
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
   * Synchronizes DOM HUD elements and state overlays with the game state machine.
   */
  class HUDController {
    constructor() {
      this.levelEl = document.getElementById('hud-level');
      this.statusEl = document.getElementById('hud-status');
      this.objectiveEl = document.getElementById('hud-objective');
      this.coordsEl = document.getElementById('hud-coords');
      this.stateEl = document.getElementById('hud-state');

      this.overlayEl = document.getElementById('game-overlay');
      this.overlayTagEl = document.getElementById('overlay-tag');
      this.overlayTitleEl = document.getElementById('overlay-title');
      this.overlayMessageEl = document.getElementById('overlay-message');
      this.overlayActionEl = document.getElementById('overlay-action');
    }

    bindOverlayAction(handler) {
      this.overlayActionEl.addEventListener('click', handler);
    }

    updateTelemetry(player, state) {
      const colText = String(player.col).padStart(2, '0');
      const rowText = String(player.row).padStart(2, '0');
      this.coordsEl.textContent = `[${colText}, ${rowText}]`;
      this.stateEl.textContent = state;
    }

    syncState(state) {
      this.levelEl.textContent = '01 // PERIMETER';
      this.stateEl.textContent = state;

      if (state === CONFIG.STATES.TITLE) {
        this.setStatus('STANDBY', 'ready');
        this.objectiveEl.textContent = 'Access Security Terminal';
        this.showOverlay(
          'PHASE 01 // FOUNDATION',
          'SECURITY SHIFT',
          'Navigate the facility grid, test wall and pillar collision, and reach the Security Terminal.',
          'BEGIN SHIFT',
        );
      } else if (state === CONFIG.STATES.PLAYING) {
        this.setStatus('ACTIVE', 'active');
        this.objectiveEl.textContent = 'Access Security Terminal';
        this.hideOverlay();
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
          'Security Terminal reached and perimeter grid verified. Ready for next phase.',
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

    hideOverlay() {
      this.overlayEl.dataset.visible = 'false';
    }
  }

  /**
   * Coordinates the game loop, state transitions, and canvas rendering.
   */
  class GameEngine {
    constructor() {
      this.canvas = document.getElementById('game-canvas');
      this.ctx = this.canvas.getContext('2d');

      this.input = new InputManager();
      this.map = new FacilityMap(SECTOR_01_LAYOUT);
      this.player = new Player(2, 9);
      this.hud = new HUDController();

      this.state = CONFIG.STATES.TITLE;
      this.elapsedSec = 0;
      this.lastFrameTime = 0;

      this.loop = this.loop.bind(this);
      this.handleAction = this.handleAction.bind(this);
      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    }

    init() {
      this.configureCanvasResolution();
      this.input.attach(this.handleAction);
      this.hud.bindOverlayAction(() => this.handleAction('CONFIRM'));
      document.addEventListener('visibilitychange', this.handleVisibilityChange);

      this.setState(CONFIG.STATES.TITLE);
      this.hud.updateTelemetry(this.player, this.state);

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

    setState(nextState) {
      this.state = nextState;
      this.hud.syncState(nextState);
      this.hud.updateTelemetry(this.player, nextState);
    }

    resetSector() {
      this.player.reset();
      this.input.clear();
      this.setState(CONFIG.STATES.PLAYING);
    }

    handleAction(action) {
      if (action === 'CONFIRM') {
        if (this.state === CONFIG.STATES.TITLE || this.state === CONFIG.STATES.PAUSED) {
          this.setState(CONFIG.STATES.PLAYING);
        } else if (this.state === CONFIG.STATES.COMPLETE) {
          this.resetSector();
        }
        return;
      }

      if (action === 'TOGGLE_PAUSE') {
        if (this.state === CONFIG.STATES.PLAYING) {
          this.setState(CONFIG.STATES.PAUSED);
        } else if (this.state === CONFIG.STATES.PAUSED) {
          this.setState(CONFIG.STATES.PLAYING);
        }
        return;
      }

      if (action === 'RESET') {
        this.resetSector();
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

      this.player.update(dt, this.input, this.map, (col, row) => {
        this.hud.updateTelemetry(this.player, this.state);
        if (this.map.getTile(col, row) === CONFIG.TILES.TERMINAL) {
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
