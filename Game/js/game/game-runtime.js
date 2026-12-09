import { buildRuntimeStage } from './stage-builder.js';
import { createGamePhysics } from './game-physics.js';
import { createGameCombat } from './game-combat.js';
import { createGameSimulation } from './game-simulation.js';
import { createGameRenderer } from './game-renderer.js';

/** Test-play lifecycle, canvas sizing, animation scheduling and input wiring. */
export function createGameRuntime(dependencies) {
  const { state, $, cv, wrap, CELL, GAME_W, GAME_H, GAME_FALL_ZONE_Y, draw, msg, refreshEditorView, dragonBossSprite } = dependencies;
  let fittedGameSize = '';
  let gameFrameRequest = null;

  const physics = createGamePhysics({ state, CELL, GAME_H });
  const combat = createGameCombat({ state, CELL, GAME_H, physics });
  const simulation = createGameSimulation({
    state, CELL, GAME_W, GAME_H, GAME_FALL_ZONE_Y, physics, combat, msg, initGameFromEditor
  });

  function initGameFromEditor() {
    const built = buildRuntimeStage(state.stage, CELL);
    state.gameWorldW = built.worldWidth;
    state.gameStageTitle = built.stageTitle;
    state.gamePlatforms = built.platforms;
    state.gameBlocks = built.blocks;
    state.gameDecorations = built.decorations;
    state.gamePickups = built.pickups;
    state.gameNurses = built.nurses;
    state.gameEnemies = built.enemies;
    state.gameStart = built.start;
    state.gameGoal = built.goal;
    state.gameBossDoors = built.bossDoors;
    state.gameBossBounds = built.bossBounds;
    state.gameInBossRoom = false;
    state.gameRoomEntryTimer = 0;
    state.gamePlayer = { x: state.gameStart.x, y: state.gameStart.y, w: 30, h: 46, vx: 0, vy: 0, onGround: false, form: 'human', facing: 1, hp: 5, maxHp: 5, invuln: 0, jumpBuffer: 0 };
    state.gamePossessed = null;
    state.gameShots = [];
    state.gameEnemyShots = [];
    state.gameBlastEffects = [];
    state.gameFireTimer = 0;
    state.gameCamera = 0;
    state.gameWon = false;
    state.gameHintTimer = 0;
    state.gameMessage = '味方の近くで E / 憑依・ナースで回復';

    const spawnSolids = physics.gameSolids();
    for (const enemy of state.gameEnemies) {
      if (!['boss', 'armorBoss', 'dragonBoss'].includes(enemy.type)) {
        const clear = physics.findFreePosition(enemy, spawnSolids, 128);
        enemy.x = clear.x;
        enemy.y = clear.y;
        enemy.homeX = enemy.x;
        enemy.homeY = enemy.y;
        if (enemy.type === 'bird' || enemy.type === 'wisp') {
          enemy.range = [Math.max(0, enemy.x - 70), Math.min(state.gameWorldW - enemy.w, enemy.x + 70)];
        }
      }
    }
  }

  function fitGameCanvas() {
    const availableWidth = Math.max(1, wrap.clientWidth);
    const availableHeight = Math.max(1, wrap.clientHeight);
    const scale = Math.min(availableWidth / GAME_W, availableHeight / GAME_H);
    const width = Math.max(1, GAME_W * scale);
    const height = Math.max(1, GAME_H * scale);
    const size = width.toFixed(2) + 'x' + height.toFixed(2);
    if (size !== fittedGameSize) {
      cv.style.width = width + 'px';
      cv.style.height = height + 'px';
      cv.style.marginTop = '0';
      cv.style.marginLeft = '0';
      fittedGameSize = size;
    }
    if (cv.width !== GAME_W) cv.width = GAME_W;
    if (cv.height !== GAME_H) cv.height = GAME_H;
  }

  const renderer = createGameRenderer({ state, CELL, GAME_W, GAME_H, dragonBossSprite, fitGameCanvas, isBossType: combat.isBossType });
  const drawGame = renderer.drawGame;
  const { possessGame, mageRepel } = combat;

  function beginTest() {
    try {
      initGameFromEditor();
    } catch (error) {
      msg(error.message);
      return;
    }
    state.test = true;
    wrap.classList.add('test-mode');
    document.body.classList.remove('settings-open', 'inspector-open');
    try { state.ctx = cv.getContext('2d'); } catch (error) { state.ctx = null; }
    if (!state.ctx) {
      state.test = false;
      wrap.classList.remove('test-mode');
      msg('この環境ではテストプレイ用Canvasを利用できません。ステージ編集は引き続き利用できます。');
      return;
    }
    $('testBtn').classList.add('hidden');
    $('stopTestBtn').classList.remove('hidden');
    $('touchControls').classList.remove('hidden');
    state.gameAccumulator = 0;
    state.gamePreviousTimestamp = null;
    state.gameShots = [];
    state.keys = {};
    cv.setAttribute('tabindex', '0');
    cv.focus({ preventScroll: true });
    msg('テスト中：矢印キー / Space / E');
    fitGameCanvas();
    drawGame();
    if (gameFrameRequest !== null) cancelAnimationFrame(gameFrameRequest);
    gameFrameRequest = requestAnimationFrame(testLoop);
  }

  function endTest() {
    state.test = false;
    if (gameFrameRequest !== null) {
      cancelAnimationFrame(gameFrameRequest);
      gameFrameRequest = null;
    }
    state.keys = {};
    state.gamePlayer = null;
    state.gamePossessed = null;
    wrap.classList.remove('test-mode');
    $('testBtn').classList.remove('hidden');
    $('stopTestBtn').classList.add('hidden');
    $('touchControls').classList.add('hidden');
    state.gameAccumulator = 0;
    state.gamePreviousTimestamp = null;
    msg('編集モードに戻りました');
    draw();
  }

  const GAME_STEP = 1000 / 60;
  const GAME_MAX_ELAPSED = 100;
  const INPUT_CODE_BY_KEY = { ArrowLeft: 'ArrowLeft', ArrowRight: 'ArrowRight', ArrowUp: 'ArrowUp', ArrowDown: 'ArrowDown', ' ': 'Space', Space: 'Space', e: 'KeyE', E: 'KeyE' };

  function testLoop(timestamp = performance.now()) {
    if (!state.test) {
      state.gamePreviousTimestamp = null;
      state.gameAccumulator = 0;
      gameFrameRequest = null;
      return;
    }
    if (state.gamePreviousTimestamp === null) state.gamePreviousTimestamp = timestamp;
    const elapsed = Math.min(Math.max(0, timestamp - state.gamePreviousTimestamp), GAME_MAX_ELAPSED);
    state.gamePreviousTimestamp = timestamp;
    state.gameAccumulator += elapsed;
    while (state.gameAccumulator >= GAME_STEP) {
      simulation.updateGame();
      state.gameAccumulator -= GAME_STEP;
    }
    drawGame();
    gameFrameRequest = requestAnimationFrame(testLoop);
  }

function setInputState(e, pressed) { const code = INPUT_CODE_BY_KEY[e.key] || e.code; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space'].includes(code))
    e.preventDefault(); if (pressed) {
    if (!state.keys[code] && state.test && code === 'KeyE')
        possessGame();
    if (!state.keys[code] && state.test && code === 'Space' && state.gamePlayer) {
        if (state.gamePlayer.form === 'mage')
            mageRepel();
        else
            state.gamePlayer.jumpBuffer = 8;
    }
    state.keys[code] = true;
}
else
    state.keys[code] = false; }

function pressTestKey(key) { if (key === 'KeyE') {
    possessGame();
    return;
} if (key === 'Space' && !state.keys[key] && state.gamePlayer) {
    if (state.gamePlayer.form === 'mage')
        mageRepel();
    else
        state.gamePlayer.jumpBuffer = 8;
} state.keys[key] = true; }

  $('testBtn').onclick = beginTest;
  $('stopTestBtn').onclick = endTest;
  cv.addEventListener('contextlost', event => {
    if (state.test) { event.preventDefault(); msg('描画を復旧しています…'); }
  });
  cv.addEventListener('contextrestored', () => { if (state.test) refreshEditorView(false); });
  document.addEventListener('keydown', event => setInputState(event, true), { capture: true });
  document.addEventListener('keyup', event => setInputState(event, false), { capture: true });
  window.addEventListener('blur', () => { state.keys = {}; });
  document.querySelectorAll('.touch-controls button').forEach(button => {
    const key = button.dataset.key;
    const down = event => { event.preventDefault(); pressTestKey(key); };
    const up = event => { event.preventDefault(); state.keys[key] = false; };
    button.addEventListener('pointerdown', down);
    button.addEventListener('pointerup', up);
    button.addEventListener('pointerleave', up);
    button.addEventListener('pointercancel', up);
  });

  return {
    initGameFromEditor, fitGameCanvas, beginTest, endTest,
    updateGame: simulation.updateGame, drawGame, testLoop,
    setInputState, pressTestKey
  };
}
