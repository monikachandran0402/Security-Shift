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
    MOVE_DURATION_SEC: 0.11,
    BUMP_DURATION_SEC: 0.16,
    DOOR_ANIM_SPEED: 4.5,
    CYCLE_PHASE_SEC: 2.0,
    CYCLE_PHASE_COUNT: 4,
    CYCLE_WARNING_SEC: 0.75,
    ELECTRIC_CYCLE_SEC: 3.0,
    ELECTRIC_ON_SEC: 1.5,
    ELECTRIC_WARN_SEC: 0.65,
    ROBOT_STEP_SEC: 1.05,
    DETECTION_GRACE_SEC: 0.45,
    COMPLETING_DURATION_SEC: 0.95,
    FINAL_COMPLETING_DURATION_SEC: 1.5,
    MAX_DT_SEC: 0.05,
    TILES: Object.freeze({
      FLOOR: 0,
      WALL: 1,
      PILLAR: 2,
      TERMINAL: 3,
      HAZARD: 4,
      DOOR_CLOSED: 5,
      DOOR_OPEN: 6,
      HIDING_ZONE: 7,
    }),
    STATES: Object.freeze({
      MAIN_MENU: 'MAIN_MENU',
      PLAYING: 'PLAYING',
      PAUSED: 'PAUSED',
      COMPLETING: 'COMPLETING',
      COMPLETE: 'COMPLETE',
      VICTORY: 'VICTORY',
      DETECTED: 'DETECTED',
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
      DOOR_FRAME: '#334155',
      DOOR_PANEL: '#fbbf24',
      TERMINAL_GLOW: 'rgba(52, 211, 153, 0.22)',
      TERMINAL_CORE: '#34d399',
      PLAYER_BODY: '#38bdf8',
      PLAYER_SUIT: '#0284c7',
      PLAYER_VISOR: '#e0f2fe',
      PLAYER_SHADOW: 'rgba(0, 0, 0, 0.45)',
      BUMP_FLASH: '#ff3b5c',
      CAMERA_ACTIVE: '#ff3b5c',
      CAMERA_INACTIVE: '#475569',
      CAMERA_NEXT: '#fbbf24',
    }),
  });

  /**
   * Playable facility sectors with walls (1), pillars (2), terminals (3),
   * hazard strips (4), security doors (5), and predictable security cameras.
   */
  const LEVELS = [
    {
      id: 0,
      code: '01 // PERIMETER',
      name: 'Perimeter Gate',
      description: '2-stage training wing: reach the safe bay, predict the camera cycle, and exit.',
      start: { col: 3, row: 6 },
      cameras: [
        { col: 12, row: 3, range: 4, schedule: ['DOWN', 'DOWN', 'OFF', 'OFF'] },
      ],
      hints: [
        { col: 3, row: 7, text: 'START' },
        { col: 8, row: 7, text: '1. SAFE BAY' },
        { col: 12, row: 7, text: '2. CROSS ON OFF' },
        { col: 16, row: 7, text: 'EXIT DOOR' },
      ],
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
        [1, 1, 1, 0, 2, 0, 1, 0, 2, 0, 0, 0, 0, 0, 2, 0, 0, 1, 1, 1],
        [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 4, 0, 4, 0, 0, 0, 1, 1, 1],
        [1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 4, 0, 4, 0, 0, 3, 1, 1, 1],
        [1, 1, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
    {
      id: 1,
      code: '02 // DOUBLE THREAT',
      name: 'Double Threat',
      description: 'Predict two cameras and moving laser barriers through narrow corridors.',
      start: { col: 1, row: 10 },
      cameras: [
        { col: 5, row: 7, range: 3, schedule: ['DOWN', 'OFF', 'LEFT', 'OFF'] },
        { col: 15, row: 2, range: 3, schedule: ['OFF', 'DOWN', 'DOWN', 'OFF'] },
      ],
      movingLasers: [
        {
          schedule: [
            [{ col: 8, row: 7 }, { col: 8, row: 8 }, { col: 8, row: 9 }],
            [{ col: 9, row: 7 }, { col: 9, row: 8 }, { col: 9, row: 9 }],
            [{ col: 10, row: 7 }, { col: 10, row: 8 }, { col: 10, row: 9 }],
            [],
          ],
        },
        {
          schedule: [
            [{ col: 12, row: 2 }, { col: 13, row: 2 }, { col: 14, row: 2 }],
            [{ col: 12, row: 3 }, { col: 13, row: 3 }, { col: 14, row: 3 }],
            [{ col: 12, row: 4 }, { col: 13, row: 4 }, { col: 14, row: 4 }],
            [{ col: 12, row: 3 }, { col: 13, row: 3 }, { col: 14, row: 3 }],
          ],
        },
      ],
      hints: [
        { col: 1, row: 10, text: 'START' },
        { col: 7, row: 8, text: 'SAFE 1' },
        { col: 11, row: 8, text: 'SAFE 2' },
        { col: 16, row: 4, text: 'SAFE 3' },
        { col: 18, row: 2, text: 'EXIT' },
      ],
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 2, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 0, 0, 0, 0, 0, 3, 1],
        [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1],
        [1, 1, 0, 1, 1, 4, 1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1, 5, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 1, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 0, 0, 0, 0, 4, 4, 4, 0, 0, 1, 0, 2, 1, 1, 1, 1],
        [1, 0, 1, 0, 0, 0, 0, 0, 4, 4, 4, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 0, 1, 1, 4, 4, 4, 1, 0, 1, 1, 1, 1, 2, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
    {
      id: 2,
      code: '03 // POWER GRID',
      name: 'Power Grid',
      description: 'Interconnected pressure plates, rotating lasers, and timed electrical floors.',
      start: { col: 1, row: 10 },
      cameras: [
        { col: 13, row: 1, range: 3, schedule: ['DOWN', 'OFF', 'DOWN', 'OFF'] },
        { col: 17, row: 6, range: 3, schedule: ['OFF', 'LEFT', 'OFF', 'UP'] },
      ],
      rotatingLasers: [
        { col: 7, row: 4, range: 2, schedule: ['DOWN', 'LEFT', 'UP', 'RIGHT'] },
        { col: 14, row: 8, range: 2, schedule: ['UP', 'RIGHT', 'DOWN', 'LEFT'] },
      ],
      pressurePlates: [
        { col: 3, row: 8, circuit: 'A', label: 'A' },
        { col: 11, row: 9, circuit: 'B', label: 'B' },
      ],
      electricFloors: [
        { col: 5, row: 6, circuit: 'A' },
        { col: 6, row: 6, circuit: 'A' },
        { col: 14, row: 5, circuit: 'B' },
        { col: 15, row: 5, circuit: 'B' },
        { col: 10, row: 2, circuit: 'TIMED' },
        { col: 11, row: 2, circuit: 'TIMED' },
      ],
      hints: [
        { col: 3, row: 8, text: 'PLATE A' },
        { col: 11, row: 9, text: 'PLATE B' },
        { col: 10, row: 2, text: 'TIMED GRID' },
        { col: 18, row: 2, text: 'EXIT' },
      ],
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 2, 1, 0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
        [1, 0, 0, 1, 0, 0, 0, 0, 5, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
        [1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1],
        [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1],
        [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 2, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 2, 0, 1, 0, 0, 1, 0, 2, 0, 0, 0, 1, 0, 0, 2, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
    {
      id: 3,
      code: '04 // BLIND SPOT',
      name: 'Blind Spot',
      description: 'Evade patrolling robots, spotlights, and shifting barriers using hiding zones.',
      cyclePhaseSec: 1.6,
      start: { col: 1, row: 10 },
      cameras: [],
      spotlights: [
        { col: 7, row: 6, range: 3, schedule: ['LEFT', 'UP', 'RIGHT', 'DOWN'] },
        { col: 15, row: 3, range: 3, schedule: ['DOWN', 'LEFT', 'UP', 'RIGHT'] },
      ],
      robots: [
        {
          stepSec: 1.05,
          path: [
            { col: 3, row: 8 },
            { col: 4, row: 8 },
            { col: 5, row: 8 },
            { col: 6, row: 8 },
            { col: 5, row: 8 },
            { col: 4, row: 8 },
          ],
        },
        {
          stepSec: 0.9,
          path: [
            { col: 11, row: 5 },
            { col: 12, row: 5 },
            { col: 13, row: 5 },
            { col: 14, row: 5 },
            { col: 13, row: 5 },
            { col: 12, row: 5 },
          ],
        },
      ],
      movingObstacles: [
        {
          schedule: [
            [{ col: 9, row: 6 }],
            [{ col: 9, row: 5 }],
            [{ col: 9, row: 6 }],
            [{ col: 9, row: 7 }],
          ],
        },
        {
          schedule: [
            [{ col: 13, row: 2 }],
            [{ col: 13, row: 3 }],
            [{ col: 13, row: 2 }],
            [{ col: 13, row: 3 }],
          ],
        },
      ],
      hints: [
        { col: 3, row: 9, text: 'HIDE' },
        { col: 10, row: 8, text: 'HIDE' },
        { col: 12, row: 3, text: 'HIDE' },
        { col: 18, row: 2, text: 'EXIT' },
      ],
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 3, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 7, 0, 0, 0, 0, 1, 0, 1],
        [1, 1, 5, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 7, 0, 1, 1, 0, 2, 0, 0, 0, 1],
        [1, 0, 1, 7, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 2, 0, 0, 1, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
    {
      id: 4,
      code: '05 // FINAL OVERRIDE',
      name: 'Final Override',
      description: 'Beat the 60s lockdown across all 4 interconnected security systems.',
      isFinalLevel: true,
      lockdownSec: 60,
      cyclePhaseSec: 1.5,
      start: { col: 1, row: 10 },
      cameras: [
        { col: 13, row: 1, range: 3, schedule: ['DOWN', 'OFF', 'DOWN', 'OFF'] },
        { col: 17, row: 6, range: 3, schedule: ['OFF', 'LEFT', 'OFF', 'UP'] },
      ],
      rotatingLasers: [
        { col: 7, row: 4, range: 2, schedule: ['DOWN', 'LEFT', 'UP', 'RIGHT'] },
        { col: 11, row: 8, range: 2, schedule: ['UP', 'RIGHT', 'DOWN', 'LEFT'] },
      ],
      robots: [
        {
          stepSec: 0.95,
          path: [
            { col: 4, row: 9 },
            { col: 5, row: 9 },
            { col: 6, row: 9 },
            { col: 5, row: 9 },
          ],
        },
        {
          stepSec: 0.85,
          path: [
            { col: 13, row: 5 },
            { col: 14, row: 5 },
            { col: 15, row: 5 },
            { col: 14, row: 5 },
          ],
        },
      ],
      pressurePlates: [
        { col: 3, row: 8, circuit: 'A', label: 'A' },
      ],
      electricFloors: [
        { col: 5, row: 6, circuit: 'A' },
        { col: 6, row: 6, circuit: 'A' },
        { col: 10, row: 2, circuit: 'TIMED' },
        { col: 11, row: 2, circuit: 'TIMED' },
      ],
      hints: [
        { col: 3, row: 8, text: 'PLATE A' },
        { col: 3, row: 9, text: 'SAFE' },
        { col: 10, row: 2, text: 'TIMED' },
        { col: 18, row: 2, text: 'VAULT EXIT' },
      ],
      layout: [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 2, 1, 0, 2, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 1],
        [1, 0, 0, 1, 0, 0, 0, 0, 5, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 1],
        [1, 1, 5, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 1],
        [1, 0, 0, 0, 0, 1, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 0, 1],
        [1, 0, 1, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1],
        [1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        [1, 0, 1, 0, 1, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 2, 0, 1],
        [1, 0, 1, 7, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 0, 1, 0, 0, 2, 0, 0, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ],
    },
  ];

  const FAILURE_REASONS = Object.freeze({
    CAMERA: {
      tag: 'OPTICAL DETECTION',
      title: 'SPOTTED BY CAMERA',
      message: 'You entered an active security camera line of sight. Move during OFF phases.',
    },
    SPOTLIGHT: {
      tag: 'SURVEILLANCE LOCK',
      title: 'CAUGHT IN SPOTLIGHT',
      message: 'A surveillance spotlight locked onto you. Use green HIDE zones for cover.',
    },
    LASER: {
      tag: 'BARRIER BREACH',
      title: 'LASER IMPACT',
      message: 'You intersected an active laser barrier. Predict the next rotation before crossing.',
    },
    ROBOT: {
      tag: 'PATROL INTERCEPT',
      title: 'ROBOT COLLISION',
      message: 'A patrolling security robot intercepted your operative.',
    },
    ELECTRIC: {
      tag: 'GRID DISCHARGE',
      title: 'HIGH-VOLTAGE SHOCK',
      message: 'You stepped onto an energized electrical floor. Use pressure plates or wait for OFF.',
    },
    CRUSH: {
      tag: 'BULKHEAD SEAL',
      title: 'BULKHEAD IMPACT',
      message: 'A shifting security bulkhead closed onto your position.',
    },
    LOCKDOWN: {
      tag: 'TIME EXPIRED',
      title: 'LOCKDOWN SEALED',
      message: 'The facility lockdown countdown reached zero before you reached the vault exit.',
    },
  });

  function circleIntersectsRect(circle, rect) {
    const closestX = Math.max(rect.x, Math.min(circle.x, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(circle.y, rect.y + rect.h));
    const dx = circle.x - closestX;
    const dy = circle.y - closestY;
    return dx * dx + dy * dy < circle.radius * circle.radius;
  }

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
      this.musicVolume = 0.45;
      this.uiVolume = 0.6;
      this.ctx = null;
      this.musicTimer = null;
      this.musicStep = 0;
      this.loadPreferences();
    }

    loadPreferences() {
      try {
        const raw = localStorage.getItem('security_shift_audio');
        if (!raw) return;
        const prefs = JSON.parse(raw);
        if (typeof prefs.enabled === 'boolean') this.enabled = prefs.enabled;
        if (typeof prefs.sfxVolume === 'number') this.sfxVolume = prefs.sfxVolume;
        if (typeof prefs.musicVolume === 'number') this.musicVolume = prefs.musicVolume;
        if (typeof prefs.uiVolume === 'number') this.uiVolume = prefs.uiVolume;
      } catch {
        // Ignore storage restrictions
      }
    }

    savePreferences() {
      try {
        localStorage.setItem(
          'security_shift_audio',
          JSON.stringify({
            enabled: this.enabled,
            sfxVolume: this.sfxVolume,
            musicVolume: this.musicVolume,
            uiVolume: this.uiVolume,
          }),
        );
      } catch {
        // Ignore storage restrictions
      }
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

    playTone(freq, duration, type, volume, endFreq = null) {
      const ctx = this.ensureContext();
      if (!ctx || volume <= 0) return;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const now = ctx.currentTime;

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(volume * 0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    startMusic() {
      if (this.musicTimer || !this.enabled) return;
      const bassPattern = [110, 110, 130.81, 98, 110, 110, 146.83, 130.81];
      const arpPattern = [220, 261.63, 329.63, 392, 329.63, 261.63, 293.66, 246.94];

      this.musicTimer = setInterval(() => {
        if (!this.enabled || this.musicVolume <= 0 || document.hidden) return;
        const ctx = this.ensureContext();
        if (!ctx || ctx.state !== 'running') return;

        const idx = this.musicStep % bassPattern.length;
        this.playTone(bassPattern[idx], 0.28, 'triangle', this.musicVolume * 0.35);
        if (this.musicStep % 2 === 0) {
          this.playTone(arpPattern[idx], 0.16, 'sine', this.musicVolume * 0.2);
        }
        this.musicStep++;
      }, 320);
    }

    stopMusic() {
      if (this.musicTimer) {
        clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
    }

    playHover() {
      this.playTone(640, 0.045, 'sine', this.uiVolume * 0.5);
    }

    playClick() {
      this.startMusic();
      this.playTone(880, 0.07, 'triangle', this.uiVolume);
    }

    playMove() {
      this.playTone(210, 0.045, 'triangle', this.sfxVolume * 0.45, 110);
    }

    playDoor() {
      this.playTone(360, 0.08, 'triangle', this.sfxVolume * 0.7, 540);
      setTimeout(() => this.playTone(660, 0.09, 'sine', this.sfxVolume * 0.55), 55);
    }

    playBump() {
      this.playTone(135, 0.11, 'sawtooth', this.sfxVolume * 0.7, 85);
    }

    playCameraShift() {
      this.playTone(520, 0.055, 'sine', this.sfxVolume * 0.32, 420);
    }

    playLaser() {
      this.playTone(760, 0.075, 'sawtooth', this.sfxVolume * 0.3, 480);
    }

    playElectric() {
      this.playTone(180, 0.09, 'square', this.sfxVolume * 0.35, 290);
    }

    playWarningBeep() {
      this.playTone(920, 0.065, 'square', this.sfxVolume * 0.45);
    }

    playAlert() {
      this.playTone(240, 0.14, 'sawtooth', this.sfxVolume);
      setTimeout(() => this.playTone(170, 0.22, 'sawtooth', this.sfxVolume), 120);
    }

    playFailure() {
      this.playTone(320, 0.16, 'sawtooth', this.sfxVolume * 0.9, 120);
      setTimeout(() => this.playTone(180, 0.28, 'sawtooth', this.sfxVolume * 0.9, 75), 140);
    }

    playComplete() {
      this.playTone(523.25, 0.12, 'triangle', this.sfxVolume);
      setTimeout(() => this.playTone(659.25, 0.14, 'triangle', this.sfxVolume), 90);
      setTimeout(() => this.playTone(783.99, 0.2, 'triangle', this.sfxVolume), 180);
    }

    playVictory() {
      this.playTone(523.25, 0.12, 'triangle', this.sfxVolume);
      setTimeout(() => this.playTone(659.25, 0.12, 'triangle', this.sfxVolume), 100);
      setTimeout(() => this.playTone(783.99, 0.14, 'triangle', this.sfxVolume), 200);
      setTimeout(() => this.playTone(1046.5, 0.32, 'triangle', this.sfxVolume), 320);
    }
  }

  /**
   * Tracks keyboard state and buffers directional/interaction inputs.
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

      if (event.code === 'KeyE') {
        event.preventDefault();
        this.onActionCallback?.('INTERACT');
      } else if (event.code === 'KeyP' || event.code === 'Escape') {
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
   * Predictable 4-phase security cycle clock, cameras, moving/rotating lasers,
   * pressure plates, and electrical floor hazards.
   */
  class SecurityCycleSystem {
    constructor() {
      this.cycleTime = 0;
      this.electricTime = 0;
      this.phaseSec = CONFIG.CYCLE_PHASE_SEC;
      this.cameras = [];
      this.movingLasers = [];
      this.rotatingLasers = [];
      this.pressurePlates = [];
      this.electricFloors = [];
      this.spotlights = [];
      this.robots = [];
      this.movingObstacles = [];
      this.circuits = new Map();
    }

    loadHazards(level) {
      this.cycleTime = 0;
      this.electricTime = 0;
      this.phaseSec = level.cyclePhaseSec ?? CONFIG.CYCLE_PHASE_SEC;
      this.cameras = (level.cameras ?? []).map((def) => ({
        col: def.col,
        row: def.row,
        range: def.range,
        schedule: [...def.schedule],
        aiState: 'IDLE',
      }));
      this.movingLasers = (level.movingLasers ?? []).map((def) => ({
        schedule: def.schedule.map((cells) => cells.map((c) => ({ ...c }))),
      }));
      this.rotatingLasers = (level.rotatingLasers ?? []).map((def) => ({
        col: def.col,
        row: def.row,
        range: def.range,
        schedule: [...def.schedule],
      }));
      this.spotlights = (level.spotlights ?? []).map((def) => ({
        col: def.col,
        row: def.row,
        range: def.range,
        schedule: [...def.schedule],
        aiState: 'IDLE',
      }));
      this.robots = (level.robots ?? []).map((def) => ({
        path: def.path.map((p) => ({ ...p })),
        stepSec: def.stepSec ?? CONFIG.ROBOT_STEP_SEC,
        visionRange: def.visionRange ?? 2,
        timer: 0,
        index: 0,
        aiState: 'PATROL',
      }));
      this.movingObstacles = (level.movingObstacles ?? []).map((def) => ({
        schedule: def.schedule.map((cells) => cells.map((c) => ({ ...c }))),
      }));
      this.pressurePlates = (level.pressurePlates ?? []).map((p) => ({ ...p, active: false }));
      this.electricFloors = (level.electricFloors ?? []).map((f) => ({ ...f }));
      this.circuits.clear();
      for (const plate of this.pressurePlates) {
        this.circuits.set(plate.circuit, true); // true = energized, false = deactivated
      }
    }

    update(dt) {
      const totalDuration = this.phaseSec * CONFIG.CYCLE_PHASE_COUNT;
      this.cycleTime = (this.cycleTime + dt) % totalDuration;
      this.electricTime = (this.electricTime + dt) % CONFIG.ELECTRIC_CYCLE_SEC;

      for (const robot of this.robots) {
        if (robot.path.length < 2) continue;
        robot.timer += dt;
        if (robot.timer >= robot.stepSec) {
          robot.timer -= robot.stepSec;
          robot.index = (robot.index + 1) % robot.path.length;
        }
      }
    }

    handlePlayerStep(col, row, sound) {
      for (const plate of this.pressurePlates) {
        if (plate.col === col && plate.row === row) {
          plate.active = !plate.active;
          const energized = !plate.active;
          this.circuits.set(plate.circuit, energized);
          sound?.playDoor();
        }
      }
    }

    getTimedElectricState() {
      // OFF for first half (0..1.5s), ON for second half (1.5..3.0s)
      const offDuration = CONFIG.ELECTRIC_CYCLE_SEC - CONFIG.ELECTRIC_ON_SEC;
      const isLive = this.electricTime >= offDuration;
      const isWarning =
        !isLive && this.electricTime >= offDuration - CONFIG.ELECTRIC_WARN_SEC;
      return { isLive, isWarning };
    }

    getCycleInfo() {
      const totalDuration = this.phaseSec * CONFIG.CYCLE_PHASE_COUNT;
      const phaseIndex = Math.floor(this.cycleTime / this.phaseSec);
      const nextPhaseIndex = (phaseIndex + 1) % CONFIG.CYCLE_PHASE_COUNT;
      const timeInPhase = this.cycleTime % this.phaseSec;
      const timeRemaining = this.phaseSec - timeInPhase;

      return {
        phaseIndex,
        nextPhaseIndex,
        phaseProgress: timeInPhase / this.phaseSec,
        cycleProgress: this.cycleTime / totalDuration,
        isWarning: timeRemaining <= CONFIG.CYCLE_WARNING_SEC,
      };
    }

    isBlockedByObstacle(col, row) {
      const { phaseIndex } = this.getCycleInfo();
      for (const obs of this.movingObstacles) {
        const cells = obs.schedule[phaseIndex] ?? [];
        if (cells.some((c) => c.col === col && c.row === row)) return true;
      }
      return false;
    }

    getSpotlightTiles(spot, direction, map) {
      if (!direction || direction === 'OFF') return [];
      const vec = DIRECTION_VECTORS[direction];
      const perp = { dx: vec.dy, dy: vec.dx };
      const tiles = [];

      for (let step = 1; step <= spot.range; step++) {
        const centerCol = spot.col + vec.dx * step;
        const centerRow = spot.row + vec.dy * step;
        if (!map.isInside(centerCol, centerRow) || map.getTile(centerCol, centerRow) === CONFIG.TILES.WALL) {
          break;
        }
        tiles.push({ col: centerCol, row: centerRow });
        if (step >= 2) {
          for (const side of [-1, 1]) {
            const sc = centerCol + perp.dx * side;
            const sr = centerRow + perp.dy * side;
            if (map.isInside(sc, sr) && map.getTile(sc, sr) !== CONFIG.TILES.WALL) {
              tiles.push({ col: sc, row: sr });
            }
          }
        }
      }
      return tiles;
    }

    getBeamTiles(cam, direction, map) {
      if (!direction || direction === 'OFF') return [];
      const vec = DIRECTION_VECTORS[direction];
      const tiles = [];

      for (let step = 1; step <= cam.range; step++) {
        const c = cam.col + vec.dx * step;
        const r = cam.row + vec.dy * step;
        if (!map.isWalkable(c, r)) break;
        tiles.push({ col: c, row: r });
      }
      return tiles;
    }

    isInSafeZone(player, map) {
      return map.getTile(player.col, player.row) === CONFIG.TILES.HIDING_ZONE;
    }

    getRobotFacing(robot) {
      if (robot.path.length < 2) return 'RIGHT';
      const cur = robot.path[robot.index];
      const next = robot.path[(robot.index + 1) % robot.path.length];
      const dx = next.col - cur.col;
      const dy = next.row - cur.row;
      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx >= 0 ? 'RIGHT' : 'LEFT';
      }
      return dy >= 0 ? 'DOWN' : 'UP';
    }

    getRobotVisionTiles(robot, map) {
      if (robot.path.length === 0) return [];
      const cur = robot.path[robot.index];
      const facing = this.getRobotFacing(robot);
      const vec = DIRECTION_VECTORS[facing];
      const tiles = [];

      for (let step = 1; step <= robot.visionRange; step++) {
        const c = cur.col + vec.dx * step;
        const r = cur.row + vec.dy * step;
        if (!map.isWalkable(c, r)) break;
        tiles.push({ col: c, row: r });
      }
      return tiles;
    }

    getRobotRenderCenter(robot) {
      const size = CONFIG.TILE_SIZE;
      const cur = robot.path[robot.index];
      const next = robot.path[(robot.index + 1) % robot.path.length];
      const t = Math.min(1, robot.timer / robot.stepSec);
      const smooth = t * t * (3 - 2 * t);
      return {
        x: (cur.col + (next.col - cur.col) * smooth * 0.25 + 0.5) * size,
        y: (cur.row + (next.row - cur.row) * smooth * 0.25 + 0.5) * size,
      };
    }

    checkHazards(player, map) {
      const size = CONFIG.TILE_SIZE;
      const hitbox = player.getHitbox();
      const { phaseIndex } = this.getCycleInfo();
      const inSafeZone = this.isInSafeZone(player, map);

      // Reset AI unit states before evaluation
      for (const cam of this.cameras) {
        cam.aiState = cam.schedule[phaseIndex] === 'OFF' ? 'IDLE' : 'SCANNING';
      }
      for (const spot of this.spotlights) {
        spot.aiState = spot.schedule[phaseIndex] === 'OFF' ? 'IDLE' : 'SCANNING';
      }
      for (const robot of this.robots) {
        robot.aiState = 'PATROL';
      }

      // 1. Moving obstacle crush check
      if (this.isBlockedByObstacle(player.col, player.row)) {
        return { fatal: true, reason: FAILURE_REASONS.CRUSH };
      }

      // 2. Patrolling security robots (accurate chassis hitbox)
      for (const robot of this.robots) {
        if (robot.path.length === 0) continue;
        const center = this.getRobotRenderCenter(robot);
        const rect = { x: center.x - 12, y: center.y - 12, w: 24, h: 24 };
        if (circleIntersectsRect(hitbox, rect)) {
          return { fatal: true, reason: FAILURE_REASONS.ROBOT };
        }
      }

      // 3. Moving & rotating lasers (instant breach)
      for (const laser of this.movingLasers) {
        const cells = laser.schedule[phaseIndex] ?? [];
        for (const c of cells) {
          const rect = { x: c.col * size + 6, y: c.row * size + 6, w: size - 12, h: size - 12 };
          if (circleIntersectsRect(hitbox, rect)) {
            return { fatal: true, reason: FAILURE_REASONS.LASER };
          }
        }
      }
      for (const rot of this.rotatingLasers) {
        const dir = rot.schedule[phaseIndex];
        const tiles = this.getBeamTiles(rot, dir, map);
        for (const t of tiles) {
          const rect = { x: t.col * size + 6, y: t.row * size + 6, w: size - 12, h: size - 12 };
          if (circleIntersectsRect(hitbox, rect)) {
            return { fatal: true, reason: FAILURE_REASONS.LASER };
          }
        }
      }

      // 4. Electrical floor hazards
      const timed = this.getTimedElectricState();
      for (const floor of this.electricFloors) {
        const isLive = floor.circuit === 'TIMED'
          ? timed.isLive
          : Boolean(this.circuits.get(floor.circuit));
        if (!isLive) continue;
        const rect = { x: floor.col * size + 6, y: floor.row * size + 6, w: size - 12, h: size - 12 };
        if (circleIntersectsRect(hitbox, rect)) {
          return { fatal: true, reason: FAILURE_REASONS.ELECTRIC };
        }
      }

      // 5. Cameras, Spotlights & Robot Vision Cones (shielded inside hiding zones)
      if (!inSafeZone) {
        for (const cam of this.cameras) {
          const dir = cam.schedule[phaseIndex];
          const tiles = this.getBeamTiles(cam, dir, map);
          for (const t of tiles) {
            const rect = { x: t.col * size + 4, y: t.row * size + 4, w: size - 8, h: size - 8 };
            if (circleIntersectsRect(hitbox, rect)) {
              cam.aiState = 'WARNING';
              return { fatal: false, reason: FAILURE_REASONS.CAMERA };
            }
          }
        }

        for (const spot of this.spotlights) {
          const dir = spot.schedule[phaseIndex];
          const tiles = this.getSpotlightTiles(spot, dir, map);
          for (const t of tiles) {
            const rect = { x: t.col * size + 4, y: t.row * size + 4, w: size - 8, h: size - 8 };
            if (circleIntersectsRect(hitbox, rect)) {
              spot.aiState = 'WARNING';
              return { fatal: false, reason: FAILURE_REASONS.SPOTLIGHT };
            }
          }
        }

        for (const robot of this.robots) {
          const tiles = this.getRobotVisionTiles(robot, map);
          for (const t of tiles) {
            const rect = { x: t.col * size + 5, y: t.row * size + 5, w: size - 10, h: size - 10 };
            if (circleIntersectsRect(hitbox, rect)) {
              robot.aiState = 'WARNING';
              return { fatal: false, reason: FAILURE_REASONS.ROBOT };
            }
          }
        }
      }

      return null;
    }

    renderMovingObstacles(ctx, info) {
      const size = CONFIG.TILE_SIZE;
      for (const obs of this.movingObstacles) {
        const activeCells = obs.schedule[info.phaseIndex] ?? [];
        const nextCells = obs.schedule[info.nextPhaseIndex] ?? [];

        ctx.save();
        ctx.strokeStyle = info.isWarning ? 'rgba(251, 191, 36, 0.55)' : 'rgba(251, 191, 36, 0.2)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        for (const c of nextCells) {
          ctx.strokeRect(c.col * size + 5, c.row * size + 5, size - 10, size - 10);
        }
        ctx.restore();

        for (const c of activeCells) {
          const x = c.col * size;
          const y = c.row * size;
          ctx.fillStyle = '#334155';
          ctx.fillRect(x + 3, y + 3, size - 6, size - 6);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
        }
      }
    }

    renderSpotlights(ctx, map, info) {
      const size = CONFIG.TILE_SIZE;
      for (const spot of this.spotlights) {
        const dir = spot.schedule[info.phaseIndex];
        const nextDir = spot.schedule[info.nextPhaseIndex];

        if (nextDir && nextDir !== dir) {
          const nextTiles = this.getSpotlightTiles(spot, nextDir, map);
          ctx.save();
          ctx.strokeStyle = info.isWarning ? 'rgba(251, 191, 36, 0.55)' : 'rgba(251, 191, 36, 0.2)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          for (const t of nextTiles) {
            ctx.strokeRect(t.col * size + 4, t.row * size + 4, size - 8, size - 8);
          }
          ctx.restore();
        }

        const tiles = this.getSpotlightTiles(spot, dir, map);
        for (const t of tiles) {
          ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
          ctx.fillRect(t.col * size + 2, t.row * size + 2, size - 4, size - 4);
        }

        const cx = (spot.col + 0.5) * size;
        const cy = (spot.row + 0.5) * size;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(cx, cy, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    renderRobots(ctx, map) {
      const size = CONFIG.TILE_SIZE;
      for (const robot of this.robots) {
        if (robot.path.length === 0) continue;
        const next = robot.path[(robot.index + 1) % robot.path.length];

        // 1. Patrol route line
        if (robot.path.length > 1) {
          ctx.save();
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          robot.path.forEach((pt, idx) => {
            const px = (pt.col + 0.5) * size;
            const py = (pt.row + 0.5) * size;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
          ctx.restore();
        }

        // 2. Forward detection vision cone
        const visionTiles = this.getRobotVisionTiles(robot, map);
        const isWarn = robot.aiState === 'WARNING';
        for (const t of visionTiles) {
          ctx.fillStyle = isWarn ? 'rgba(255, 59, 92, 0.34)' : 'rgba(255, 59, 92, 0.14)';
          ctx.fillRect(t.col * size + 4, t.row * size + 4, size - 8, size - 8);
        }

        // 3. Next patrol tile preview
        ctx.save();
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(next.col * size + 10, next.row * size + 10, size - 20, size - 20);
        ctx.restore();

        const { x: rx, y: ry } = this.getRobotRenderCenter(robot);
        const facingVec = DIRECTION_VECTORS[this.getRobotFacing(robot)];

        ctx.fillStyle = '#1e293b';
        ctx.fillRect(rx - 13, ry - 13, 26, 26);
        ctx.strokeStyle = isWarn ? '#fbbf24' : '#ff3b5c';
        ctx.lineWidth = 2;
        ctx.strokeRect(rx - 13, ry - 13, 26, 26);

        // Directional AI sensor eye
        ctx.fillStyle = isWarn ? '#fbbf24' : '#ff3b5c';
        ctx.beginPath();
        ctx.arc(rx + facingVec.dx * 6, ry + facingVec.dy * 6, 4.5, 0, Math.PI * 2);
        ctx.fill();

        if (isWarn) {
          ctx.fillStyle = '#fbbf24';
          ctx.font = 'bold 12px Consolas, monospace';
          ctx.textAlign = 'center';
          ctx.fillText('!', rx, ry - 18);
        }
      }
    }

    renderElectricSystems(ctx) {
      const size = CONFIG.TILE_SIZE;
      const timed = this.getTimedElectricState();

      // Electrical floor hazards
      for (const floor of this.electricFloors) {
        const x = floor.col * size;
        const y = floor.row * size;
        const isTimed = floor.circuit === 'TIMED';
        const isLive = isTimed ? timed.isLive : Boolean(this.circuits.get(floor.circuit));
        const isWarn = isTimed && timed.isWarning;

        if (isLive) {
          ctx.fillStyle = 'rgba(255, 59, 92, 0.28)';
          ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
          ctx.strokeStyle = '#ff3b5c';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
        } else if (isWarn) {
          ctx.fillStyle = 'rgba(251, 191, 36, 0.26)';
          ctx.fillRect(x + 2, y + 2, size - 4, size - 4);
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 4, y + 4, size - 8, size - 8);
        } else {
          ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 6, y + 6, size - 12, size - 12);
        }

        ctx.fillStyle = isLive ? '#ff3b5c' : isWarn ? '#fbbf24' : '#34d399';
        ctx.font = 'bold 10px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isTimed ? '⚡' : floor.circuit, x + size / 2, y + size / 2);
      }

      // Pressure plates
      for (const plate of this.pressurePlates) {
        const x = plate.col * size;
        const y = plate.row * size;
        ctx.fillStyle = plate.active ? 'rgba(52, 211, 153, 0.25)' : 'rgba(56, 189, 248, 0.2)';
        ctx.fillRect(x + 8, y + 8, size - 16, size - 16);
        ctx.strokeStyle = plate.active ? '#34d399' : '#38bdf8';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 8, y + 8, size - 16, size - 16);

        ctx.fillStyle = '#e2ecf8';
        ctx.font = 'bold 11px Consolas, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(plate.label, x + size / 2, y + size / 2);
      }
    }

    renderRotatingLasers(ctx, map, info) {
      const size = CONFIG.TILE_SIZE;
      for (const rot of this.rotatingLasers) {
        const dir = rot.schedule[info.phaseIndex];
        const nextDir = rot.schedule[info.nextPhaseIndex];

        if (nextDir && nextDir !== dir) {
          const nextTiles = this.getBeamTiles(rot, nextDir, map);
          ctx.save();
          ctx.strokeStyle = info.isWarning ? 'rgba(251, 191, 36, 0.65)' : 'rgba(251, 191, 36, 0.25)';
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          for (const t of nextTiles) {
            ctx.strokeRect(t.col * size + 5, t.row * size + 5, size - 10, size - 10);
          }
          ctx.restore();
        }

        const activeTiles = this.getBeamTiles(rot, dir, map);
        if (activeTiles.length > 0) {
          const cx = (rot.col + 0.5) * size;
          const cy = (rot.row + 0.5) * size;
          const last = activeTiles[activeTiles.length - 1];
          ctx.save();
          ctx.strokeStyle = '#ff3b5c';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ff3b5c';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo((last.col + 0.5) * size, (last.row + 0.5) * size);
          ctx.stroke();
          ctx.restore();
        }

        const cx = (rot.col + 0.5) * size;
        const cy = (rot.row + 0.5) * size;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx, cy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }

    renderMovingLasers(ctx, info) {
      const size = CONFIG.TILE_SIZE;

      for (const laser of this.movingLasers) {
        const activeCells = laser.schedule[info.phaseIndex] ?? [];
        const nextCells = laser.schedule[info.nextPhaseIndex] ?? [];

        // Preview next laser barrier position
        if (nextCells.length > 0) {
          const alpha = info.isWarning ? 0.45 : 0.16;
          ctx.save();
          ctx.strokeStyle = `rgba(251, 191, 36, ${alpha})`;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          for (const c of nextCells) {
            ctx.strokeRect(c.col * size + 6, c.row * size + 6, size - 12, size - 12);
          }
          ctx.restore();
        }

        // Active moving laser barrier beam
        if (activeCells.length > 0) {
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 59, 92, 0.9)';
          ctx.lineWidth = 4;
          ctx.shadowColor = '#ff3b5c';
          ctx.shadowBlur = 10;

          const first = activeCells[0];
          const last = activeCells[activeCells.length - 1];
          ctx.beginPath();
          ctx.moveTo((first.col + 0.5) * size, (first.row + 0.5) * size);
          ctx.lineTo((last.col + 0.5) * size, (last.row + 0.5) * size);
          ctx.stroke();

          ctx.fillStyle = 'rgba(255, 59, 92, 0.22)';
          for (const c of activeCells) {
            ctx.fillRect(c.col * size + 3, c.row * size + 3, size - 6, size - 6);
          }
          ctx.restore();
        }
      }
    }

    render(ctx, map) {
      const size = CONFIG.TILE_SIZE;
      const info = this.getCycleInfo();
      this.renderElectricSystems(ctx);
      this.renderMovingObstacles(ctx, info);
      this.renderSpotlights(ctx, map, info);
      this.renderMovingLasers(ctx, info);
      this.renderRotatingLasers(ctx, map, info);
      this.renderRobots(ctx, map);

      for (const cam of this.cameras) {
        const currentDir = cam.schedule[info.phaseIndex];
        const nextDir = cam.schedule[info.nextPhaseIndex];

        // 1. Render predicted next-phase indicator (dashed amber zone / arrow)
        if (nextDir !== 'OFF' && nextDir !== currentDir) {
          const nextTiles = this.getBeamTiles(cam, nextDir, map);
          const alpha = info.isWarning ? 0.32 : 0.12;
          ctx.save();
          ctx.strokeStyle = `rgba(251, 191, 36, ${alpha + 0.2})`;
          ctx.fillStyle = `rgba(251, 191, 36, ${alpha * 0.45})`;
          ctx.lineWidth = 1.5;
          ctx.setLineDash([4, 4]);
          for (const t of nextTiles) {
            ctx.fillRect(t.col * size + 4, t.row * size + 4, size - 8, size - 8);
            ctx.strokeRect(t.col * size + 4, t.row * size + 4, size - 8, size - 8);
          }
          ctx.restore();
        }

        // 2. Render active detection beam
        if (currentDir !== 'OFF') {
          const activeTiles = this.getBeamTiles(cam, currentDir, map);
          for (let i = 0; i < activeTiles.length; i++) {
            const t = activeTiles[i];
            const fade = 1 - i * 0.15;
            ctx.fillStyle = `rgba(255, 59, 92, ${0.26 * fade})`;
            ctx.fillRect(t.col * size + 2, t.row * size + 2, size - 4, size - 4);

            ctx.strokeStyle = `rgba(255, 59, 92, ${0.65 * fade})`;
            ctx.lineWidth = 1;
            ctx.strokeRect(t.col * size + 2.5, t.row * size + 2.5, size - 5, size - 5);
          }
        }

        // 3. Render camera mount, lens, and phase countdown ring
        const cx = (cam.col + 0.5) * size;
        const cy = (cam.row + 0.5) * size;
        const isActive = currentDir !== 'OFF';

        // Phase countdown arc
        ctx.strokeStyle = info.isWarning ? CONFIG.COLORS.CAMERA_NEXT : 'rgba(148, 163, 184, 0.35)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(
          cx,
          cy,
          16,
          -Math.PI / 2,
          -Math.PI / 2 + (1 - info.phaseProgress) * Math.PI * 2,
        );
        ctx.stroke();

        // Camera body
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(cx, cy, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isActive ? CONFIG.COLORS.CAMERA_ACTIVE : CONFIG.COLORS.CAMERA_INACTIVE;
        ctx.lineWidth = 2;
        ctx.stroke();

        // Current scan direction lens
        if (isActive) {
          const vec = DIRECTION_VECTORS[currentDir];
          ctx.fillStyle = CONFIG.COLORS.CAMERA_ACTIVE;
          ctx.beginPath();
          ctx.arc(cx + vec.dx * 5, cy + vec.dy * 5, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        // Next-direction preview chevron
        if (nextDir !== 'OFF') {
          const nVec = DIRECTION_VECTORS[nextDir];
          ctx.fillStyle = CONFIG.COLORS.CAMERA_NEXT;
          ctx.beginPath();
          ctx.arc(cx + nVec.dx * 19, cy + nVec.dy * 19, 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  /**
   * Represents the facility grid, tile collision rules, door states, and rendering.
   */
  class FacilityMap {
    constructor(layout) {
      this.doors = new Map();
      this.obstacleChecker = null;
      this.loadLayout(layout);
    }

    setObstacleChecker(fn) {
      this.obstacleChecker = fn;
    }

    loadLayout(layout) {
      this.grid = layout.map((row) => [...row]);
      this.rows = this.grid.length;
      this.cols = this.grid[0].length;
      this.doors.clear();

      for (let r = 0; r < this.rows; r++) {
        for (let c = 0; c < this.cols; c++) {
          if (this.grid[r][c] === CONFIG.TILES.DOOR_CLOSED) {
            this.doors.set(`${c},${r}`, { open: false, progress: 0 });
          }
        }
      }
    }

    isInside(col, row) {
      return col >= 0 && col < this.cols && row >= 0 && row < this.rows;
    }

    getTile(col, row) {
      if (!this.isInside(col, row)) return CONFIG.TILES.WALL;
      return this.grid[row][col];
    }

    isDoorTile(col, row) {
      const tile = this.getTile(col, row);
      return tile === CONFIG.TILES.DOOR_CLOSED || tile === CONFIG.TILES.DOOR_OPEN;
    }

    isWalkable(col, row) {
      if (this.obstacleChecker?.(col, row)) return false;
      const tile = this.getTile(col, row);
      return (
        tile !== CONFIG.TILES.WALL &&
        tile !== CONFIG.TILES.PILLAR &&
        tile !== CONFIG.TILES.DOOR_CLOSED
      );
    }

    toggleDoor(col, row) {
      const key = `${col},${row}`;
      const door = this.doors.get(key);
      if (!door) return false;

      door.open = !door.open;
      this.grid[row][col] = door.open
        ? CONFIG.TILES.DOOR_OPEN
        : CONFIG.TILES.DOOR_CLOSED;
      return true;
    }

    update(dt) {
      for (const door of this.doors.values()) {
        const target = door.open ? 1 : 0;
        if (door.progress < target) {
          door.progress = Math.min(1, door.progress + dt * CONFIG.DOOR_ANIM_SPEED);
        } else if (door.progress > target) {
          door.progress = Math.max(0, door.progress - dt * CONFIG.DOOR_ANIM_SPEED);
        }
      }
    }

    render(ctx, elapsedSec, player) {
      const size = CONFIG.TILE_SIZE;

      for (let row = 0; row < this.rows; row++) {
        for (let col = 0; col < this.cols; col++) {
          const tile = this.grid[row][col];
          const x = col * size;
          const y = row * size;

          this.drawFloorTile(ctx, x, y, size, (row + col) % 2 === 0);

          if (tile === CONFIG.TILES.HAZARD) {
            this.drawHazardTile(ctx, x, y, size);
          } else if (tile === CONFIG.TILES.HIDING_ZONE) {
            this.drawHidingTile(ctx, x, y, size);
          } else if (tile === CONFIG.TILES.WALL) {
            this.drawWallTile(ctx, x, y, size);
          } else if (tile === CONFIG.TILES.PILLAR) {
            this.drawPillarTile(ctx, x, y, size, elapsedSec, row + col);
          } else if (tile === CONFIG.TILES.TERMINAL) {
            this.drawTerminalTile(ctx, x, y, size, elapsedSec);
          } else if (this.isDoorTile(col, row)) {
            const door = this.doors.get(`${col},${row}`);
            this.drawDoorTile(ctx, x, y, size, door?.progress ?? 0);
          }
        }
      }

      if (player) {
        const target = player.getFacingTile();
        if (this.isDoorTile(target.col, target.row)) {
          this.drawDoorPrompt(ctx, target.col * size, target.row * size, size);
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

    drawHidingTile(ctx, x, y, size) {
      ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
      ctx.fillRect(x + 3, y + 3, size - 6, size - 6);
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 5, y + 5, size - 10, size - 10);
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

    drawDoorTile(ctx, x, y, size, openProgress) {
      ctx.fillStyle = CONFIG.COLORS.DOOR_FRAME;
      ctx.fillRect(x + 2, y + 2, size - 4, 5);
      ctx.fillRect(x + 2, y + size - 7, size - 4, 5);

      const half = (size - 8) / 2;
      const slide = openProgress * (half - 3);

      ctx.fillStyle = 'rgba(251, 191, 36, 0.14)';
      ctx.fillRect(x + 4, y + 8, size - 8, size - 16);

      ctx.fillStyle = '#1e293b';
      ctx.fillRect(x + 4, y + 8, half - slide, size - 16);
      ctx.fillRect(x + size / 2 + slide, y + 8, half - slide, size - 16);

      if (openProgress < 0.95) {
        ctx.fillStyle = CONFIG.COLORS.DOOR_PANEL;
        ctx.fillRect(x + size / 2 - 1, y + 8, 2, size - 16);
      }
    }

    drawDoorPrompt(ctx, x, y, size) {
      ctx.fillStyle = 'rgba(5, 9, 16, 0.85)';
      ctx.fillRect(x + 11, y - 16, 26, 15);
      ctx.strokeStyle = CONFIG.COLORS.DOOR_PANEL;
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 11.5, y - 15.5, 25, 14);

      ctx.fillStyle = CONFIG.COLORS.DOOR_PANEL;
      ctx.font = 'bold 10px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('[E]', x + size / 2, y - 8.5);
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
   * Grid-locked player operative with idle/walking animations, footstep trail,
   * and wall/door collision feedback.
   */
  class Player {
    constructor(startCol, startRow) {
      this.trail = [];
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
      this.walkCycle = 0;
      this.idleTime = 0;
      this.bumpTimer = 0;
      this.bumpVec = { dx: 0, dy: 0 };
      this.trail.length = 0;
    }

    getFacingTile() {
      const vec = DIRECTION_VECTORS[this.facing];
      return {
        col: this.col + vec.dx,
        row: this.row + vec.dy,
      };
    }

    tryMove(direction, map, sound) {
      if (this.isMoving || !direction) return false;

      this.facing = direction;
      const vec = DIRECTION_VECTORS[direction];
      const nextCol = this.col + vec.dx;
      const nextRow = this.row + vec.dy;

      if (map.getTile(nextCol, nextRow) === CONFIG.TILES.DOOR_CLOSED) {
        map.toggleDoor(nextCol, nextRow);
        sound?.playDoor();
        this.bumpTimer = CONFIG.BUMP_DURATION_SEC * 0.6;
        this.bumpVec = vec;
        return false;
      }

      if (!map.isWalkable(nextCol, nextRow)) {
        this.bumpTimer = CONFIG.BUMP_DURATION_SEC;
        this.bumpVec = vec;
        sound?.playBump();
        return false;
      }

      this.trail.push({
        x: (this.col + 0.5) * CONFIG.TILE_SIZE,
        y: (this.row + 0.5) * CONFIG.TILE_SIZE,
        life: 0.28,
      });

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
      this.idleTime += dt;

      if (this.bumpTimer > 0) {
        this.bumpTimer = Math.max(0, this.bumpTimer - dt);
      }

      for (let i = this.trail.length - 1; i >= 0; i--) {
        this.trail[i].life -= dt;
        if (this.trail[i].life <= 0) this.trail.splice(i, 1);
      }

      if (this.isMoving) {
        this.walkCycle += dt * 18;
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

    getHitbox() {
      const pos = this.getRenderPosition();
      return { x: pos.x, y: pos.y, radius: 13 };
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

      const bobY = this.isMoving
        ? -Math.abs(Math.sin(this.moveProgress * Math.PI)) * 3.5
        : Math.sin(this.idleTime * 3.2) * 1.4;

      return {
        x: (interpCol + 0.5) * CONFIG.TILE_SIZE + bumpOffsetX,
        y: (interpRow + 0.5) * CONFIG.TILE_SIZE + bumpOffsetY + bobY,
      };
    }

    render(ctx) {
      for (const step of this.trail) {
        const alpha = (step.life / 0.28) * 0.28;
        ctx.fillStyle = `rgba(56, 189, 248, ${alpha})`;
        ctx.beginPath();
        ctx.arc(step.x, step.y, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      const { x, y } = this.getRenderPosition();
      const radius = CONFIG.TILE_SIZE * 0.31;
      const isBumping = this.bumpTimer > 0;
      const breathScale = this.isMoving ? 1 : 1 + Math.sin(this.idleTime * 3.2) * 0.03;

      ctx.fillStyle = CONFIG.COLORS.PLAYER_SHADOW;
      ctx.beginPath();
      ctx.ellipse(x, y + radius * 0.78, radius * 0.88, radius * 0.38, 0, 0, Math.PI * 2);
      ctx.fill();

      if (this.isMoving) {
        const stride = Math.sin(this.walkCycle) * 4;
        ctx.fillStyle = CONFIG.COLORS.PLAYER_SUIT;
        ctx.beginPath();
        ctx.arc(x - 5, y + radius * 0.65 + stride, 4, 0, Math.PI * 2);
        ctx.arc(x + 5, y + radius * 0.65 - stride, 4, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isBumping ? CONFIG.COLORS.BUMP_FLASH : CONFIG.COLORS.PLAYER_BODY;
      ctx.beginPath();
      ctx.arc(x, y, radius * breathScale, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 2;
      ctx.stroke();

      const vec = DIRECTION_VECTORS[this.facing];
      const visorGlow = this.isMoving ? 1 : 0.8 + 0.2 * Math.sin(this.idleTime * 4);
      ctx.fillStyle = `rgba(224, 242, 254, ${visorGlow})`;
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

      this.levelEl = document.getElementById('hud-level');
      this.statusEl = document.getElementById('hud-status');
      this.objectiveEl = document.getElementById('hud-objective');
      this.coordsEl = document.getElementById('hud-coords');
      this.hazardsEl = document.getElementById('hud-hazards');
      this.exitEl = document.getElementById('hud-exit');
      this.stateEl = document.getElementById('hud-state');
      this.lockdownCellEl = document.getElementById('hud-lockdown-cell');
      this.lockdownEl = document.getElementById('hud-lockdown');
      this.cyclePhaseEl = document.getElementById('hud-cycle-phase');
      this.playheadEl = document.getElementById('hud-playhead');
      this.cycleSegments = [...document.querySelectorAll('#hud-timeline .cycle-segment')];

      this.mainMenuEl = document.getElementById('main-menu');
      this.menuSelectedLevelEl = document.getElementById('menu-selected-level');
      this.menuSoundBadgeEl = document.getElementById('menu-sound-badge');
      this.panels = [...this.mainMenuEl.querySelectorAll('[data-panel]')];
      this.levelGridEl = document.getElementById('level-grid');

      this.toggleAudioBtn = document.getElementById('toggle-audio');
      this.toggleFullscreenBtn = document.getElementById('toggle-fullscreen');
      this.hudMuteBtn = document.getElementById('hud-mute');
      this.sfxSlider = document.getElementById('slider-sfx');
      this.musicSlider = document.getElementById('slider-music');
      this.uiSlider = document.getElementById('slider-ui');
      this.sfxVolLabel = document.getElementById('sfx-vol-label');
      this.musicVolLabel = document.getElementById('music-vol-label');
      this.uiVolLabel = document.getElementById('ui-vol-label');
      this.testSoundBtn = document.getElementById('btn-test-sound');

      this.overlayEl = document.getElementById('game-overlay');
      this.overlayCardEl = this.overlayEl.querySelector('.overlay-card');
      this.overlayTagEl = document.getElementById('overlay-tag');
      this.overlayTitleEl = document.getElementById('overlay-title');
      this.overlayMessageEl = document.getElementById('overlay-message');
      this.overlayActionEl = document.getElementById('overlay-action');
      this.overlayReplayEl = document.getElementById('overlay-replay');
      this.overlayMenuEl = document.getElementById('overlay-menu');
      this.onSelectLevel = null;
    }

    init({ onPlay, onSelectLevel, onOverlayAction, onReplay, onReturnToMenu }) {
      this.onSelectLevel = onSelectLevel;
      this.buildLevelCards(0, 0);
      this.bindMenuNavigation(onPlay);
      this.bindSoundSettings();

      this.overlayActionEl.addEventListener('click', () => {
        this.sound.playClick();
        onOverlayAction();
      });
      this.overlayReplayEl.addEventListener('click', () => {
        this.sound.playClick();
        onReplay();
      });
      this.overlayMenuEl.addEventListener('click', () => {
        this.sound.playClick();
        onReturnToMenu();
      });

      this.mainMenuEl.querySelectorAll('button').forEach((btn) => {
        btn.addEventListener('mouseenter', () => this.sound.playHover());
      });
    }

    buildLevelCards(unlockedLevel, selectedId = 0) {
      const cards = LEVELS.map((level) => {
        const isLocked = level.id > unlockedLevel;
        const isCleared = level.id < unlockedLevel;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'level-card';
        card.disabled = isLocked;
        card.dataset.levelId = String(level.id);
        card.dataset.selected = level.id === selectedId ? 'true' : 'false';
        card.dataset.locked = isLocked ? 'true' : 'false';

        const code = document.createElement('span');
        code.className = 'level-code';
        code.textContent = level.code;

        const name = document.createElement('span');
        name.className = 'level-name';
        name.textContent = level.name;

        const desc = document.createElement('span');
        desc.className = 'level-desc';
        desc.textContent = level.description;

        const status = document.createElement('span');
        status.className = 'level-status';
        status.textContent = isLocked ? 'LOCKED' : isCleared ? 'CLEARED' : 'UNLOCKED';

        card.append(code, name, desc, status);
        if (!isLocked) {
          card.addEventListener('click', () => {
            this.sound.playClick();
            this.onSelectLevel?.(level.id);
            this.setSelectedLevel(level);
            this.showMenuView('home');
          });
          card.addEventListener('mouseenter', () => this.sound.playHover());
        }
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

    syncAudioControls() {
      this.toggleAudioBtn.setAttribute('aria-pressed', String(this.sound.enabled));
      this.toggleAudioBtn.textContent = this.sound.enabled ? 'ENABLED' : 'MUTED';
      this.menuSoundBadgeEl.textContent = this.sound.enabled ? 'AUDIO ON' : 'MUTED';
      this.hudMuteBtn.setAttribute('aria-pressed', String(!this.sound.enabled));
      this.hudMuteBtn.textContent = this.sound.enabled ? 'AUDIO: ON' : 'MUTED';

      const sfxPct = Math.round(this.sound.sfxVolume * 100);
      const musicPct = Math.round(this.sound.musicVolume * 100);
      const uiPct = Math.round(this.sound.uiVolume * 100);
      this.sfxSlider.value = String(sfxPct);
      this.musicSlider.value = String(musicPct);
      this.uiSlider.value = String(uiPct);
      this.sfxVolLabel.textContent = `${sfxPct}%`;
      this.musicVolLabel.textContent = `${musicPct}%`;
      this.uiVolLabel.textContent = `${uiPct}%`;
    }

    bindSoundSettings() {
      this.syncAudioControls();

      const toggleMute = () => {
        this.sound.enabled = !this.sound.enabled;
        if (this.sound.enabled) {
          this.sound.startMusic();
          this.sound.playClick();
        } else {
          this.sound.stopMusic();
        }
        this.sound.savePreferences();
        this.syncAudioControls();
      };

      this.toggleAudioBtn.addEventListener('click', toggleMute);
      this.hudMuteBtn.addEventListener('click', toggleMute);

      this.sfxSlider.addEventListener('input', () => {
        this.sound.sfxVolume = Number(this.sfxSlider.value) / 100;
        this.sfxVolLabel.textContent = `${this.sfxSlider.value}%`;
        this.sound.savePreferences();
      });

      this.musicSlider.addEventListener('input', () => {
        this.sound.musicVolume = Number(this.musicSlider.value) / 100;
        this.musicVolLabel.textContent = `${this.musicSlider.value}%`;
        this.sound.savePreferences();
      });

      this.uiSlider.addEventListener('input', () => {
        this.sound.uiVolume = Number(this.uiSlider.value) / 100;
        this.uiVolLabel.textContent = `${this.uiSlider.value}%`;
        this.sound.savePreferences();
      });

      this.testSoundBtn.addEventListener('click', () => {
        this.sound.playComplete();
      });

      if (this.toggleFullscreenBtn) {
        const updateFsLabel = () => {
          const isFs = Boolean(document.fullscreenElement);
          this.toggleFullscreenBtn.setAttribute('aria-pressed', String(isFs));
          this.toggleFullscreenBtn.textContent = isFs ? 'ON' : 'OFF';
        };
        this.toggleFullscreenBtn.addEventListener('click', () => {
          this.sound.playClick();
          if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen?.().catch(() => {});
          } else {
            document.exitFullscreen?.().catch(() => {});
          }
        });
        document.addEventListener('fullscreenchange', updateFsLabel);
        updateFsLabel();
      }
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

    updateTimeline(cycleInfo) {
      this.cyclePhaseEl.textContent = `PHASE ${cycleInfo.phaseIndex + 1}/${CONFIG.CYCLE_PHASE_COUNT}`;
      this.playheadEl.style.left = `${(cycleInfo.cycleProgress * 100).toFixed(2)}%`;

      this.cycleSegments.forEach((seg, idx) => {
        const isCurrent = idx === cycleInfo.phaseIndex;
        seg.dataset.active = isCurrent ? 'true' : 'false';
        seg.dataset.warning = isCurrent && cycleInfo.isWarning ? 'true' : 'false';
      });
    }

    updateLockdown(remainingSec) {
      if (remainingSec === null) {
        this.lockdownCellEl.hidden = true;
        return;
      }
      this.lockdownCellEl.hidden = false;
      this.lockdownEl.textContent = `${Math.max(0, remainingSec).toFixed(1)}s`;
    }

    updateHazardStatus(label, tone) {
      if (!this.hazardsEl) return;
      this.hazardsEl.textContent = label;
      this.hazardsEl.dataset.tone = tone;
    }

    updateExitStatus(label, tone) {
      if (!this.exitEl) return;
      this.exitEl.textContent = label;
      this.exitEl.dataset.tone = tone;
    }

    updateTelemetry(player, state) {
      const colText = String(player.col).padStart(2, '0');
      const rowText = String(player.row).padStart(2, '0');
      this.coordsEl.textContent = `[${colText}, ${rowText}]`;
      this.stateEl.textContent = state;
    }

    syncState(state, level, failureReason = null) {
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
      } else if (state === CONFIG.STATES.DETECTED) {
        const reason = failureReason ?? FAILURE_REASONS.CAMERA;
        this.setStatus('GAME OVER', 'detected');
        this.objectiveEl.textContent = reason.title;
        this.showOverlay(
          `GAME OVER // ${reason.tag}`,
          reason.title,
          reason.message,
          'RETRY LEVEL',
          false,
          true,
        );
      } else if (state === CONFIG.STATES.COMPLETE) {
        const hasNext = level.id < LEVELS.length - 1;
        this.setStatus('VERIFIED', 'complete');
        this.objectiveEl.textContent = 'Terminal Accessed — Sector Clear';
        this.overlayReplayEl.hidden = !hasNext;
        this.showOverlay(
          'OBJECTIVE COMPLETE',
          'SHIFT CLEARED',
          `${level.name} verified. ${hasNext ? 'Next sector unlocked!' : 'Replay sector or return to Main Menu.'}`,
          hasNext ? 'NEXT LEVEL' : 'REPLAY SECTOR',
          false,
        );
      } else if (state === CONFIG.STATES.VICTORY) {
        this.setStatus('COMPLETE', 'complete');
        this.objectiveEl.textContent = 'Final Vault Escaped — Mission Complete!';
        this.showOverlay(
          'ALL 5 SECTORS CLEARED // PROTOCOL OVERRIDDEN',
          'MISSION COMPLETE',
          'Outstanding work, operative. You predicted every security cycle, bypassed all five sectors, and escaped the Final Override vault before lockdown!',
          'PLAY AGAIN',
          true,
        );
      }
    }

    setStatus(label, stateAttr) {
      this.statusEl.textContent = label;
      this.statusEl.dataset.state = stateAttr;
    }

    setWarning(isDanger, isSafeZone = false) {
      if (isDanger) {
        this.setStatus('WARNING!', 'warning');
      } else if (isSafeZone) {
        this.setStatus('HIDDEN', 'complete');
      } else if (
        this.statusEl.dataset.state === 'warning' ||
        this.statusEl.dataset.state === 'complete'
      ) {
        this.setStatus('ACTIVE', 'active');
      }
    }

    showOverlay(tag, title, message, buttonLabel, isVictory = false, isGameOver = false) {
      if (this.overlayReplayEl && title !== 'SHIFT CLEARED') {
        this.overlayReplayEl.hidden = true;
      }
      this.overlayCardEl.dataset.victory = isVictory ? 'true' : 'false';
      this.overlayCardEl.dataset.gameover = isGameOver ? 'true' : 'false';
      this.overlayTagEl.textContent = tag;
      this.overlayTitleEl.textContent = title;
      this.overlayMessageEl.textContent = message;
      this.overlayActionEl.textContent = buttonLabel;
      this.overlayEl.dataset.visible = 'true';
    }
  }

  /**
   * Lightweight capped particle system for electrical sparks, ambient motes, and bursts.
   */
  class ParticleSystem {
    constructor(maxParticles = 90) {
      this.maxParticles = maxParticles;
      this.particles = [];
    }

    spawn(x, y, vx, vy, life, size, color) {
      if (this.particles.length >= this.maxParticles) {
        this.particles.shift();
      }
      this.particles.push({ x, y, vx, vy, life, maxLife: life, size, color });
    }

    burst(x, y, count, color, speed = 85) {
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const mag = speed * (0.45 + Math.random() * 0.75);
        this.spawn(
          x,
          y,
          Math.cos(angle) * mag,
          Math.sin(angle) * mag,
          0.25 + Math.random() * 0.35,
          1.8 + Math.random() * 1.8,
          color,
        );
      }
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.94;
        p.vy *= 0.94;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
    }

    render(ctx) {
      ctx.save();
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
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
      this.unlockedLevel = this.loadProgress();
      const initialLevel = LEVELS[this.currentLevelIndex];

      this.sound = new SoundManager();
      this.input = new InputManager();
      this.particles = new ParticleSystem(90);
      this.map = new FacilityMap(initialLevel.layout);
      this.security = new SecurityCycleSystem();
      this.map.setObstacleChecker((c, r) => this.security.isBlockedByObstacle(c, r));
      this.security.loadHazards(initialLevel);
      this.player = new Player(initialLevel.start.col, initialLevel.start.row);
      this.ui = new InterfaceController(this.sound);

      this.state = CONFIG.STATES.MAIN_MENU;
      this.elapsedSec = 0;
      this.introTimer = 0;
      this.completionTimer = 0;
      this.dangerTimer = 0;
      this.warningBeepCooldown = 0;
      this.lastCyclePhase = -1;
      this.lastElectricLive = false;
      this.failureReason = null;
      this.lockdownRemaining = initialLevel.lockdownSec ?? null;
      this.lastFrameTime = 0;

      this.loop = this.loop.bind(this);
      this.handleAction = this.handleAction.bind(this);
      this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
    }

    loadProgress() {
      try {
        const saved = Number(localStorage.getItem('security_shift_progress'));
        if (Number.isInteger(saved) && saved >= 0 && saved < LEVELS.length) {
          return saved;
        }
      } catch {
        // Ignore storage restrictions
      }
      return 0;
    }

    saveProgress() {
      try {
        localStorage.setItem('security_shift_progress', String(this.unlockedLevel));
      } catch {
        // Ignore storage restrictions
      }
    }

    init() {
      this.configureCanvasResolution();
      this.input.attach(this.handleAction);
      this.ui.init({
        onPlay: () => this.startShift(),
        onSelectLevel: (levelId) => this.selectLevel(levelId),
        onOverlayAction: () => this.handleAction('CONFIRM'),
        onReplay: () => this.startShift(),
        onReturnToMenu: () => {
          this.ui.buildLevelCards(this.unlockedLevel, this.currentLevelIndex);
          this.setState(CONFIG.STATES.MAIN_MENU);
        },
      });
      this.ui.buildLevelCards(this.unlockedLevel, this.currentLevelIndex);
      document.addEventListener('visibilitychange', this.handleVisibilityChange);

      this.setState(CONFIG.STATES.MAIN_MENU);
      this.ui.updateTimeline(this.security.getCycleInfo());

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

      // Cache radial vignette gradient once for low-end laptop performance
      const w = CONFIG.CANVAS_WIDTH;
      const h = CONFIG.CANVAS_HEIGHT;
      const grad = this.ctx.createRadialGradient(w / 2, h / 2, h * 0.35, w / 2, h / 2, w * 0.62);
      grad.addColorStop(0, 'rgba(5, 8, 14, 0)');
      grad.addColorStop(1, 'rgba(2, 5, 12, 0.42)');
      this.vignetteGradient = grad;
    }

    selectLevel(levelId) {
      this.currentLevelIndex = levelId;
      const level = LEVELS[levelId];
      this.map.loadLayout(level.layout);
      this.security.loadHazards(level);
      this.player.setSpawn(level.start.col, level.start.row);
      this.lockdownRemaining = level.lockdownSec ?? null;
      this.ui.updateLockdown(this.lockdownRemaining);
      this.ui.updateTelemetry(this.player, this.state);
      this.ui.updateTimeline(this.security.getCycleInfo());
    }

    startShift() {
      const level = LEVELS[this.currentLevelIndex];
      this.map.loadLayout(level.layout);
      this.security.loadHazards(level);
      this.player.setSpawn(level.start.col, level.start.row);
      this.particles.particles.length = 0;
      this.introTimer = 1.6;
      this.dangerTimer = 0;
      this.warningBeepCooldown = 0;
      this.lastCyclePhase = 0;
      this.lastElectricLive = false;
      this.failureReason = null;
      this.lockdownRemaining = level.lockdownSec ?? null;
      this.ui.updateHazardStatus('ACTIVE', 'info');
      this.ui.updateExitStatus('OPEN', 'safe');
      this.sound.startMusic();
      this.ui.updateLockdown(this.lockdownRemaining);
      this.input.clear();
      this.setState(CONFIG.STATES.PLAYING);
      this.ui.updateTimeline(this.security.getCycleInfo());
    }

    setState(nextState, failureReason = null) {
      this.state = nextState;
      this.failureReason = failureReason;
      const level = LEVELS[this.currentLevelIndex];
      this.ui.syncState(nextState, level, failureReason);
      this.ui.updateTelemetry(this.player, nextState);
    }

    handleAction(action) {
      if (action === 'INTERACT' && this.state === CONFIG.STATES.PLAYING) {
        const target = this.player.getFacingTile();
        if (this.map.isDoorTile(target.col, target.row)) {
          if (target.col === this.player.col && target.row === this.player.row) return;
          this.map.toggleDoor(target.col, target.row);
          this.sound.playDoor();
        }
        return;
      }

      if (action === 'CONFIRM') {
        if (this.state === CONFIG.STATES.MAIN_MENU) {
          this.startShift();
        } else if (this.state === CONFIG.STATES.PAUSED) {
          this.setState(CONFIG.STATES.PLAYING);
        } else if (this.state === CONFIG.STATES.COMPLETE) {
          if (this.currentLevelIndex < LEVELS.length - 1) {
            this.currentLevelIndex += 1;
          }
          this.startShift();
        } else if (
          this.state === CONFIG.STATES.VICTORY ||
          this.state === CONFIG.STATES.DETECTED
        ) {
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

      if (action === 'RESET' && (this.state === CONFIG.STATES.PLAYING || this.state === CONFIG.STATES.DETECTED)) {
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
      const level = LEVELS[this.currentLevelIndex];

      if (this.state === CONFIG.STATES.COMPLETING) {
        this.completionTimer += dt;
        const duration = level.isFinalLevel
          ? CONFIG.FINAL_COMPLETING_DURATION_SEC
          : CONFIG.COMPLETING_DURATION_SEC;
        if (this.completionTimer >= duration) {
          this.setState(level.isFinalLevel ? CONFIG.STATES.VICTORY : CONFIG.STATES.COMPLETE);
        }
        return;
      }

      if (this.state !== CONFIG.STATES.PLAYING) return;

      if (this.introTimer > 0) {
        this.introTimer = Math.max(0, this.introTimer - dt);
      }

      if (this.lockdownRemaining !== null) {
        this.lockdownRemaining = Math.max(0, this.lockdownRemaining - dt);
        this.ui.updateLockdown(this.lockdownRemaining);
        if (this.lockdownRemaining <= 0) {
          this.sound.playAlert();
          this.setState(CONFIG.STATES.DETECTED, FAILURE_REASONS.LOCKDOWN);
          return;
        }
      }

      this.map.update(dt);
      this.security.update(dt);
      const cycleInfo = this.security.getCycleInfo();
      this.ui.updateTimeline(cycleInfo);

      // Phase-shift SFX for cameras & lasers
      if (cycleInfo.phaseIndex !== this.lastCyclePhase) {
        this.lastCyclePhase = cycleInfo.phaseIndex;
        if (this.security.cameras.length > 0 || this.security.spotlights.length > 0) {
          this.sound.playCameraShift();
        }
        if (this.security.movingLasers.length > 0 || this.security.rotatingLasers.length > 0) {
          this.sound.playLaser();
        }
      }

      // Timed electrical floor activation SFX + spark burst
      const electricState = this.security.getTimedElectricState();
      if (electricState.isLive && !this.lastElectricLive && this.security.electricFloors.length > 0) {
        this.sound.playElectric();
        for (const f of this.security.electricFloors) {
          this.particles.burst(
            (f.col + 0.5) * CONFIG.TILE_SIZE,
            (f.row + 0.5) * CONFIG.TILE_SIZE,
            6,
            '#fbbf24',
            75,
          );
        }
      }
      this.lastElectricLive = electricState.isLive;

      this.particles.update(dt);
      // Ambient spark emission on energized electrical floors
      if (electricState.isLive && this.security.electricFloors.length > 0 && Math.random() < 0.25) {
        const f = this.security.electricFloors[Math.floor(Math.random() * this.security.electricFloors.length)];
        this.particles.spawn(
          (f.col + 0.2 + Math.random() * 0.6) * CONFIG.TILE_SIZE,
          (f.row + 0.2 + Math.random() * 0.6) * CONFIG.TILE_SIZE,
          (Math.random() - 0.5) * 45,
          -20 - Math.random() * 35,
          0.25,
          1.8,
          '#fef08a',
        );
      }

      this.player.update(dt, this.input, this.map, this.sound, (col, row) => {
        this.ui.updateTelemetry(this.player, this.state);
        this.security.handlePlayerStep(col, row, this.sound);
        if (this.map.getTile(col, row) === CONFIG.TILES.TERMINAL) {
          if (level.isFinalLevel) {
            this.sound.playVictory();
          } else {
            this.sound.playComplete();
            if (level.id + 1 > this.unlockedLevel && level.id + 1 < LEVELS.length) {
              this.unlockedLevel = level.id + 1;
              this.saveProgress();
              this.ui.buildLevelCards(this.unlockedLevel, this.currentLevelIndex);
            }
          }
          this.completionTimer = 0;
          const pos = this.player.getRenderPosition();
          this.particles.burst(pos.x, pos.y, 20, '#34d399', 120);
          this.setState(CONFIG.STATES.COMPLETING);
        }
      });

      if (this.state === CONFIG.STATES.PLAYING) {
        const hit = this.security.checkHazards(this.player, this.map);
        const inSafeZone = this.security.isInSafeZone(this.player, this.map);

        if (hit) {
          this.ui.updateHazardStatus(hit.fatal ? 'BREACH' : 'WARNING', hit.fatal ? 'danger' : 'warning');
          if (hit.fatal) {
            this.sound.playFailure();
            this.setState(CONFIG.STATES.DETECTED, hit.reason);
          } else {
            this.dangerTimer += dt;
            this.warningBeepCooldown -= dt;
            if (this.warningBeepCooldown <= 0) {
              this.sound.playWarningBeep();
              this.warningBeepCooldown = 0.18;
            }
            this.ui.setWarning(true, inSafeZone);
            if (this.dangerTimer >= CONFIG.DETECTION_GRACE_SEC) {
              this.sound.playAlert();
              this.sound.playFailure();
              this.setState(CONFIG.STATES.DETECTED, hit.reason);
            }
          }
        } else {
          const cycleInfo = this.security.getCycleInfo();
          if (inSafeZone) {
            this.ui.updateHazardStatus('SAFE ZONE', 'safe');
          } else if (cycleInfo.isWarning) {
            this.ui.updateHazardStatus('SHIFT SOON', 'warning');
          } else {
            this.ui.updateHazardStatus('ACTIVE', 'info');
          }
          if (this.dangerTimer > 0) {
            this.dangerTimer = Math.max(0, this.dangerTimer - dt * 2.5);
          }
          if (this.dangerTimer === 0) {
            this.ui.setWarning(false, inSafeZone);
          }
        }

        // Exit status indicator
        const isLocked = this.lockdownRemaining !== null && this.lockdownRemaining <= 10;
        this.ui.updateExitStatus(isLocked ? 'CLOSING' : 'OPEN', isLocked ? 'warning' : 'safe');
      }
    }

    renderDangerWarning() {
      if (this.state !== CONFIG.STATES.PLAYING || this.dangerTimer <= 0) return;
      const ratio = Math.min(1, this.dangerTimer / CONFIG.DETECTION_GRACE_SEC);

      this.ctx.save();
      this.ctx.strokeStyle = `rgba(255, 59, 92, ${0.45 + ratio * 0.55})`;
      this.ctx.lineWidth = 8;
      this.ctx.strokeRect(4, 4, CONFIG.CANVAS_WIDTH - 8, CONFIG.CANVAS_HEIGHT - 8);

      this.ctx.fillStyle = 'rgba(255, 59, 92, 0.9)';
      this.ctx.fillRect(CONFIG.CANVAS_WIDTH / 2 - 140, 10, 280, 24);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.font = 'bold 12px Consolas, monospace';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillText('! WARNING: DETECTION ZONE !', CONFIG.CANVAS_WIDTH / 2, 22);
      this.ctx.restore();
    }

    renderLevelHints(level) {
      if (!level.hints || this.state !== CONFIG.STATES.PLAYING) return;
      const size = CONFIG.TILE_SIZE;
      this.ctx.save();
      this.ctx.font = 'bold 10px Consolas, monospace';
      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'bottom';

      for (const hint of level.hints) {
        const cx = (hint.col + 0.5) * size;
        const bottomY = (hint.row + 1) * size - 4;
        const metrics = this.ctx.measureText(hint.text);
        const padW = metrics.width + 10;

        this.ctx.fillStyle = 'rgba(5, 9, 16, 0.8)';
        this.ctx.fillRect(cx - padW / 2, bottomY - 14, padW, 14);
        this.ctx.fillStyle = '#38bdf8';
        this.ctx.fillText(hint.text, cx, bottomY - 2);
      }
      this.ctx.restore();
    }

    renderCompletionAnimation() {
      if (this.state !== CONFIG.STATES.COMPLETING) return;
      const progress = Math.min(1, this.completionTimer / CONFIG.COMPLETING_DURATION_SEC);
      const pos = this.player.getRenderPosition();

      this.ctx.save();
      // Expanding emerald shockwave rings
      for (let i = 0; i < 3; i++) {
        const ringProg = Math.max(0, Math.min(1, progress * 1.4 - i * 0.2));
        if (ringProg <= 0) continue;
        const radius = 12 + ringProg * 78;
        const alpha = (1 - ringProg) * 0.75;
        this.ctx.strokeStyle = `rgba(52, 211, 153, ${alpha})`;
        this.ctx.lineWidth = 3;
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        this.ctx.stroke();
      }

      // Bright extraction flash
      this.ctx.fillStyle = `rgba(52, 211, 153, ${(1 - progress) * 0.35})`;
      this.ctx.beginPath();
      this.ctx.arc(pos.x, pos.y, 26 + progress * 18, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    renderAtmosphere() {
      if (!this.vignetteGradient) return;
      this.ctx.fillStyle = this.vignetteGradient;
      this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    }

    renderLevelIntro(level) {
      if (this.state !== CONFIG.STATES.PLAYING || this.introTimer <= 0) return;
      const ratio = this.introTimer / 1.6;
      const alpha = ratio > 0.75 ? (1 - ratio) / 0.25 : ratio / 0.75;
      const fadeAlpha = Math.max(0, Math.min(1, alpha));
      const w = CONFIG.CANVAS_WIDTH;
      const h = CONFIG.CANVAS_HEIGHT;

      this.ctx.save();
      this.ctx.fillStyle = `rgba(5, 8, 14, ${ratio * 0.45})`;
      this.ctx.fillRect(0, 0, w, h);

      this.ctx.globalAlpha = fadeAlpha;
      this.ctx.fillStyle = 'rgba(10, 16, 28, 0.9)';
      this.ctx.fillRect(0, h / 2 - 42, w, 84);
      this.ctx.fillStyle = '#38bdf8';
      this.ctx.fillRect(0, h / 2 - 42, w, 2);
      this.ctx.fillRect(0, h / 2 + 40, w, 2);

      this.ctx.textAlign = 'center';
      this.ctx.textBaseline = 'middle';
      this.ctx.fillStyle = '#fbbf24';
      this.ctx.font = 'bold 12px Consolas, monospace';
      this.ctx.fillText(level.code, w / 2, h / 2 - 14);
      this.ctx.fillStyle = '#e2ecf8';
      this.ctx.font = 'bold 26px "Segoe UI", system-ui, sans-serif';
      this.ctx.fillText(level.name.toUpperCase(), w / 2, h / 2 + 12);
      this.ctx.restore();
    }

    render() {
      const level = LEVELS[this.currentLevelIndex];
      this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
      this.map.render(this.ctx, this.elapsedSec, this.state === CONFIG.STATES.PLAYING ? this.player : null);
      this.renderLevelHints(level);
      this.security.render(this.ctx, this.map);
      this.player.render(this.ctx);
      this.particles.render(this.ctx);
      this.renderCompletionAnimation();
      this.renderAtmosphere();
      this.renderLevelIntro(level);
      this.renderDangerWarning();
    }

    loop(timestamp) {
      const rawDt = (timestamp - this.lastFrameTime) / 1000;
      this.lastFrameTime = timestamp;
      const dt = Math.min(Math.max(rawDt, 0), CONFIG.MAX_DT_SEC);

      if (this.state !== CONFIG.STATES.PAUSED) {
        this.update(dt);
        this.render();
      }

      requestAnimationFrame(this.loop);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const game = new GameEngine();
    game.init();
  });
})();
