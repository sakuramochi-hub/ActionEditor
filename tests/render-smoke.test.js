import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createStageDocument } from '../js/core/stage-document.js';
import { getObjectDimensions } from '../js/core/object-catalog.js';
import { createEditorRenderer } from '../js/editor/editor-renderer.js';
import { createEditorController } from '../js/editor/editor-controller.js';
import { createGamePhysics } from '../js/game/game-physics.js';
import { createGameCombat } from '../js/game/game-combat.js';
import { createGameSimulation } from '../js/game/game-simulation.js';
import { createGameRenderer } from '../js/game/game-renderer.js';

class MockElement {
  constructor() {
    this.children = [];
    this.style = {};
    this.className = '';
    this.textContent = '';
    this.clientWidth = 600;
    this.clientHeight = 560;
    this.listeners = {};
    this.dataset = {};
    this.classList = {
      add: () => {}, remove: () => {}, contains: () => false,
      toggle: () => {}
    };
  }
  get firstChild() { return this.children[0] ?? null; }
  appendChild(child) { this.children.push(child); return child; }
  addEventListener(type, handler) { (this.listeners[type] ??= []).push(handler); }
  getBoundingClientRect() { return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight }; }
  removeChild(child) {
    const index = this.children.indexOf(child);
    if (index >= 0) this.children.splice(index, 1);
    return child;
  }
}

const defaultStageRaw = JSON.parse(await readFile(new URL('../data/default-stage.json', import.meta.url), 'utf8'));
const defaultStage = createStageDocument(defaultStageRaw);

test('編集画面の描画モジュールが初期ステージを描画できる', () => {
  const previous = {
    document: globalThis.document,
    window: globalThis.window,
    getComputedStyle: globalThis.getComputedStyle
  };
  try {
    globalThis.document = { createElement: () => new MockElement() };
    globalThis.window = { matchMedia: () => ({ matches: false }) };
    globalThis.getComputedStyle = () => ({ paddingLeft: '0', paddingTop: '0' });

    const wrap = new MockElement();
    const editorDom = new MockElement();
    const controls = {
      zoom: { value: '1' },
      gridToggle: { checked: true }
    };
    const state = {
      cols: defaultStage.width,
      items: defaultStage.objects.map(object => ({ ...object })),
      selected: null,
      effectiveZoom: 1,
      editorViewportWidth: 600,
      cam: 0,
      camY: 0,
      editorBooted: false
    };
    const renderer = createEditorRenderer({
      state,
      $: id => controls[id],
      wrap,
      editorDom,
      CELL: 40,
      ROWS: 14,
      dragonBossSprite: { src: './assets/dragon-boss.webp' },
      dimensions: getObjectDimensions,
      updateStats: () => {},
      maxCam: () => Math.max(0, state.cols * 40 - state.editorViewportWidth),
      maxCamY: () => 0,
      visibleWorldHeight: () => 560,
      msg: () => {}
    });

    renderer.draw();
    assert.equal(state.editorBooted, true);
    assert.equal(editorDom.children.length, 1);
    assert.ok(editorDom.firstChild.children.length > 100);
  } finally {
    if (previous.document === undefined) delete globalThis.document;
    else globalThis.document = previous.document;
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
    if (previous.getComputedStyle === undefined) delete globalThis.getComputedStyle;
    else globalThis.getComputedStyle = previous.getComputedStyle;
  }
});


