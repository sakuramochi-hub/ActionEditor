import { StageHistory } from '../core/stage-history.js';
import { cloneStageDocument, createStageDocument } from '../core/stage-document.js';
import { getObjectDimensions as dimensions, getObjectName as typeName, getNextObjectId, createStageObject, getObjectSpec } from '../core/object-catalog.js';
import { createEditorRenderer } from './editor-renderer.js';

/** Owns stage editing, pointer interaction and full-document history. */
export function createEditorController(dependencies) {
  const { state, $, wrap, editorDom, CELL, ROWS, dragonBossSprite, defaultStage } = dependencies;
  const history = new StageHistory(60);

  function syncHistoryButtons() {
    $('undoBtn').disabled = !history.canUndo;
    $('redoBtn').disabled = !history.canRedo;
  }

  function snapshot() {
    history.commit(state.stage);
    syncHistoryButtons();
  }

  function applyDocument(nextStage) {
    state.stage = createStageDocument(nextStage);
    state.nextId = getNextObjectId(state.items);
    $('stageName').value = state.stage.name;
    $('worldWidth').value = state.stage.width;
    state.cam = 0;
    state.camY = 0;
    state.cameraTouched = false;
    choose(null);
    draw();
    focusStart();
    draw();
    syncHistoryButtons();
  }

  function undo() {
    const restored = history.undo(state.stage);
    if (restored) {
      applyDocument(restored);
      msg('元に戻しました');
    }
    syncHistoryButtons();
  }

  function redo() {
    const restored = history.redo(state.stage);
    if (restored) {
      applyDocument(restored);
      msg('やり直しました');
    }
    syncHistoryButtons();
  }

  function exportData() {
    return cloneStageDocument(state.stage);
  }

function msg(t) { $('noticeText').textContent = t; }

function setTool(t) { state.tool = t; document.querySelectorAll('.tool').forEach(b => b.classList.toggle('active', b.dataset.tool === t)); editorDom.style.cursor = t === 'hand' ? 'grab' : 'crosshair'; if (t !== 'select' && state.selected) {
    state.selected = null;
    renderProps();
} draw(); }

document.querySelectorAll('.tool').forEach(b => b.onclick = () => setTool(b.dataset.tool));

// Allow the horizontal item/tool palette to be browsed with the mouse wheel or by dragging.
const toolStrip = $('tools');

if (toolStrip) {
    toolStrip.addEventListener('wheel', event => {
        const delta = Math.abs(event.deltaY) > Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (delta !== 0 && toolStrip.scrollWidth > toolStrip.clientWidth) {
            event.preventDefault();
            toolStrip.scrollLeft += delta;
        }
    }, { passive: false });
    // 左ボタンを押したまま左右へ動かすと横スクロール。クリックだけなら通常どおり選択。
    let paletteDrag = null, suppressPaletteClick = false;
    toolStrip.addEventListener('pointerdown', event => {
        if (event.pointerType === 'mouse' && event.button !== 0)
            return;
        paletteDrag = { id: event.pointerId, startX: event.clientX, startScroll: toolStrip.scrollLeft, moved: false };
        suppressPaletteClick = false;
    });
    window.addEventListener('pointermove', event => {
        if (!paletteDrag || event.pointerId !== paletteDrag.id)
            return;
        const dx = event.clientX - paletteDrag.startX;
        if (!paletteDrag.moved && Math.abs(dx) > 5) {
            paletteDrag.moved = true;
            toolStrip.classList.add('drag-scrolling');
        }
        if (paletteDrag.moved) {
            toolStrip.scrollLeft = paletteDrag.startScroll - dx;
            if (event.cancelable)
                event.preventDefault();
        }
    }, { passive: false });
    const finishPaletteDrag = event => {
        if (!paletteDrag || event.pointerId !== paletteDrag.id)
            return;
        suppressPaletteClick = paletteDrag.moved;
        paletteDrag = null;
        toolStrip.classList.remove('drag-scrolling');
    };
    window.addEventListener('pointerup', finishPaletteDrag);
    window.addEventListener('pointercancel', finishPaletteDrag);
    toolStrip.addEventListener('click', event => {
        if (suppressPaletteClick) {
            event.preventDefault();
            event.stopImmediatePropagation();
            suppressPaletteClick = false;
        }
    }, true);
}

function maxCam() { return Math.max(0, state.cols * CELL - state.editorViewportWidth); }

function visibleWorldHeight() { const style = getComputedStyle(wrap), py = parseFloat(style.paddingTop) || 0; return Math.max(1, (wrap.clientHeight - py * 2) / state.effectiveZoom); }

function maxCamY() { return Math.max(0, ROWS * CELL - visibleWorldHeight()); }

function focusStart() {
    const start = state.items.find(i => i.type === 'start');
    if (!start) {
        state.cam = 0;
        state.camY = 0;
        return;
    }
    // Keep the player in the upper-middle of the viewport and the starting floor visible.
    const playerCenterY = (start.y - 1) * CELL + 18;
    state.camY = Math.max(0, Math.min(maxCamY(), playerCenterY - visibleWorldHeight() * .42));
    state.cam = Math.max(0, Math.min(maxCam(), start.x * CELL - state.editorViewportWidth * .12));
}

function worldPos(e) { const r = editorDom.getBoundingClientRect(), sx = state.editorViewportWidth / Math.max(1, r.width), sy = (ROWS * CELL) / Math.max(1, r.height); return { x: Math.floor(((e.clientX - r.left) * sx + state.cam) / CELL), y: Math.floor(((e.clientY - r.top) * sy + state.camY) / CELL) }; }

function hit(x, y) { for (let i = state.items.length - 1; i >= 0; i--) {
    let a = state.items[i], d = dimensions(a);
    if (x >= a.x && x < a.x + d.w && y >= a.y && y < a.y + d.h)
        return a;
} return null; }

function choose(it) { state.selected = it; renderProps(); draw(); }

function renderProps() {
    $('selectionInfo').textContent = state.selected ? typeName(state.selected.type) + '（ID ' + state.selected.id + '）' : 'パーツが選択されていません';
    $('props').classList.toggle('hidden', !state.selected);
    if (state.selected) {
        $('propX').value = state.selected.x;
        $('propY').value = state.selected.y;
        $('propW').value = dimensions(state.selected).w;
        $('propH').value = dimensions(state.selected).h;
    }
    updateStats();
}

function updateStats() {
    const count = t => state.items.filter(i => i.type === t).length;
    const enemyCount = state.items.filter(item => getObjectSpec(item.type)?.runtimeKind === 'enemy').length;
    $('stats').innerHTML = `全パーツ：${state.items.length}<br>足場：${count('platform')}<br>石ブロック：${count('stone')}<br>鉄ブロック：${count('bossWall')}<br>敵：${enemyCount}<br>スタート：${count('start')} ／ ゴール：${count('goal')}`;
}

function clampItem(a) { let d = dimensions(a); a.x = Math.max(0, Math.min(state.cols - d.w, a.x)); a.y = Math.max(0, Math.min(ROWS - d.h, a.y)); }

function panTo(valueX, valueY = state.camY) { state.cameraTouched = true; state.cam = Math.max(0, Math.min(maxCam(), valueX)); state.camY = Math.max(0, Math.min(maxCamY(), valueY)); draw(); }

function handlePointerDown(e) {
    if (state.test)
        return;
    try {
        if (wrap.setPointerCapture && e.pointerId !== undefined)
            wrap.setPointerCapture(e.pointerId);
    }
    catch (_) { /* Pointer capture is unavailable in some embedded WebViews. */ }
    if (state.tool === 'hand') {
        state.pan = { startX: e.clientX, startY: e.clientY, startCam: state.cam, startCamY: state.camY };
        editorDom.style.cursor = 'grabbing';
        return;
    }
    const p = worldPos(e);
    if (p.x < 0 || p.x >= state.cols || p.y < 0 || p.y >= ROWS)
        return;
    if (state.tool === 'select') {
        const it = hit(p.x, p.y);
        if (it) {
            choose(it);
            snapshot();
            state.drag = { it, dx: p.x - it.x, dy: p.y - it.y };
            editorDom.style.cursor = 'grabbing';
        }
        else {
            choose(null);
            state.pan = { startX: e.clientX, startY: e.clientY, startCam: state.cam, startCamY: state.camY };
        }
        return;
    }
    if (state.tool === 'erase') {
        const it = hit(p.x, p.y);
        if (it) {
            snapshot();
            state.items = state.items.filter(a => a !== it);
            if (state.selected === it)
                choose(null);
            else
                draw();
            msg(typeName(it.type) + 'を削除しました');
        }
        return;
    }
    snapshot();
    if (state.tool === 'start' || state.tool === 'goal')
        state.items = state.items.filter(a => a.type !== state.tool);
    const obj = createStageObject(state.tool, state.nextId++, p.x, p.y);
    clampItem(obj);
    state.items.push(obj);
    choose(obj);
    msg(typeName(state.tool) + 'を配置しました');
}

function handlePointerMove(e) {
    if (state.drag) {
        const p = worldPos(e);
        state.drag.it.x = p.x - state.drag.dx;
        state.drag.it.y = p.y - state.drag.dy;
        clampItem(state.drag.it);
        renderProps();
        draw();
        return;
    }
    if (state.pan) {
        const r = editorDom.getBoundingClientRect(), scaleX = state.editorViewportWidth / Math.max(1, r.width), scaleY = (ROWS * CELL) / Math.max(1, r.height);
        panTo(state.pan.startCam - (e.clientX - state.pan.startX) * scaleX, state.pan.startCamY - (e.clientY - state.pan.startY) * scaleY);
    }
}

wrap.addEventListener('pointerdown', handlePointerDown);

wrap.addEventListener('pointermove', handlePointerMove);

function finishPointer() { state.drag = null; state.pan = null; editorDom.style.cursor = state.tool === 'hand' ? 'grab' : 'crosshair'; }

wrap.addEventListener('pointerup', finishPointer);

wrap.addEventListener('pointercancel', finishPointer);

$('applyProps').onclick = () => { if (!state.selected)
    return; snapshot(); state.selected.x = +$('propX').value || 0; state.selected.y = +$('propY').value || 0; if (getObjectSpec(state.selected.type)?.resizable) {
    state.selected.w = Math.max(1, +$('propW').value || 1);
    state.selected.h = Math.max(1, +$('propH').value || 1);
} clampItem(state.selected); renderProps(); draw(); msg('パーツの設定を更新しました'); };

function removeSelected() { if (!state.selected)
    return; snapshot(); state.items = state.items.filter(a => a !== state.selected); choose(null); msg('パーツを削除しました'); }

$('deleteSelected').onclick = removeSelected;

$('resizeBtn').onclick = () => { const n = Math.max(30, Math.min(150, +$('worldWidth').value || 75)); snapshot(); state.cols = n; $('worldWidth').value = n; state.items.forEach(clampItem); state.cam = Math.min(state.cam, maxCam()); draw(); updateStats(); msg('ステージの横幅を変更しました'); };

$('zoom').onchange = () => draw();

$('gridToggle').onchange = () => draw();

  const { draw } = createEditorRenderer({
    state, $, wrap, editorDom, CELL, ROWS, dragonBossSprite, dimensions, updateStats,
    maxCam, maxCamY, visibleWorldHeight, msg
  });

  $('undoBtn').onclick = undo;
  $('redoBtn').onclick = redo;

  $('newBtn').onclick = () => {
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:rgba(10,20,35,.62);display:flex;align-items:center;justify-content:center;padding:20px;';
    const panel = document.createElement('div');
    panel.style.cssText = 'width:min(340px,100%);background:#fff;color:#17324a;border-radius:14px;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.3);font:14px/1.6 system-ui,sans-serif;';
    const heading = document.createElement('div');
    heading.textContent = '新規ステージ';
    heading.style.cssText = 'font-size:18px;font-weight:700;margin-bottom:8px;';
    const message = document.createElement('div');
    message.textContent = '現在のステージを初期状態に戻します。未保存の変更は失われます。';
    message.style.marginBottom = '18px';
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;justify-content:flex-end;gap:8px;';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.textContent = 'キャンセル';
    cancel.style.cssText = 'border:1px solid #b8c6d4;background:#f4f7fa;color:#17324a;border-radius:8px;padding:9px 13px;cursor:pointer;';
    const create = document.createElement('button');
    create.type = 'button';
    create.textContent = '新規作成';
    create.style.cssText = 'border:0;background:#2563eb;color:white;border-radius:8px;padding:9px 15px;font-weight:700;cursor:pointer;';
    const close = () => overlay.remove();
    cancel.onclick = close;
    create.onclick = () => {
      close();
      snapshot();
      applyDocument(defaultStage);
      msg('新しいステージを作成しました');
    };
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    actions.append(cancel, create);
    panel.append(heading, message, actions);
    overlay.appendChild(panel);
    document.body.appendChild(overlay);
  };

  $('stageName').addEventListener('change', () => {
    const nextName = String($('stageName').value || '無題のステージ').trim().slice(0, 40) || '無題のステージ';
    if (nextName === state.stage.name) return;
    snapshot();
    state.stage.name = nextName;
    $('stageName').value = nextName;
    msg('ステージ名を変更しました');
  });

  syncHistoryButtons();
  return {
    draw, choose, snapshot, msg, setTool, updateStats, clampItem, focusStart,
    dimensions, typeName, exportData, applyDocument,
    handlePointerDown, handlePointerMove, finishPointer,
    get canUndo() { return history.canUndo; },
    get canRedo() { return history.canRedo; }
  };
}
