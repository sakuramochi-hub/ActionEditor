/** DOM renderer for the stage editor. */
export function createEditorRenderer(dependencies) {
  const { state, $, wrap, editorDom, CELL, ROWS, dragonBossSprite, dimensions, updateStats, maxCam, maxCamY, visibleWorldHeight, msg } = dependencies;

  function addEditorShape(parent,x,y,w,h,background,extra={}) {
    const el = document.createElement('div');
    el.className = 'editor-shape';
    el.style.left = x + 'px';
    el.style.top = y + 'px';
    el.style.width = Math.max(0,w) + 'px';
    el.style.height = Math.max(0,h) + 'px';
    if (background) el.style.background = background;
    for (const [key,value] of Object.entries(extra)) el.style[key] = value;
    parent.appendChild(el);
    return el;
  }

function draw() {
    try {
        const compactLandscape = window.matchMedia ? window.matchMedia('(orientation:landscape) and (max-height:520px)').matches : false;
        // Keep object size readable; pan around the world instead of shrinking the whole stage.
        const requested = $('zoom').value === 'auto' ? (compactLandscape ? .8 : 1) : (+$('zoom').value || 1);
        state.effectiveZoom = requested;
        const style = getComputedStyle(wrap), px = parseFloat(style.paddingLeft) || 0, py = parseFloat(style.paddingTop) || 0;
        const cssW = Math.max(120, wrap.clientWidth - px * 2), availableH = Math.max(80, wrap.clientHeight - py * 2);
        const logicalW = Math.max(1, Math.floor(cssW / state.effectiveZoom));
        state.editorViewportWidth = logicalW;
        const boardCssH = ROWS * CELL * state.effectiveZoom;
        editorDom.style.width = cssW + 'px';
        editorDom.style.height = boardCssH + 'px';
        editorDom.style.marginTop = boardCssH < availableH ? ((availableH - boardCssH) / 2) + 'px' : '0px';
        state.cam = Math.max(0, Math.min(maxCam(), state.cam));
        state.camY = Math.max(0, Math.min(maxCamY(), state.camY));
        // Rebuild using ordinary HTML elements. This avoids SVG innerHTML and hidden-canvas
        // rendering dependencies in older or embedded WebViews.
        while (editorDom.firstChild)
            editorDom.removeChild(editorDom.firstChild);
        const world = document.createElement('div');
        world.className = 'editor-world';
        world.style.width = (state.cols * CELL) + 'px';
        world.style.height = (ROWS * CELL) + 'px';
        world.style.transform = `translate3d(${-state.cam * state.effectiveZoom}px,${-state.camY * state.effectiveZoom}px,0) scale(${state.effectiveZoom})`;
        editorDom.appendChild(world);
        // A quiet, distant skyline leaves most of the editor view open as sky.
        for (let i = -1; i < Math.ceil(state.cols * CELL / 260) + 1; i++) {
            const seed = Math.abs(Math.sin(i * 41.73 + 8.2)) * 10000, base = 480, x = i * 260, w = 150 + (seed % 75), h = 72 + (seed * 1.19 % 108), top = base - h;
            addEditorShape(world, x, top, w, h, '#647f98', { opacity: '.58', borderTop: '4px solid #8ba0b2' });
            addEditorShape(world, x + w * .72, top + 5, w * .28, h - 5, '#526c85', { opacity: '.5' });
            addEditorShape(world, x + w * .4, top - 12, 10, 12, '#647f98', { opacity: '.58' });
            if (i % 2 === 0) {
                addEditorShape(world, x + 24, top + 28, 8, 9, 'rgba(255,224,164,.68)');
                addEditorShape(world, x + w - 35, top + 54, 8, 9, 'rgba(255,224,164,.58)');
            }
        } // Base terrain.
        addEditorShape(world, 0, 12 * CELL, state.cols * CELL, 2 * CELL, '#c4e8b7');
        // Grid behind objects.
        if ($('gridToggle').checked) {
            const grid = document.createElement('div');
            grid.className = 'editor-shape';
            grid.style.left = '0';
            grid.style.top = '0';
            grid.style.width = (state.cols * CELL) + 'px';
            grid.style.height = (ROWS * CELL) + 'px';
            grid.style.backgroundImage = 'linear-gradient(to right,rgba(255,255,255,.22) 1px,transparent 1px),linear-gradient(to bottom,rgba(255,255,255,.22) 1px,transparent 1px)';
            grid.style.backgroundSize = CELL + 'px ' + CELL + 'px';
            world.appendChild(grid);
        }
        state.items.forEach(a => {
            const x = a.x * CELL, y = a.y * CELL, d = dimensions(a), w = d.w * CELL, h = d.h * CELL;
            if (x + w < state.cam - 20 || x > state.cam + logicalW + 20 || y + h < state.camY - 20 || y > state.camY + visibleWorldHeight() + 20)
                return;
            if (a.type === 'platform') {
                addEditorShape(world, x, y, w, h, '#78553d');
                addEditorShape(world, x, y, w, 9, '#57a65b');
                for (let xx = x + 10; xx < x + w; xx += 34)
                    addEditorShape(world, xx, y + 17, 18, 5, '#9a7656');
            }
            if (a.type === 'stone') {
                addEditorShape(world, x, y, w, h, '#858e9e', { border: '4px solid #d0d6df' });
                addEditorShape(world, x + 10, y + 17, Math.min(8, Math.max(0, w - 10)), 5, '#747d8b');
            }
            if (a.type === 'iceBlock') {
                addEditorShape(world, x, y, w, h, '#8fe7f4', { border: '3px solid #d9fbff', boxShadow: 'inset 0 0 0 3px #58bfd7' });
                addEditorShape(world, x + 7, y + 7, Math.max(4, w - 14), 4, '#efffff');
                addEditorShape(world, x + Math.max(5, w * .58), y + 15, 4, Math.max(4, h - 22), '#b9f5ff');
            }
            if (a.type === 'bossWall') {
                addEditorShape(world, x, y, w, h, '#34495b', { border: '3px solid #1e2d3a', backgroundImage: 'repeating-linear-gradient(90deg,transparent 0 35px,rgba(15,29,42,.9) 35px 40px),repeating-linear-gradient(0deg,transparent 0 35px,rgba(15,29,42,.9) 35px 40px)' });
                addEditorShape(world, x + 3, y + 4, w - 6, 3, '#829aa9');
                for (let yy = y + 10; yy < y + h; yy += 40)
                    for (let xx = x + 8; xx < x + w; xx += 40)
                        addEditorShape(world, xx, yy, 5, 5, '#b2c3cb', { borderRadius: '50%', boxShadow: '0 0 3px #b2c3cb' });
            }
            if (a.type === 'beetle') {
                addEditorShape(world, x + 2, y + 12, 36, 24, '#a6c96a', { borderRadius: '50%', border: '1px solid #78964d' });
                addEditorShape(world, x + 13, y + 21, 3, 3, '#34452f', { borderRadius: '50%' });
                addEditorShape(world, x + 24, y + 21, 3, 3, '#34452f', { borderRadius: '50%' });
            }
            if (a.type === 'enemySlime') {
                addEditorShape(world, x + 2, y + 12, 36, 24, '#252a33', { borderRadius: '50%', border: '2px solid #10141b' });
                addEditorShape(world, x + 13, y + 21, 3, 3, '#e1e6eb', { borderRadius: '50%' });
                addEditorShape(world, x + 24, y + 21, 3, 3, '#e1e6eb', { borderRadius: '50%' });
            }
            if (a.type === 'rabbit') {
                addEditorShape(world, x + 5, y + 7, 30, 30, '#f2f4ef', { borderRadius: '50%', border: '1px solid #879794' });
                addEditorShape(world, x + 9, y - 2, 9, 17, '#f2f4ef', { borderRadius: '50%', border: '1px solid #879794' });
                addEditorShape(world, x + 22, y - 2, 9, 17, '#f2f4ef', { borderRadius: '50%', border: '1px solid #879794' });
                addEditorShape(world, x + 12, y + 1, 3, 10, '#e7a4ad', { borderRadius: '50%' });
                addEditorShape(world, x + 25, y + 1, 3, 10, '#e7a4ad', { borderRadius: '50%' });
                addEditorShape(world, x + 13, y + 19, 3, 4, '#34414a', { borderRadius: '50%' });
                addEditorShape(world, x + 24, y + 19, 3, 4, '#34414a', { borderRadius: '50%' });
                addEditorShape(world, x + 18, y + 25, 4, 3, '#d77f91', { borderRadius: '50%' });
                addEditorShape(world, x + 34, y + 26, 6, 6, '#f2f4ef', { borderRadius: '50%', border: '1px solid #879794' });
            }
            if (a.type === 'archer') {
                addEditorShape(world, x + 4, y + 3, 32, 34, '#dfe9df', { clipPath: 'polygon(7% 100%,7% 42%,12% 22%,27% 8%,50% 2%,73% 8%,88% 22%,93% 42%,93% 100%,77% 84%,61% 100%,45% 84%,29% 100%,15% 84%)', border: '1px solid #879794' });
                addEditorShape(world, x + 7, y + 2, 25, 13, '#6d8a70', { borderRadius: '50% 50% 35% 35%', border: '1px solid #536d59' });
                addEditorShape(world, x + 13, y + 17, 3, 5, '#34414a', { borderRadius: '50%' });
                addEditorShape(world, x + 23, y + 17, 3, 5, '#34414a', { borderRadius: '50%' });
                addEditorShape(world, x + 1, y + 12, 7, 23, '#9a7950', { borderRadius: '50%', border: '1px solid #765b3d' });
            }
            if (a.type === 'witch') {
                addEditorShape(world, x + 4, y + 3, 32, 34, '#e8e1ef', { clipPath: 'polygon(7% 100%,7% 42%,12% 22%,27% 8%,50% 2%,73% 8%,88% 22%,93% 42%,93% 100%,77% 84%,61% 100%,45% 84%,29% 100%,15% 84%)', border: '1px solid #879794' });
                addEditorShape(world, x + 3, y + 3, 33, 8, '#67577c', { borderRadius: '50%', border: '1px solid #51445f' });
                addEditorShape(world, x + 14, y - 8, 16, 15, '#67577c', { clipPath: 'polygon(0 100%,45% 0,100% 100%)', border: '1px solid #51445f' });
                addEditorShape(world, x + 13, y + 17, 3, 5, '#34414a', { borderRadius: '50%' });
                addEditorShape(world, x + 23, y + 17, 3, 5, '#34414a', { borderRadius: '50%' });
                addEditorShape(world, x + 32, y + 23, 7, 7, '#ff9b55', { borderRadius: '50%', boxShadow: '0 0 7px #ff9b55' });
            }
            if (a.type === 'star') {
                addEditorShape(world, x + 8, y + 5, 24, 30, '#ffd84a', { clipPath: 'polygon(50% 0,62% 34%,100% 36%,71% 59%,82% 100%,50% 76%,18% 100%,29% 59%,0 36%,38% 34%)', filter: 'drop-shadow(0 0 6px #fff0a0)' });
            }
            if (a.type === 'nurse') {
                addEditorShape(world, x + 2, y + 13, 36, 25, '#f28fbd', { borderRadius: '50% 50% 45% 45%', border: '2px solid #bd5d91', boxShadow: '0 0 8px #ff9bc9' });
                addEditorShape(world, x + 12, y + 22, 3, 4, '#57334a', { borderRadius: '50%' });
                addEditorShape(world, x + 25, y + 22, 3, 4, '#57334a', { borderRadius: '50%' });
                addEditorShape(world, x + 17, y + 28, 6, 2, '#bd5d91', { borderRadius: '50%' });
                addEditorShape(world, x + 9, y + 5, 22, 11, '#fff', { border: '1px solid #d7dce5', borderRadius: '4px 4px 2px 2px' });
                addEditorShape(world, x + 18, y + 5, 4, 9, '#ed5b91');
                addEditorShape(world, x + 15, y + 8, 10, 3, '#ed5b91');
            }
            if (a.type === 'mage') {
                addEditorShape(world, x + 5, y + 12, 30, 26, '#11101b', { clipPath: 'polygon(38% 0,62% 0,88% 16%,100% 84%,65% 88%,50% 100%,35% 88%,0 84%,12% 16%)', border: '2px solid #05050b', boxShadow: '0 0 10px #9b83e8' });
                addEditorShape(world, x + 3, y + 3, 34, 20, '#080711', { clipPath: 'polygon(4% 70%,12% 15%,50% 0,88% 15%,96% 70%,75% 48%,50% 42%,25% 48%)', border: '1px solid #39334f' });
                addEditorShape(world, x + 13, y + 19, 4, 4, '#c4adff', { borderRadius: '50%', boxShadow: '0 0 6px #b9a5ff' });
                addEditorShape(world, x + 23, y + 19, 4, 4, '#c4adff', { borderRadius: '50%', boxShadow: '0 0 6px #b9a5ff' });
                addEditorShape(world, x + 8, y + 35, 24, 2, '#76659d', { borderRadius: '50%' });
            }
            if (a.type === 'wisp') {
                addEditorShape(world, x + 4, y + 3, 32, 34, '#f5f6f1', { clipPath: 'polygon(7% 100%,7% 42%,12% 22%,27% 8%,50% 2%,73% 8%,88% 22%,93% 42%,93% 100%,77% 84%,61% 100%,45% 84%,29% 100%,15% 84%)', border: '1px solid #98a4a1', filter: 'drop-shadow(0 2px 1px #273a4430)' });
                addEditorShape(world, x + 13, y + 16, 3, 6, '#34414a', { borderRadius: '50%' });
                addEditorShape(world, x + 24, y + 16, 3, 6, '#34414a', { borderRadius: '50%' });
            }
            if (a.type === 'bat') {
                addEditorShape(world, x + 1, y + 9, 20, 19, '#252a33', { clipPath: 'polygon(100% 12%,72% 22%,62% 0,48% 31%,31% 10%,25% 48%,0 12%,12% 78%,35% 61%,50% 100%,65% 61%,88% 78%)', border: '2px solid #10141b' });
                addEditorShape(world, x + 19, y + 9, 20, 19, '#252a33', { clipPath: 'polygon(0 12%,28% 22%,38% 0,52% 31%,69% 10%,75% 48%,100% 12%,88% 78%,65% 61%,50% 100%,35% 61%,12% 78%)', border: '2px solid #10141b' });
                addEditorShape(world, x + 16, y + 10, 9, 20, '#151922', { clipPath: 'polygon(0 10%,35% 0,50% 25%,65% 0,100% 10%,88% 100%,12% 100%)' });
                addEditorShape(world, x + 15, y + 16, 2, 2, '#ff7075', { borderRadius: '50%' });
            }
            if (a.type === 'bird') {
                addEditorShape(world, x + 3, y + 11, 29, 21, '#d84f54', { borderRadius: '55% 50% 45% 55%' });
                addEditorShape(world, x + 9, y + 5, 17, 14, '#f17864', { borderRadius: '50%' });
                addEditorShape(world, x + 29, y + 15, 10, 7, '#ffcf74', { clipPath: 'polygon(0 0,100% 50%,0 100%)' });
                addEditorShape(world, x + 24, y + 11, 4, 4, '#fff1cf', { borderRadius: '50%' });
                addEditorShape(world, x + 26, y + 12, 2, 2, '#372c42', { borderRadius: '50%' });
            }
            if (a.type === 'drone') {
                addEditorShape(world, x + 8, y + 6, 24, 24, '#aab6ba', { clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', border: '2px solid #435660' });
                addEditorShape(world, x + 16, y + 14, 8, 8, '#8df2e7', { borderRadius: '50%', boxShadow: '0 0 7px #63e3df' });
            }
            if (a.type === 'redDrone') {
                addEditorShape(world, x + 4, y + 7, 32, 26, '#d8434d', { clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', border: '2px solid #742936', boxShadow: '0 0 9px #f45b5b' });
                addEditorShape(world, x + 15, y + 14, 10, 9, '#ffc2a0', { borderRadius: '50%' });
                addEditorShape(world, x + 1, y + 17, 5, 5, '#ff9b65', { borderRadius: '50%' });
                addEditorShape(world, x + 34, y + 17, 5, 5, '#ff9b65', { borderRadius: '50%' });
            }
            if (a.type === 'bigDrone') {
                addEditorShape(world, x + 5, y + 5, w - 10, h - 10, '#687783', { clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', border: '4px solid #303e4a', boxShadow: 'inset 0 0 0 4px #a9bac3' });
                addEditorShape(world, x + 24, y + 24, 32, 32, '#ef535b', { clipPath: 'polygon(50% 0,100% 50%,50% 100%,0 50%)', border: '3px solid #421e32' });
                addEditorShape(world, x + 35, y + 35, 10, 10, '#ffe377', { borderRadius: '50%', boxShadow: '0 0 9px #ffcc56' });
                addEditorShape(world, x + 12, y + 34, 13, 9, '#dce5e8', { borderRadius: '4px' });
                addEditorShape(world, x + 55, y + 34, 13, 9, '#dce5e8', { borderRadius: '4px' });
            }
            if (a.type === 'armorBoss') {
                addEditorShape(world, x + 83, y + 45, 32, 61, '#344b61', { border: '3px solid #1e3448', clipPath: 'polygon(18% 0,76% 0,100% 18%,100% 83%,62% 100%,0 83%,0 16%)' });
                addEditorShape(world, x + 96, y + 60, 14, 35, '#7891a5', { border: '2px solid #253e53' });
                addEditorShape(world, x + 88, y + 61, 4, 25, '#dbe6e9');
                addEditorShape(world, x + 103, y + 94, 8, 12, '#c49a55');
                addEditorShape(world, x + 45, y + 104, 23, 36, '#5b7790', { border: '3px solid #20374c', clipPath: 'polygon(0 0,100% 6%,86% 100%,10% 100%)' });
                addEditorShape(world, x + 68, y + 107, 23, 34, '#425f78', { border: '3px solid #20374c', clipPath: 'polygon(12% 0,100% 0,100% 100%,0 100%)' });
                addEditorShape(world, x + 30, y + 137, 42, 13, '#344b61', { border: '3px solid #1e3448', clipPath: 'polygon(14% 0,100% 0,88% 80%,75% 100%,0 100%,0 38%)' });
                addEditorShape(world, x + 64, y + 137, 39, 13, '#344b61', { border: '3px solid #1e3448', clipPath: 'polygon(0 0,92% 0,100% 60%,82% 100%,0 100%)' });
                addEditorShape(world, x + 40, y + 59, 47, 51, '#5f7b93', { border: '3px solid #20374c', clipPath: 'polygon(7% 0,85% 0,100% 44%,83% 100%,24% 91%,0 42%)' });
                addEditorShape(world, x + 55, y + 72, 24, 27, '#c29e5d', { border: '3px solid #57472e', borderRadius: '3px', boxShadow: 'inset 0 0 0 4px #f2d88d' });
                addEditorShape(world, x + 29, y + 63, 31, 27, '#71899d', { border: '3px solid #20374c', clipPath: 'polygon(18% 0,100% 15%,78% 100%,0 74%)' });
                addEditorShape(world, x + 5, y + 68, 40, 20, '#506b83', { border: '3px solid #20374c', clipPath: 'polygon(12% 0,82% 0,100% 28%,100% 72%,82% 100%,12% 100%,0 78%,0 22%)' });
                addEditorShape(world, x + 0, y + 69, 14, 18, '#71899d', { border: '3px solid #20374c', clipPath: 'polygon(0 12%,75% 0,100% 18%,100% 82%,75% 100%,0 88%)' });
                addEditorShape(world, x + 1, y + 73, 5, 10, '#263b50', { borderRadius: '2px' });
                addEditorShape(world, x + 2, y + 75, 3, 6, '#70c6d0', { borderRadius: '50%' });
                addEditorShape(world, x + 17, y + 69, 4, 18, '#d2af67', { borderRadius: '2px' });
                addEditorShape(world, x + 24, y + 71, 14, 3, '#d1dee3', { borderRadius: '3px' });
                addEditorShape(world, x + 25, y + 13, 62, 47, '#748da2', { border: '4px solid #20374c', clipPath: 'polygon(15% 13%,57% 0,85% 8%,100% 33%,94% 77%,70% 100%,33% 90%,12% 73%,0 44%)' });
                addEditorShape(world, x + 28, y + 27, 39, 17, '#70c6d0', { border: '3px solid #20374c', clipPath: 'polygon(0 16%,100% 0,92% 100%,5% 100%)' });
                addEditorShape(world, x + 17, y + 29, 13, 13, '#e0ba6d', { border: '3px solid #715b35', clipPath: 'polygon(0 20%,100% 0,100% 100%,12% 100%)' });
                addEditorShape(world, x + 68, y + 13, 25, 25, '#aebdc5', { border: '4px solid #20374c', borderRadius: '50%' });
                addEditorShape(world, x + 74, y + 19, 14, 14, '#263b50', { border: '2px solid #15283a', borderRadius: '50%' });
                addEditorShape(world, x + 84, y + 20, 17, 7, '#d2af67', { clipPath: 'polygon(0 25%,100% 0,73% 100%,0 90%)' });
            }
            if (a.type === 'dragonBoss') {
                addEditorShape(world, x, y, w, h, 'transparent', { backgroundImage: `url(\"${dragonBossSprite.src}\")`, backgroundSize: 'contain', backgroundRepeat: 'no-repeat', backgroundPosition: 'center' });
            }
            if (a.type === 'boss') {
                addEditorShape(world, x + 5, y + 5, w - 10, h - 10, '#1c2d3b', { border: '5px solid #101e29', clipPath: 'polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%)' });
                addEditorShape(world, x + 17, y + 17, w - 34, h - 34, '#617b8d', { border: '4px solid #293d4d', clipPath: 'polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%)' });
                addEditorShape(world, x + 28, y + 28, w - 56, h - 56, '#344b5e', { clipPath: 'polygon(25% 0,75% 0,100% 25%,100% 75%,75% 100%,25% 100%,0 75%,0 25%)' });
                addEditorShape(world, x + w / 2 - 25, y + h / 2 - 25, 50, 50, '#d74858', { border: '4px solid #ff9c70', borderRadius: '50%', boxShadow: '0 0 18px #ff536b' });
                addEditorShape(world, x + w / 2 - 13, y + h / 2 - 13, 26, 26, '#ffe38a', { borderRadius: '50%', boxShadow: '0 0 12px #ffe38a' });
                addEditorShape(world, x + 31, y + 31, 13, 6, '#8ce8ef', { boxShadow: '0 0 7px #8ce8ef' });
                addEditorShape(world, x + w - 44, y + 31, 13, 6, '#8ce8ef', { boxShadow: '0 0 7px #8ce8ef' });
                addEditorShape(world, x + 31, y + h - 37, 13, 6, '#8ce8ef', { boxShadow: '0 0 7px #8ce8ef' });
                addEditorShape(world, x + w - 44, y + h - 37, 13, 6, '#8ce8ef', { boxShadow: '0 0 7px #8ce8ef' });
            }
            if (a.type === 'bossDoor') {
                addEditorShape(world, x + 5, y + 7, w - 10, h - 7, '#28354d', { border: '5px solid #394962', borderRadius: '34px 34px 0 0' });
                addEditorShape(world, x + 12, y + 18, w - 24, h - 18, 'linear-gradient(180deg,#8fe6ee,#7962ce 70%,#252c59)', { borderRadius: '26px 26px 0 0', boxShadow: '0 0 18px #61d9ef' });
                addEditorShape(world, x + 22, y + 31, w - 44, h - 42, 'rgba(245,255,255,.38)', { borderRadius: '50%' });
            }
            if (a.type === 'start') {
                addEditorShape(world, x + 8, y + 5, 5, h - 5, '#f4e3a0');
                const flag = addEditorShape(world, x + 13, y + 5, 24, 18, '#e45e59', { clipPath: 'polygon(0 0,100% 50%,0 100%)' });
            }
            if (a.type === 'goal') {
                addEditorShape(world, x, y, w, h, '#66506e');
                addEditorShape(world, x + 8, y + 12, w - 16, h - 12, '#f5d77b');
                addEditorShape(world, x + 24, y + 27, 12, h - 27, '#a97b45');
            }
            if (a === state.selected) {
                addEditorShape(world, x + 2, y + 2, Math.max(0, w - 4), Math.max(0, h - 4), 'transparent', { border: '3px solid #ffe36c' });
            }
        });
        updateStats();
        state.editorBooted = true;
    }
    catch (error) {
        console.error('Stage editor render failed:', error);
        editorDom.textContent = 'ステージの描画に失敗しました。ページを再読み込みしてください。';
        editorDom.style.display = 'flex';
        editorDom.style.alignItems = 'center';
        editorDom.style.justifyContent = 'center';
        editorDom.style.color = '#17324a';
        editorDom.style.fontWeight = '700';
        msg('描画エラー：' + (error && error.message ? error.message : '原因不明'));
    }
}

  return { draw };
}
