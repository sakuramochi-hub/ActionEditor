import { createStageDocument } from './core/stage-document.js';
import { getNextObjectId } from './core/object-catalog.js';
import { readStageFile, downloadStage } from './core/stage-json.js';
import { exportGameProject } from './core/game-export.js';
import { exportGameOnly } from './core/game-only-export.js';
import { createEditorController } from './editor/editor-controller.js';
import { createGameRuntime } from './game/game-runtime.js';

const $ = id => document.getElementById(id);
const cv = $('editor');
const wrap = $('canvasWrap');
const editorDom = $('editorDom');
const CELL = 40;
const ROWS = 14;
const GAME_W = 960;
const GAME_H = 540;
const GAME_FALL_ZONE_Y = 12 * CELL;

const state = {
  stage: null,
  ctx: null,
  editorBooted: false,
  editorViewportWidth: 600,
  tool: 'select',
  selected: null,
  drag: null,
  pan: null,
  test: false,
  keys: {},
  cam: 0,
  camY: 0,
  effectiveZoom: 1,
  cameraTouched: false,
  nextId: 1,
  gameWorldW: 3000,
  gamePlatforms: [],
  gameBlocks: [],
  gameEnemies: [],
  gamePickups: [],
  gameNurses: [],
  gameDecorations: [],
  gamePlayer: null,
  gamePossessed: null,
  gameGoal: null,
  gameBossDoors: [],
  gameBossBounds: null,
  gameInBossRoom: false,
  gameRoomEntryTimer: 0,
  gameStart: { x: 70, y: 420 },
  gameCamera: 0,
  gameWon: false,
  gameHintTimer: 0,
  gameShots: [],
  gameEnemyShots: [],
  gameBlastEffects: [],
  gameFireTimer: 0,
  gameAccumulator: 0,
  gamePreviousTimestamp: null,
  gameMessage: '味方の近くで E / 憑依・ナースで回復',
  gameStageTitle: '空中'
};

// The stage document is the only source of truth for the editable stage.
Object.defineProperties(state, {
  cols: {
    enumerable: true,
    get() { return state.stage.width; },
    set(value) { state.stage.width = value; }
  },
  items: {
    enumerable: true,
    get() { return state.stage.objects; },
    set(value) { state.stage.objects = value; }
  }
});

const dragonBossSprite = new Image();
dragonBossSprite.src = './assets/dragon-boss.webp';

let editor = null;
let gameRuntime = null;

function syncAppViewport() {
  const height = (window.visualViewport && window.visualViewport.height)
    || window.innerHeight
    || document.documentElement.clientHeight
    || 600;
  document.documentElement.style.setProperty('--app-height', Math.max(240, Math.round(height)) + 'px');
}

function refreshEditorView(refocus = false) {
  syncAppViewport();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (state.test) {
      gameRuntime?.fitGameCanvas();
      gameRuntime?.drawGame();
    } else if (editor) {
      editor.draw();
      if (refocus && !state.cameraTouched) editor.focusStart();
      editor.draw();
    }
  }));
}

function showStartupError(error) {
  console.error('ActionEditor startup failed:', error);
  editorDom.textContent = 'エディタの起動に失敗しました：' + (error?.message || 'ステージデータを読み込めませんでした');
  editorDom.style.display = 'flex';
  editorDom.style.alignItems = 'center';
  editorDom.style.justifyContent = 'center';
  editorDom.style.color = '#17324a';
  editorDom.style.fontWeight = '700';
  $('noticeText').textContent = '起動エラーが発生しました。コンソールを確認してください。';
}

