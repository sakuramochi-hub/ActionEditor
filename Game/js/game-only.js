import { createStageDocument } from './core/stage-document.js';
import { createGameRuntime } from './game/game-runtime.js';

const $ = id => document.getElementById(id);
const cv = $('editor');
const wrap = $('canvasWrap');
const CELL = 40;
const GAME_W = 960;
const GAME_H = 540;
const GAME_FALL_ZONE_Y = 12 * CELL;

const state = {
  stage: null, ctx: null, test: false, keys: {},
  gameWorldW: 3000, gamePlatforms: [], gameBlocks: [], gameEnemies: [],
  gamePickups: [], gameNurses: [], gameDecorations: [], gamePlayer: null,
  gamePossessed: null, gameGoal: null, gameBossDoors: [], gameBossBounds: null,
  gameInBossRoom: false, gameRoomEntryTimer: 0,
  gameStart: { x: 70, y: 420 }, gameCamera: 0, gameWon: false,
  gameHintTimer: 0, gameShots: [], gameEnemyShots: [], gameBlastEffects: [],
  gameFireTimer: 0, gameAccumulator: 0, gamePreviousTimestamp: null,
  gameMessage: '味方の近くで E / 憑依・ナースで回復', gameStageTitle: 'ゲーム'
};

const dragonBossSprite = new Image();
dragonBossSprite.src = './assets/dragon-boss.webp';
const msg = message => { $('noticeText').textContent = message; };
const runtime = createGameRuntime({
  state, $, cv, wrap, CELL, GAME_W, GAME_H, GAME_FALL_ZONE_Y,
  draw: () => {}, msg, refreshEditorView: () => {}, dragonBossSprite
});

dragonBossSprite.onload = () => { if (state.test) runtime.drawGame(); };
dragonBossSprite.onerror = () => console.warn('Dragon boss artwork could not be loaded.');

async function startGame() {
  try {
    const response = await fetch('./data/default-stage.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`ステージを読み込めませんでした (${response.status})`);
    state.stage = createStageDocument(await response.json());
    state.gameStageTitle = state.stage.name;
    document.title = `${state.gameStageTitle} - ゲーム`;
    $('gameTitle').textContent = state.gameStageTitle;
    runtime.beginTest();
  } catch (error) {
    msg(`起動できませんでした：${error.message}`);
    console.error('Game startup failed:', error);
  }
}

function resize() {
  if (state.test) {
    runtime.fitGameCanvas();
    runtime.drawGame();
  }
}
window.addEventListener('resize', resize, { passive: true });
window.addEventListener('orientationchange', () => setTimeout(resize, 180), { passive: true });
if (window.ResizeObserver) new ResizeObserver(resize).observe(wrap);
const touchMedia = window.matchMedia?.('(any-pointer: coarse)');
if (navigator.maxTouchPoints > 0 || ('ontouchstart' in window) || touchMedia?.matches) document.body.classList.add('touch-device');
window.addEventListener('pointerdown', event => { if (event.pointerType === 'touch') document.body.classList.add('touch-device'); }, { passive: true });
$('testBtn').textContent = '▶ 最初から';
$('testBtn').onclick = () => runtime.beginTest();
startGame();
