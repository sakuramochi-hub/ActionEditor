import { getObjectName as typeName } from '../core/object-catalog.js';

/** Possession, contact damage and combat actions. */
export function createGameCombat(dependencies) {
  const { state, CELL, GAME_H, physics } = dependencies;
  const { gameOverlap, gameSolids, findFreePosition } = physics;

function gameSay(t) { state.gameMessage = t; state.gameHintTimer = 150; }

function isWispInsideStone(p) { return !!p && p.form === 'wisp' && state.gameBlocks.some(b => b.type === 'stone' && !b.broken && gameOverlap(p, b) && p.y + p.h > b.y + 6); }

function possessGame() {
    if (!state.test || !state.gamePlayer || state.gameWon)
        return;
    if (state.gamePossessed) {
        if (isWispInsideStone(state.gamePlayer)) {
            gameSay('石ブロックの中では憑依を解除できない');
            return;
        }
        const released = state.gamePossessed, solids = gameSolids();
        // Commit the controlled position first, then reset the patrol origin so AI cannot snap back.
        released.x = state.gamePlayer.x + (state.gamePlayer.w - released.w) / 2;
        released.y = state.gamePlayer.y + (state.gamePlayer.h - released.h) / 2;
        const enemySafe = findFreePosition(released, solids, Math.max(state.gameWorldW, GAME_H));
        released.x = enemySafe.x;
        released.y = enemySafe.y;
        released.homeX = released.x;
        released.homeY = released.y;
        released.phase = 0;
        released.range = [Math.max(0, released.x - 70), Math.min(state.gameWorldW - released.w, released.x + 70)];
        state.gamePossessed = null;
        state.gamePlayer.form = 'human';
        state.gamePlayer.w = 30;
        state.gamePlayer.h = 46;
        state.gamePlayer.invuln = Math.max(state.gamePlayer.invuln || 0, 60);
        const playerSafe = findFreePosition(state.gamePlayer, solids, Math.max(state.gameWorldW, GAME_H));
        state.gamePlayer.x = playerSafe.x;
        state.gamePlayer.y = playerSafe.y;
        state.gamePlayer.vx = state.gamePlayer.vy = 0;
        gameSay('旅人に戻った！');
        return;
    }
    let nurseTarget = null, nurseDist = 90, sleepingNurseNearby = false;
    for (const n of state.gameNurses) {
        const d = Math.hypot((n.x + n.w / 2) - (state.gamePlayer.x + state.gamePlayer.w / 2), (n.y + n.h / 2) - (state.gamePlayer.y + state.gamePlayer.h / 2));
        if (d < nurseDist) {
            if (!n.used) {
                nurseDist = d;
                nurseTarget = n;
            }
            else
                sleepingNurseNearby = true;
        }
    }
    if (nurseTarget) {
        if (state.gamePlayer.hp < state.gamePlayer.maxHp) {
            state.gamePlayer.hp = state.gamePlayer.maxHp;
            nurseTarget.used = true;
            state.gamePlayer.healFlash = 90;
            gameSay('ナースがHPを全回復！ナースは眠りについた');
        }
        else
            gameSay('HPはすでに満タン！');
        return;
    }
    if (sleepingNurseNearby) {
        gameSay('このナースは回復を使い果たして眠っている');
        return;
    }
    let target = null, dist = 90;
    for (const e of state.gameEnemies)
        if (e.alive && ['beetle', 'wisp', 'bird', 'mage'].includes(e.type)) {
            const d = Math.hypot((e.x + e.w / 2) - (state.gamePlayer.x + state.gamePlayer.w / 2), (e.y + e.h / 2) - (state.gamePlayer.y + state.gamePlayer.h / 2));
            if (d < dist) {
                dist = d;
                target = e;
            }
        }
    if (target) {
        state.gamePlayer.form = target.type;
        if (target.type === 'bird') {
            state.gamePlayer.w = target.w;
            state.gamePlayer.h = target.h;
        }
        const desired = { x: target.x + (target.w - state.gamePlayer.w) / 2, y: target.y + (target.h - state.gamePlayer.h) / 2, w: state.gamePlayer.w, h: state.gamePlayer.h };
        const safe = findFreePosition(desired, gameSolids(), 160);
        state.gamePlayer.x = safe.x;
        state.gamePlayer.y = safe.y;
        state.gamePlayer.vx = state.gamePlayer.vy = 0;
        state.gamePossessed = target;
        state.gameFireTimer = 0;
        gameSay(target.type === 'beetle' ? 'スライムに憑依！約8マス高くジャンプできる' : target.type === 'wisp' ? 'ウィスプに憑依！石を通過し、中で自由飛行できる' : '赤い鳥に憑依！矢印キーで飛行');
    }
    else
        gameSay('近くに憑依できる敵がいない');
}

function isBossType(type) { return type === 'boss' || type === 'armorBoss' || type === 'dragonBoss'; }

function resolvePlayerEnemyContacts(previousX, previousY) {
    const p = state.gamePlayer;
    if (!p)
        return;
    let damagingContact = false;
    for (const e of state.gameEnemies) {
        if (!e.alive || e === state.gamePossessed || ['beetle', 'wisp', 'bird', 'mage'].includes(e.type) || !gameOverlap(p, e))
            continue;
        const prevRight = previousX + p.w, prevBottom = previousY + p.h;
        const crossedFromLeft = prevRight <= e.x + 4 && p.x + p.w > e.x;
        const crossedFromRight = previousX >= e.x + e.w - 4 && p.x < e.x + e.w;
        const crossedFromAbove = prevBottom <= e.y + 5 && p.y + p.h > e.y;
        const crossedFromBelow = previousY >= e.y + e.h - 5 && p.y < e.y + e.h;
        if (crossedFromAbove && p.vy >= 0 && e.type === 'armorBoss') {
            armorStomp(e, p);
            continue;
        }
        if (p.invuln > 0) {
            if (crossedFromAbove && p.vy >= 0) {
                p.y = e.y - p.h;
                p.onGround = false;
                const slimeOnly = e.type === 'bird';
                if (!isBossType(e.type) && (!slimeOnly || p.form === 'beetle')) {
                    e.alive = false;
                    p.vy = p.form === 'beetle' ? -15 : -9;
                    gameSay(e.type === 'bird' ? '赤い鳥を踏みつけて撃破！' : typeName(e.type) + 'を踏みつけて撃破！');
                }
                else
                    p.vy = p.form === 'beetle' ? -12 : -8;
            }
            continue;
        }
        if (crossedFromAbove && p.vy >= 0) {
            p.y = e.y - p.h;
            p.onGround = false;
            const slimeOnly = e.type === 'bird';
            if (!isBossType(e.type) && (!slimeOnly || p.form === 'beetle')) {
                e.alive = false;
                p.vy = p.form === 'beetle' ? -15 : -9;
                gameSay(e.type === 'bird' ? '赤い鳥を踏みつけて撃破！' : typeName(e.type) + 'を踏みつけて撃破！');
            }
            else {
                p.vy = p.form === 'beetle' ? -12 : -8;
                damagingContact = true;
            }
        }
        else if (crossedFromBelow && p.vy < 0) {
            p.y = e.y + e.h;
            p.vy = 0;
            if (e.type === 'armorBoss' && e.armorInvuln <= 0)
                damagingContact = true;
        }
        else if (crossedFromLeft) {
            p.x = e.x - p.w;
            p.vx = 0;
            if (e.type !== 'armorBoss' || e.armorInvuln <= 0)
                damagingContact = true;
        }
        else if (crossedFromRight) {
            p.x = e.x + e.w;
            p.vx = 0;
            if (e.type !== 'armorBoss' || e.armorInvuln <= 0)
                damagingContact = true;
        }
        else {
            const pushLeft = p.x + p.w - e.x, pushRight = e.x + e.w - p.x;
            const pushUp = p.y + p.h - e.y, pushDown = e.y + e.h - p.y;
            const horizontal = Math.min(pushLeft, pushRight), vertical = Math.min(pushUp, pushDown);
            if (vertical < horizontal) {
                if (pushUp <= pushDown) {
                    p.y = e.y - p.h;
                    if (p.vy > 0)
                        p.vy = 0;
                    p.onGround = true;
                    if (e.type !== 'armorBoss' || e.armorInvuln <= 0)
                        damagingContact = true;
                }
                else {
                    p.y = e.y + e.h;
                    if (p.vy < 0)
                        p.vy = 0;
                    if (e.type === 'armorBoss' && e.armorInvuln <= 0)
                        damagingContact = true;
                }
            }
            else if (pushLeft <= pushRight) {
                p.x = e.x - p.w;
                if (p.vx > 0)
                    p.vx = 0;
                if (e.type !== 'armorBoss' || e.armorInvuln <= 0)
                    damagingContact = true;
            }
            else {
                p.x = e.x + e.w;
                if (p.vx < 0)
                    p.vx = 0;
                if (e.type !== 'armorBoss' || e.armorInvuln <= 0)
                    damagingContact = true;
            }
        }
    }
    p.x = Math.max(0, Math.min(state.gameWorldW - p.w, p.x));
    p.y = Math.max(0, Math.min(GAME_H - p.h, p.y));
    if (damagingContact)
        damageGamePlayer();
}

function armorStomp(e, p) { p.y = e.y - p.h; p.onGround = false; p.vy = -15; if (p.form !== 'beetle') {
    if (e.armorInvuln <= 0)
        damageGamePlayer();
    return;
} if (e.armorInvuln > 0) {
    gameSay('アーマーは無敵中！');
    return;
} e.hp = Math.max(0, e.hp - 1); e.armorInvuln = 180; if (e.hp === 0) {
    e.dying = true;
    e.deathTimer = 0;
    e.armorInvuln = 0;
    gameSay('アーマー撃破！');
}
else
    gameSay('アーマーに踏みつけ命中！ HP ' + e.hp + ' / 5'); }

function damageGamePlayer() { const p = state.gamePlayer; if (!p || p.invuln > 0 || p.hp <= 0)
    return false; p.hp = Math.max(0, p.hp - 1); p.invuln = 60; gameSay('ダメージ！ HP ' + p.hp + ' / ' + p.maxHp); return true; }

function mageRepel() { const p = state.gamePlayer; if (!p || p.form !== 'mage' || p.shieldCooldown > 0)
    return; p.shieldTimer = 9; p.shieldCooldown = 28; p.invuln = Math.max(p.invuln || 0, 8); const cx = p.x + p.w / 2, cy = p.y + p.h / 2, dir = p.facing || -1; let count = 0; for (const b of state.gameBlocks) {
    if (b.type !== 'iceBlock' || b.broken)
        continue;
    const bx = b.x + b.w / 2, by = b.y + b.h / 2;
    if (Math.abs(bx - cx) <= CELL * 3 + p.w / 2 && Math.abs(by - cy) <= CELL * 3 + p.h / 2) {
        b.broken = true;
        state.gameShots.push({ x: bx, y: by, vx: dir * 8, vy: 0, r: Math.max(13, Math.min(20, b.w * .38)), trail: [], life: 100, kind: 'reflectedIceBlock', distance: 0, maxDistance: CELL * 10 });
        count++;
    }
} for (const e of state.gameEnemies) {
    if (!e.alive || e === state.gamePossessed || isBossType(e.type) && e.dying)
        continue;
    const ex = e.x + e.w / 2, ey = e.y + e.h / 2, front = (ex - cx) * dir;
    if (front > 0 && front <= CELL * 2 && Math.abs(ey - cy) < 58) {
        if (e.type === 'dragonBoss') {
            e.repelVx = dir * 7.5;
            e.stunTimer = Math.max(e.stunTimer || 0, 16);
            e.repelFlash = 16;
        }
        else if (!isBossType(e.type)) {
            e.x = Math.max(0, Math.min(state.gameWorldW - e.w, e.x + dir * 72));
            e.stunTimer = 24;
        }
        else {
            e.armorInvuln = Math.max(e.armorInvuln || 0, 18);
        }
        count++;
    }
} gameSay(count ? '魔力の波で敵を押し返した！' : '魔力の盾を展開！'); }


  return {
    gameSay, isWispInsideStone, possessGame, isBossType,
    resolvePlayerEnemyContacts, armorStomp, damageGamePlayer, mageRepel
  };
}