test('編集コントローラーが描画・履歴・ドキュメントを接続できる', () => {
  const previous = {
    document: globalThis.document,
    window: globalThis.window,
    getComputedStyle: globalThis.getComputedStyle
  };
  try {
    const toolButtons = ['select', 'platform', 'stone'].map(tool => {
      const button = new MockElement();
      button.dataset.tool = tool;
      return button;
    });
    globalThis.document = {
      createElement: () => new MockElement(),
      querySelectorAll: selector => selector === '.tool' ? toolButtons : []
    };
    globalThis.window = { matchMedia: () => ({ matches: false }), addEventListener: () => {} };
    globalThis.getComputedStyle = () => ({ paddingLeft: '0', paddingTop: '0' });

    const ids = [
      'undoBtn', 'redoBtn', 'tools', 'stageName', 'worldWidth', 'selectionInfo', 'props',
      'propX', 'propY', 'propW', 'propH', 'stats', 'applyProps', 'deleteSelected',
      'resizeBtn', 'zoom', 'gridToggle', 'newBtn', 'noticeText'
    ];
    const elements = Object.fromEntries(ids.map(id => [id, new MockElement()]));
    elements.zoom.value = '1';
    elements.gridToggle.checked = true;
    elements.worldWidth.value = '150';
    elements.tools.scrollWidth = 500;
    elements.tools.clientWidth = 500;
    const $ = id => elements[id];
    const wrap = new MockElement();
    const editorDom = new MockElement();
    const state = {
      stage: null,
      editorBooted: false,
      editorViewportWidth: 600,
      tool: 'select',
      selected: null,
      drag: null,
      pan: null,
      test: false,
      cam: 0,
      camY: 0,
      effectiveZoom: 1,
      cameraTouched: false,
      nextId: 1
    };
    Object.defineProperties(state, {
      cols: { get: () => state.stage.width, set: value => { state.stage.width = value; } },
      items: { get: () => state.stage.objects, set: value => { state.stage.objects = value; } }
    });

    const editor = createEditorController({
      state, $, wrap, editorDom, CELL: 40, ROWS: 14,
      dragonBossSprite: { src: './assets/dragon-boss.webp' },
      defaultStage
    });
    editor.applyDocument(defaultStage);
    assert.equal(state.editorBooted, true);
    assert.equal(state.items.length, 223);
    assert.equal($('stageName').value, '空中');

    editor.snapshot();
    state.stage.name = '変更後';
    state.stage.width = 60;
    state.stage.objects.pop();
    $('undoBtn').onclick();
    assert.equal(state.stage.name, '空中');
    assert.equal(state.stage.width, 150);
    assert.equal(state.stage.objects.length, 223);
    $('redoBtn').onclick();
    assert.equal(state.stage.name, '変更後');
    assert.equal(state.stage.width, 60);
    assert.equal(state.stage.objects.length, 222);
  } finally {
    if (previous.document === undefined) delete globalThis.document;
    else globalThis.document = previous.document;
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
    if (previous.getComputedStyle === undefined) delete globalThis.getComputedStyle;
    else globalThis.getComputedStyle = previous.getComputedStyle;
  }
});

test('ゲームの物理・戦闘・シミュレーション・描画モジュールを初期化できる', () => {
  const noop = () => {};
  const context = new Proxy({}, {
    get(target, property) {
      if (property === 'createLinearGradient') return () => ({ addColorStop: noop });
      if (property === 'canvas') return { width: 960, height: 540 };
      return noop;
    },
    set(target, property, value) { target[property] = value; return true; }
  });
  const state = {
    test: false,
    gamePlayer: null,
    gameWorldW: 1200,
    gamePlatforms: [],
    gameBlocks: [],
    gameEnemies: [],
    gamePickups: [],
    gameNurses: [],
    gameDecorations: [],
    gameShots: [],
    gameEnemyShots: [],
    gameBlastEffects: [],
    gameGoal: { x: 1000, y: 300, w: 80, h: 120 },
    gameBossDoors: [],
    gameBossBounds: null,
    gameInBossRoom: false,
    gameCamera: 0,
    gameStageTitle: 'テスト',
    gameInBossRoom: false,
    gameRoomEntryTimer: 0,
    gameWon: false,
    gameMessage: '',
    gameHintTimer: 0,
    gameFireTimer: 0,
    keys: {},
    ctx: context
  };
  const physics = createGamePhysics({ state, CELL: 40, GAME_H: 540 });
  const combat = createGameCombat({ state, CELL: 40, GAME_H: 540, physics });
  let resetCalls = 0;
  const resetGame = () => { resetCalls++; };
  const simulation = createGameSimulation({
    state, CELL: 40, GAME_W: 960, GAME_H: 540, GAME_FALL_ZONE_Y: 480,
    physics, combat, msg: noop, initGameFromEditor: resetGame
  });
  simulation.updateGame();
  combat.possessGame();
  state.test = true;
  state.gamePlayer = {
    x: 100, y: 480, w: 30, h: 46, vx: 0, vy: 0, onGround: false, form: 'human',
    facing: 1, hp: 5, maxHp: 5, invuln: 0, healFlash: 0, jumpBuffer: 0
  };
  simulation.updateGame();
  assert.equal(resetCalls, 1, '落下時にゲーム初期化コールバックを呼び出す');
  state.test = false;
  state.gamePlayer = null;

  const renderer = createGameRenderer({
    state,
    CELL: 40,
    GAME_W: 960,
    GAME_H: 540,
    dragonBossSprite: { complete: false },
    fitGameCanvas: noop,
    isBossType: combat.isBossType
  });
  assert.doesNotThrow(() => renderer.drawGame());
});
