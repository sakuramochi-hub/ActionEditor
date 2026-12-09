/** Collision, solid geometry and character movement primitives. */
export function createGamePhysics(dependencies) {
  const { state, CELL, GAME_H } = dependencies;

function gameOverlap(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }

function gameSolids() { const solids = state.gamePlatforms.map(s => ({ x: s[0], y: s[1], w: s[2], h: s[3], type: 'platform' })); for (const b of state.gameBlocks)
    if (!b.broken)
        for (let y = b.y; y < b.y + b.h; y += CELL)
            for (let x = b.x; x < b.x + b.w; x += CELL)
                solids.push({ x, y, w: Math.min(CELL, b.x + b.w - x), h: Math.min(CELL, b.y + b.h - y), type: b.type }); return solids; }

function hasClearLandingTop(p, s, solids = gameSolids()) { const left = Math.max(p.x, s.x), right = Math.min(p.x + p.w, s.x + s.w); if (right <= left)
    return false; return !solids.some(o => o !== s && o.y < s.y && o.y + o.h >= s.y && o.x < right && o.x + o.w > left); }

function resolvePlayerHorizontal(p, previousX, intent, solids) {
    for (const s of solids) {
        if (p.y >= s.y + s.h || p.y + p.h <= s.y || !gameOverlap(p, s))
            continue;
        if (intent > 0 && previousX + p.w <= s.x) {
            p.x = s.x - p.w;
            p.vx = 0;
        }
        else if (intent < 0 && previousX >= s.x + s.w) {
            p.x = s.x + s.w;
            p.vx = 0;
        }
    }
}

function resolvePlayerVertical(p, previousY, horizontalIntent, solids) {
    const previousBottom = previousY + p.h;
    for (const s of solids) {
        if (!gameOverlap(p, s))
            continue;
        if (p.vy >= 0 && previousBottom <= s.y && hasClearLandingTop(p, s, solids)) {
            p.y = s.y - p.h;
            p.vy = 0;
            p.onGround = true;
        }
        else if (p.vy < 0 && previousY >= s.y + s.h) {
            p.y = s.y + s.h;
            p.vy = 0;
        }
        else if (horizontalIntent > 0) {
            p.x = s.x - p.w;
            p.vx = 0;
        }
        else if (horizontalIntent < 0) {
            p.x = s.x + s.w;
            p.vx = 0;
        }
        else if (p.x + p.w / 2 <= s.x + s.w / 2)
            p.x = s.x - p.w;
        else
            p.x = s.x + s.w;
    }
}

function findFreePosition(rect, solids, maxDistance = 128) {
    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
    const origin = { x: clamp(rect.x, 0, state.gameWorldW - rect.w), y: clamp(rect.y, 0, GAME_H - rect.h), w: rect.w, h: rect.h };
    if (!solids.some(s => gameOverlap(origin, s)))
        return origin;
    // Search outward in small steps so possession only nudges the actor as far as necessary.
    for (let r = 4; r <= Math.min(maxDistance, 160); r += 4) {
        const count = Math.max(8, Math.ceil(2 * Math.PI * r / 8));
        for (let i = 0; i < count; i++) {
            const a = 2 * Math.PI * i / count, candidate = { x: clamp(origin.x + Math.cos(a) * r, 0, state.gameWorldW - origin.w), y: clamp(origin.y + Math.sin(a) * r, 0, GAME_H - origin.h), w: origin.w, h: origin.h };
            if (!solids.some(s => gameOverlap(candidate, s)))
                return candidate;
        }
    }
    // If a blocked corridor needs a larger displacement, search nearby editor cells efficiently.
    const step = typeof CELL === 'number' ? CELL : 40, maxRing = Math.ceil(Math.min(maxDistance, Math.max(state.gameWorldW, GAME_H)) / step);
    for (let ring = 1; ring <= maxRing; ring++) {
        const candidates = [];
        for (let gx = -ring; gx <= ring; gx++)
            for (let gy = -ring; gy <= ring; gy++)
                if (Math.max(Math.abs(gx), Math.abs(gy)) === ring) {
                    const candidate = { x: clamp(origin.x + gx * step, 0, state.gameWorldW - origin.w), y: clamp(origin.y + gy * step, 0, GAME_H - origin.h), w: origin.w, h: origin.h };
                    if (!solids.some(s => gameOverlap(candidate, s)))
                        candidates.push(candidate);
                }
        candidates.sort((a, b) => Math.hypot(a.x - origin.x, a.y - origin.y) - Math.hypot(b.x - origin.x, b.y - origin.y));
        if (candidates.length)
            return candidates[0];
    }
    return origin;
}

function moveEnemyAgainstSolids(e, dx, dy, solids) {
    const clear = findFreePosition(e, solids, 96);
    e.x = clear.x;
    e.y = clear.y;
    const startX = e.x, startY = e.y;
    let blockedX = false, blockedY = false;
    const rawX = e.x + dx;
    e.x = Math.max(0, Math.min(state.gameWorldW - e.w, rawX));
    if (e.x !== rawX)
        blockedX = true;
    for (const s of solids)
        if (gameOverlap(e, s)) {
            e.x = dx > 0 ? s.x - e.w : s.x + s.w;
            blockedX = true;
        }
    e.x = Math.max(0, Math.min(state.gameWorldW - e.w, e.x));
    const rawY = e.y + dy, maxY = GAME_H + 100;
    e.y = Math.max(0, Math.min(maxY, rawY));
    for (const s of solids)
        if (gameOverlap(e, s)) {
            e.y = dy > 0 ? s.y - e.h : s.y + s.h;
            blockedY = true;
        }
    e.y = Math.max(0, Math.min(GAME_H - e.h, e.y));
    // A blocked patrol can still slide on its free axis; avoid leaving any residual overlap.
    if (solids.some(s => gameOverlap(e, s))) {
        e.x = startX;
        e.y = startY;
    }
    return { blockedX, blockedY };
}

  return {
    gameOverlap, gameSolids, hasClearLandingTop, resolvePlayerHorizontal,
    resolvePlayerVertical, findFreePosition, moveEnemyAgainstSolids
  };
}