async function startApp() {
  const response = await fetch('./data/default-stage.json', { cache: 'no-store' });
  if (!response.ok) throw new Error(`初期ステージを読み込めませんでした (${response.status})`);

  const rawDefaultStage = await response.json();
  const initialStage = createStageDocument(rawDefaultStage);
  const defaultStage = createStageDocument(rawDefaultStage);
  state.stage = initialStage;
  state.nextId = getNextObjectId(state.items);

  editor = createEditorController({
    state, $, wrap, editorDom, CELL, ROWS, dragonBossSprite, defaultStage
  });

  gameRuntime = createGameRuntime({
    state, $, cv, wrap, CELL, GAME_W, GAME_H, GAME_FALL_ZONE_Y,
    draw: editor.draw,
    msg: editor.msg,
    refreshEditorView,
    dragonBossSprite
  });

  // Keep the original sprite's late-load repaint behavior without embedding binary data in JS.
  dragonBossSprite.onload = () => {
    editor.draw();
    if (state.test) gameRuntime.drawGame();
  };
  dragonBossSprite.onerror = () => console.warn('Dragon boss artwork could not be loaded.');

  $('saveBtn').onclick = () => {
    const stage = editor.exportData();
    const safeName = (stage.name || 'stage').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 40) || 'stage';
    downloadStage(stage, `${safeName}.json`);
    editor.msg('JSONを書き出しました');
  };

  $('exportGameBtn').onclick = async () => {
    const button = $('exportGameBtn');
    const stage = editor.exportData();
    const safeName = (stage.name || 'stage').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 40) || 'stage';
    button.disabled = true;
    try {
      const archive = await exportGameProject(stage);
      const url = URL.createObjectURL(archive);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${safeName}-game.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      editor.msg('編集したステージを組み込んだゲーム本体を書き出しました');
    } catch (error) {
      console.error('Game export failed:', error);
      window.alert('ゲーム本体の書き出しに失敗しました：' + (error?.message || '不明なエラー'));
      editor.msg('ゲーム本体の書き出しに失敗しました');
    } finally {
      button.disabled = false;
    }
  };

  $('exportGameOnlyBtn').onclick = async () => {
    const button = $('exportGameOnlyBtn');
    const stage = editor.exportData();
    const safeName = (stage.name || 'stage').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').slice(0, 40) || 'stage';
    button.disabled = true;
    try {
      const archive = await exportGameOnly(stage);
      const url = URL.createObjectURL(archive);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${safeName}-game-only.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
      editor.msg('エディタを含まないゲーム本体のみを書き出しました');
    } catch (error) {
      console.error('Game-only export failed:', error);
      window.alert('ゲーム本体のみの書き出しに失敗しました：' + (error?.message || '不明なエラー'));
      editor.msg('ゲーム本体のみの書き出しに失敗しました');
    } finally {
      button.disabled = false;
    }
  };

  $('loadTrigger').onclick = () => $('loadFile').click();
  $('loadFile').onchange = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const stage = await readStageFile(file);
      editor.snapshot();
      editor.applyDocument(stage);
      editor.msg('JSONを読み込みました');
    } catch (error) {
      window.alert('読み込みに失敗しました：' + error.message);
    } finally {
      event.target.value = '';
    }
  };

  $('settingsToggle').onclick = () => {
    document.body.classList.toggle('settings-open');
    document.body.classList.remove('inspector-open');
  };
  $('inspectorToggle').onclick = () => {
    document.body.classList.remove('settings-open');
    if (matchMedia('(max-width:700px), (orientation:landscape) and (max-height:520px)').matches) {
      document.body.classList.toggle('inspector-open');
    } else {
      $('layoutRoot').classList.toggle('inspector-collapsed');
    }
  };

  document.addEventListener('pointerdown', event => {
    if (!document.body.classList.contains('settings-open')) return;
    if (!$('settingsPanel').contains(event.target) && !$('settingsToggle').contains(event.target)) {
      document.body.classList.remove('settings-open');
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!document.body.classList.contains('inspector-open')) return;
    if (!$('inspectorPanel').contains(event.target) && !$('inspectorToggle').contains(event.target)) {
      document.body.classList.remove('inspector-open');
    }
  });

  const touchMedia = window.matchMedia ? window.matchMedia('(any-pointer: coarse)') : null;
  const hasTouchInput = Number(navigator.maxTouchPoints || 0) > 0
    || ('ontouchstart' in window)
    || !!(touchMedia && touchMedia.matches);
  if (hasTouchInput) document.body.classList.add('touch-device');
  window.addEventListener('pointerdown', event => {
    if (event.pointerType === 'touch') document.body.classList.add('touch-device');
  }, { passive: true });
  window.addEventListener('touchstart', () => document.body.classList.add('touch-device'), { passive: true, once: true });

  window.addEventListener('resize', () => refreshEditorView(false), { passive: true });
  window.addEventListener('orientationchange', () => setTimeout(() => refreshEditorView(true), 180), { passive: true });
  window.addEventListener('pageshow', () => refreshEditorView(false), { passive: true });
  window.addEventListener('focus', () => refreshEditorView(false), { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) refreshEditorView(false);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', () => refreshEditorView(false), { passive: true });
  }
  if (window.ResizeObserver) {
    const editorResizeObserver = new ResizeObserver(() => refreshEditorView(false));
    editorResizeObserver.observe(wrap);
  }

  // Older WebViews without Pointer Events still get touch controls.
  if (!window.PointerEvent) {
    wrap.addEventListener('touchstart', event => {
      if (!event.changedTouches[0]) return;
      event.preventDefault();
      const touch = event.changedTouches[0];
      editor.handlePointerDown({
        clientX: touch.clientX,
        clientY: touch.clientY,
        pointerId: 1,
        preventDefault: () => event.preventDefault()
      });
    }, { passive: false });
    wrap.addEventListener('touchmove', event => {
      if (!event.changedTouches[0] || (!state.drag && !state.pan)) return;
      event.preventDefault();
      const touch = event.changedTouches[0];
      editor.handlePointerMove({ clientX: touch.clientX, clientY: touch.clientY });
    }, { passive: false });
    wrap.addEventListener('touchend', () => editor.finishPointer(), { passive: true });
    wrap.addEventListener('touchcancel', () => editor.finishPointer(), { passive: true });

    document.querySelectorAll('.touch-controls button').forEach(button => {
      const key = button.dataset.key;
      button.addEventListener('touchstart', event => {
        event.preventDefault();
        gameRuntime.pressTestKey(key);
      }, { passive: false });
      const release = event => {
        if (event) event.preventDefault();
        state.keys[key] = false;
      };
      button.addEventListener('touchend', release, { passive: false });
      button.addEventListener('touchcancel', release, { passive: false });
    });
  }

  window.addEventListener('error', event => {
    if (!state.editorBooted) showStartupError(new Error(event?.message || 'JavaScriptの起動エラー'));
  });

  editor.applyDocument(initialStage);
  syncAppViewport();
  editor.msg('ツールを選び、パーツを配置してください。');
}

startApp().catch(showStartupError);
