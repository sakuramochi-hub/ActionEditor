/** Main fixed-step game loop. Combat and possession rules are injected from game-combat.js. */
export function createGameSimulation(dependencies) {
  const { state, CELL, GAME_W, GAME_H, GAME_FALL_ZONE_Y, physics, combat, msg, initGameFromEditor } = dependencies;
  const { gameOverlap, gameSolids, hasClearLandingTop, resolvePlayerHorizontal,
    resolvePlayerVertical, findFreePosition, moveEnemyAgainstSolids } = physics;
  const { gameSay, isWispInsideStone, isBossType, resolvePlayerEnemyContacts, damageGamePlayer } = combat;

function updateGame() {
    if (!state.test || !state.gamePlayer || state.gameWon)
        return;
    if (state.gameRoomEntryTimer > 0)
        state.gameRoomEntryTimer--;
    const p = state.gamePlayer;
    if (p.invuln > 0)
        p.invuln--;
    if (p.healFlash > 0)
        p.healFlash--;
    if (p.jumpBuffer > 0)
        p.jumpBuffer--;
    const left = state.keys.ArrowLeft, right = state.keys.ArrowRight, up = state.keys.ArrowUp, down = state.keys.ArrowDown, previousX = state.gamePlayer.x, previousY = state.gamePlayer.y;
    const speed = (p.form === 'beetle' ? 6.0 : p.form === 'wisp' ? 7.6 : p.form === 'mage' ? 4.6 : 7.0);
    const wispInsideStone = isWispInsideStone(p);
    const collisionSolids = gameSolids().filter(s => !(p.form === 'wisp' && s.type === 'stone'));
    // Clear stale grounded state if there is no solid surface immediately beneath the player.
    if (p.onGround && !collisionSolids.some(s => Math.abs((p.y + p.h) - s.y) <= 2 && p.x < s.x + s.w && p.x + p.w > s.x))
        p.onGround = false;
    let horizontalIntent = 0;
    if (p.form === 'bird') {
        let dx = (right ? 1 : 0) - (left ? 1 : 0), dy = (down ? 1 : 0) - (up ? 1 : 0), len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;
        p.vx = dx * speed;
        p.vy = dy * speed;
        if (dx)
            p.facing = Math.sign(dx);
        if (state.keys.Space) {
            if (!p.facingLocked) {
                p.lockedFacing = p.facing;
                p.facingLocked = true;
            }
            p.facing = p.lockedFacing;
        }
        else {
            p.facingLocked = false;
            if (dx)
                p.facing = Math.sign(dx);
        }
        const solids = gameSolids();
        p.x = Math.max(0, Math.min(state.gameWorldW - p.w, p.x + p.vx));
        for (const s of solids)
            if (gameOverlap(p, s))
                p.x = p.vx > 0 ? s.x - p.w : s.x + s.w;
        p.x = Math.max(0, Math.min(state.gameWorldW - p.w, p.x));
        p.y = Math.max(0, Math.min(GAME_H - p.h, p.y + p.vy));
        for (const s of solids)
            if (gameOverlap(p, s))
                p.y = p.vy > 0 ? s.y - p.h : s.y + s.h;
        p.y = Math.max(0, Math.min(GAME_H - p.h, p.y));
        p.onGround = false;
        if (p.form === 'bird') {
            state.gameFireTimer--;
            if (state.gameFireTimer <= 0) {
                const ox = p.x + p.w / 2, oy = p.y + p.h / 2;
                for (const angle of [-Math.PI / 4, 0, Math.PI / 4])
                    state.gameShots.push({ x: ox, y: oy, vx: p.facing * Math.cos(angle) * 8, vy: Math.sin(angle) * 8, r: 8, trail: [], life: 150 });
                state.gameFireTimer = 30;
            }
        }
    }
    else if (wispInsideStone) {
        let dx = (right ? 1 : 0) - (left ? 1 : 0), dy = (down ? 1 : 0) - (up ? 1 : 0), len = Math.hypot(dx, dy) || 1;
        dx /= len;
        dy /= len;
        p.vx = dx * speed;
        p.vy = dy * speed;
        if (dx)
            p.facing = Math.sign(dx);
        const freeSolids = gameSolids().filter(s => s.type !== 'stone');
        p.x = Math.max(0, Math.min(state.gameWorldW - p.w, p.x + p.vx));
        for (const s of freeSolids)
            if (gameOverlap(p, s))
                p.x = p.vx > 0 ? s.x - p.w : p.vx < 0 ? s.x + s.w : p.x;
        p.x = Math.max(0, Math.min(state.gameWorldW - p.w, p.x));
        p.y = Math.max(0, Math.min(GAME_H - p.h, p.y + p.vy));
        for (const s of freeSolids)
            if (gameOverlap(p, s))
                p.y = p.vy > 0 ? s.y - p.h : p.vy < 0 ? s.y + s.h : p.y;
        p.y = Math.max(0, Math.min(GAME_H - p.h, p.y));
        p.onGround = false;
    }
    else {
        p.vx = (right ? speed : 0) - (left ? speed : 0);
        if (p.vx)
            p.facing = Math.sign(p.vx);
        // Space held: keep the jump buffer armed so landing triggers another jump.
        if (p.form !== 'mage' && state.keys.Space)
            p.jumpBuffer = 8;
        if (p.form !== 'mage' && p.jumpBuffer > 0 && p.onGround) {
            p.vy = p.form === 'beetle' ? -20.25 : -11.5;
            p.onGround = false;
            p.jumpBuffer = 0;
            for (const rabbit of state.gameEnemies)
                if (rabbit.alive && rabbit.type === 'rabbit' && rabbit !== state.gamePossessed && rabbit.onGround) {
                    rabbit.vy = -10.5;
                    rabbit.onGround = false;
                }
        }
        if (p.form === 'mage')
            p.jumpBuffer = 0;
        p.vy += 0.62;
        p.vy = Math.min(p.vy, 12);
        horizontalIntent = p.vx;
        p.x = Math.max(0, Math.min(state.gameWorldW - p.w, p.x + p.vx));
        resolvePlayerHorizontal(p, previousX, horizontalIntent, collisionSolids);
    }
    if (p.form !== 'bird' && !wispInsideStone) {
        p.onGround = false;
        p.y += p.vy;
        resolvePlayerVertical(p, previousY, horizontalIntent, collisionSolids);
    }
    if (p.form === 'mage') {
        if (p.shieldTimer > 0)
            p.shieldTimer--;
        if (p.shieldCooldown > 0)
            p.shieldCooldown--;
    }
    // Wisp can phase through stone from other directions, but a downward landing
    // stays on the block top unless the player deliberately presses Down.
    if (p.form === 'wisp' && !wispInsideStone && !down && p.vy >= 0)
        for (const b of state.gameBlocks)
            if (b.type === 'stone' && !b.broken && gameOverlap(p, b) && previousY + p.h <= b.y && hasClearLandingTop(p, b, gameSolids())) {
                p.y = b.y - p.h;
                p.vy = 0;
                p.onGround = true;
            }
    resolvePlayerEnemyContacts(previousX, previousY);
    for (const item of state.gamePickups)
        if (item.alive && gameOverlap(p, item)) {
            item.alive = false;
            if (p.hp < p.maxHp) {
                p.hp = Math.min(p.maxHp, p.hp + 1);
                gameSay('星を取った！ HPが1回復');
            }
            else
                gameSay('星を取った！ HPは満タン');
        }
    const sourceIndex = state.gameBossDoors.findIndex(d => d.active && gameOverlap(p, d));
    if (sourceIndex >= 0) {
        const targetIndex = state.gameBossDoors.findIndex((d, i) => i !== sourceIndex && d.active);
        if (targetIndex >= 0) {
            const source = state.gameBossDoors[sourceIndex], target = state.gameBossDoors[targetIndex];
            source.active = false;
            target.active = false;
            state.gameInBossRoom = state.gameBossBounds ? target.x >= state.gameBossBounds.left : true;
            state.gameRoomEntryTimer = 120;
            const enteringBossRoom = state.gameBossBounds ? target.x >= state.gameBossBounds.left : true;
            // Spawn a full tile beyond the destination portal, centered vertically.
            // Keeping the spawn away from the portal frame and the room boundary avoids
            // the player appearing embedded in the boundary decoration/wall.
            const portalSpawn = {
                x: enteringBossRoom ? target.x + target.w + CELL : target.x - p.w - CELL,
                y: Math.max(0, Math.min(GAME_H - p.h, target.y + (target.h - p.h) / 2)),
                w: p.w,
                h: p.h
            };
            const portalSafe = findFreePosition(portalSpawn, gameSolids(), CELL * 8);
            p.x = portalSafe.x;
            p.y = portalSafe.y;
            p.vx = 0;
            p.vy = 0;
            p.onGround = false;
            p.jumpBuffer = 0;
            state.gameShots = [];
            gameSay('入口同士が接続！使用したポータルペアは消滅');
        }
    }
    if (state.gameBossBounds) {
        if (state.gameInBossRoom)
            p.x = Math.max(state.gameBossBounds.left + 1, Math.min(state.gameBossBounds.right - p.w - 1, p.x));
        else
            p.x = Math.min(state.gameBossBounds.left - p.w - 1, p.x);
    }
    if (p.y >= GAME_FALL_ZONE_Y) {
        initGameFromEditor();
        gameSay('ゲームオーバー！ステージを開始時の状態に戻して再開');
        return;
    }
    for (const shot of state.gameShots) {
        shot.trail.unshift({ x: shot.x, y: shot.y });
        if (shot.trail.length > 12)
            shot.trail.pop();
        const oldX = shot.x, oldY = shot.y;
        shot.x += shot.vx;
        shot.y += shot.vy;
        shot.life--;
        if (shot.kind === 'reflectedIceBlock') {
            shot.distance = (shot.distance || 0) + Math.hypot(shot.x - oldX, shot.y - oldY);
            const hitSolid = gameSolids().some(sol => gameOverlap({ x: shot.x - shot.r, y: shot.y - shot.r, w: shot.r * 2, h: shot.r * 2 }, sol));
            if (hitSolid || shot.distance >= (shot.maxDistance || CELL * 10))
                shot.life = 0;
        }
        for (const e of state.gameEnemies)
            if (shot.life > 0 && e.alive && !e.dying && e !== state.gamePossessed && gameOverlap({ x: shot.x - shot.r, y: shot.y - shot.r, w: shot.r * 2, h: shot.r * 2 }, { x: e.x, y: e.y, w: e.w, h: e.h })) {
                if (shot.kind === 'reflectedDestroyer') {
                    if (e.type === 'dragonBoss') {
                        e.hp -= 100;
                        if (e.hp <= 0) {
                            e.hp = 0;
                            e.dying = true;
                            e.deathTimer = 0;
                            gameSay('ティアマット撃破！');
                        }
                        else
                            gameSay('破壊光弾がティアマットに命中！');
                        shot.life = 0;
                        break;
                    }
                    continue;
                }
                else if (e.type === 'armorBoss') {
                    gameSay('アーマーに火の玉は効かない！');
                }
                else if (isBossType(e.type)) {
                    if (!e.dying) {
                        e.hp--;
                        if (e.hp <= 0) {
                            e.hp = 0;
                            e.dying = true;
                            e.deathTimer = 0;
                            gameSay((e.type === 'dragonBoss' ? 'ティアマット' : '機械要塞') + '撃破！');
                        }
                        else
                            gameSay((e.type === 'dragonBoss' ? 'ティアマット' : '機械要塞') + 'に命中！ 残り HP ' + e.hp + ' / ' + e.maxHp);
                    }
                }
                else if (e.type === 'bigDrone') {
                    e.hp--;
                    if (e.hp <= 0)
                        e.alive = false;
                    else
                        gameSay('大型ドローンに命中！ 残り ' + e.hp + ' / 3');
                }
                else
                    e.alive = false;
                shot.life = 0;
                break;
            }
    }
    state.gameShots = state.gameShots.filter(s => s.life > 0 && s.x >= -20 && s.x <= state.gameWorldW + 20 && s.y >= -20 && s.y <= GAME_H + 20);
    // Unpossessed enemies patrol their own authored range.
    for (const e of state.gameEnemies)
        if (e.alive) {
            if (isBossType(e.type) && e.dying) {
                e.deathTimer++;
                if (e.deathTimer % 18 === 1 || e.deathTimer === 109) {
                    const cx = e.x + e.w * (.2 + Math.random() * .6), cy = e.y + e.h * (.18 + Math.random() * .64), burst = e.deathTimer > 90 ? 18 : 8;
                    state.gameBlastEffects.push({ kind: 'ring', x: cx, y: cy, r: 8, life: 22, maxLife: 22, color: '#ffe28a' });
                    for (let i = 0; i < burst; i++) {
                        const a = Math.random() * Math.PI * 2, v = 1.5 + Math.random() * 4, life = 20 + Math.random() * 22;
                        state.gameBlastEffects.push({ kind: 'spark', x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, maxLife: life, r: 3 + Math.random() * 6, color: ['#ff6a4d', '#ffb84d', '#ffe98a', '#ef5360'][i % 4] });
                    }
                }
                if (e.deathTimer >= 156)
                    e.alive = false;
                continue;
            }
            if (e.type === 'armorBoss' && e.armorInvuln > 0)
                e.armorInvuln--;
            if (e === state.gamePossessed)
                continue;
            if (e.stunTimer > 0) {
                e.stunTimer--;
                continue;
            }
            if (['beetle', 'wisp', 'bird', 'mage'].includes(e.type))
                continue;
            const solids = gameSolids();
            let dx = 0, dy = 0;
            if (e.type === 'armorBoss') {
                e.facing = state.gamePlayer.x + state.gamePlayer.w / 2 < e.x + e.w / 2 ? -1 : 1;
                e.armorAttackTimer++;
                if (e.armorAttackTimer >= 90) {
                    e.armorAttackTimer = 0;
                    const dir = e.facing, originX = dir < 0 ? e.x + 5 : e.x + e.w - 5, originY = e.y + 78;
                    if (e.armorAttackPattern === 0) {
                        const tx = state.gamePlayer.x + state.gamePlayer.w / 2, ty = state.gamePlayer.y + state.gamePlayer.h / 2, angle = Math.atan2(ty - originY, tx - originX), speed = 6.5;
                        state.gameEnemyShots.push({ x: originX, y: originY, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 7, life: 180, trail: [], kind: 'armorMissile', armorBoss: true });
                        e.armorAttackPattern = 1;
                    }
                    else {
                        state.gameEnemyShots.push({ x: originX, y: originY, vx: dir * 4.2, vy: 0, r: 16, life: 220, trail: [], kind: 'armorShell', armorBoss: true });
                        e.armorAttackPattern = 0;
                    }
                }
            }
            else if (e.type === 'dragonBoss') {
                e.phase = (e.phase || 0) + .025;
                e.facing = state.gamePlayer.x + state.gamePlayer.w / 2 < e.x + e.w / 2 ? -1 : 1;
                if ((e.stunTimer || 0) > 0) {
                    dx = e.repelVx || 0;
                    e.stunTimer--;
                    e.repelVx *= .78;
                    e.vy = Math.min((e.vy || 0) + .72, 12);
                    dy = e.vy;
                }
                else {
                    if (e.hp <= 6 && !e.phaseTwo) {
                        e.phaseTwo = true;
                        e.phaseTransition = 90;
                        e.iceStage = 'icicles';
                        e.iceCount = 0;
                        e.iceTimer = 0;
                        e.chargeTimer = 0;
                        e.fireTimer = 0;
                        e.phaseMessageShown = true;
                        state.gameEnemyShots = state.gameEnemyShots.filter(s => s.kind !== 'dragonFire');
                        state.gameBlastEffects.push({ kind: 'ring', x: e.x + e.w / 2, y: e.y + e.h / 2, r: 18, life: 42, maxLife: 42, color: '#8cecff' });
                        for (let i = 0; i < 22; i++) {
                            const a = Math.PI * 2 * i / 22, v = 2 + Math.random() * 3, life = 30 + Math.random() * 18;
                            state.gameBlastEffects.push({ kind: 'spark', x: e.x + e.w / 2, y: e.y + e.h / 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life, maxLife: life, r: 3 + Math.random() * 5, color: ['#8cecff', '#d9fbff', '#65cde8'][i % 3] });
                        }
                        gameSay('ティアマットが氷竜に変化した！');
                    }
                    if (e.phaseTransition > 0) {
                        e.phaseTransition--;
                        e.vy = Math.min((e.vy || 0) + .72, 12);
                        dy = e.vy;
                        dx = 0;
                    }
                    else if (!e.phaseTwo) {
                        const tx = e.homeX + Math.sin(e.phase * .5) * 12;
                        dx = tx - e.x;
                        e.vy = Math.min((e.vy || 0) + .72, 12);
                        dy = e.vy;
                        e.fireTimer = (e.fireTimer || 0) + 1;
                        if (e.fireTimer >= 66) {
                            e.fireTimer = 0;
                            const sx = e.facing < 0 ? e.x + 12 : e.x + e.w - 12, sy = e.y + 82;
                            if ((e.firePattern || 0) === 0) {
                                for (const off of [-.24, 0, .24]) {
                                    const a = e.facing < 0 ? Math.PI + off : off;
                                    state.gameEnemyShots.push({ x: sx, y: sy, vx: Math.cos(a) * 5.2, vy: Math.sin(a) * 5.2, r: 10, life: 160, trail: [], kind: 'dragonFire' });
                                }
                            }
                            else {
                                const tx = state.gamePlayer.x + state.gamePlayer.w / 2, ty = state.gamePlayer.y + state.gamePlayer.h / 2, angle = Math.atan2(ty - sy, tx - sx);
                                state.gameEnemyShots.push({ x: sx, y: sy, vx: Math.cos(angle) * 6, vy: Math.sin(angle) * 6, r: 10, life: 180, trail: [], kind: 'dragonFire' });
                            }
                            e.firePattern = 1 - (e.firePattern || 0);
                        }
                    }
                    else {
                        if (e.iceStage === 'icicles') {
                            dx = (e.homeX - e.x) * .08;
                            e.vy = Math.min((e.vy || 0) + .72, 12);
                            dy = e.vy;
                            e.iceTimer = (e.iceTimer || 0) + 1;
                            if (e.iceCount < 10 && e.iceTimer >= 18) {
                                e.iceTimer = 0;
                                e.iceCount++;
                                const targetX = Math.max(12, Math.min(state.gameWorldW - 12, state.gamePlayer.x + state.gamePlayer.w / 2));
                                state.gameEnemyShots.push({ x: targetX, y: Math.max(0, state.gamePlayer.y - 7 * CELL), vx: 0, vy: 2.8, r: 9, life: 220, trail: [], kind: 'dragonIcicle', gravity: .16 });
                            }
                            if (e.iceCount >= 10 && e.iceTimer >= 24) {
                                e.iceStage = 'destroyCharge';
                                e.chargeTimer = 0;
                            }
                        }
                        else if (e.iceStage === 'destroyCharge') {
                            dx = (e.homeX - e.x) * .08;
                            e.vy = Math.min((e.vy || 0) + .72, 12);
                            dy = e.vy;
                            e.chargeTimer++;
                            if (e.chargeTimer >= 300) {
                                const sx = e.x + e.w / 2, sy = e.y + e.h * .48, tx = state.gamePlayer.x + state.gamePlayer.w / 2, ty = state.gamePlayer.y + state.gamePlayer.h / 2, angle = Math.atan2(ty - sy, tx - sx), speed = 4.2;
                                state.gameEnemyShots.push({ x: sx, y: sy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 14, life: 360, trail: [], kind: 'dragonDestroyer' });
                                e.iceStage = 'destroyRecover';
                                e.chargeTimer = 0;
                            }
                        }
                        else if (e.iceStage === 'destroyRecover') {
                            dx = (e.homeX - e.x) * .12;
                            e.vy = Math.min((e.vy || 0) + .72, 12);
                            dy = e.vy;
                            e.chargeTimer++;
                            if (e.chargeTimer >= 42) {
                                e.iceStage = 'icicles';
                                e.iceCount = 0;
                                e.iceTimer = 0;
                                e.chargeTimer = 0;
                            }
                        }
                    }
                }
            }
            else if (e.type === 'boss') {
                e.phase = (e.phase || 0) + .025;
                const tx = e.homeX + Math.sin(e.phase * .65) * 7, ty = e.homeY + Math.sin(e.phase) * 10;
                dx = tx - e.x;
                dy = ty - e.y;
                e.fireTimer = (e.fireTimer || 0) + 1;
                if (e.fireTimer >= 30) {
                    e.fireTimer = 0;
                    const cx = e.x + e.w / 2, cy = e.y + e.h / 2;
                    for (let i = 0; i < 5; i++) {
                        const angle = Math.random() * Math.PI * 2, speed = 4.2;
                        state.gameEnemyShots.push({ x: cx, y: cy, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, r: 9, life: 190, trail: [] });
                    }
                }
            }
            else if (e.type === 'redDrone') {
                e.phase = (e.phase || 0) + .035;
                const tx = Math.max(0, Math.min(state.gameWorldW - e.w, e.homeX + Math.cos(e.phase) * 72)), ty = Math.max(0, Math.min(GAME_H - e.h, e.homeY + Math.sin(e.phase * 1.35) * 48));
                dx = tx - e.x;
                dy = ty - e.y;
            }
            else if (e.type === 'bird') {
                e.phase = (e.phase || 0) + .045;
                const tx = e.x + e.dir * .5, ty = e.homeY + Math.sin(e.phase) * 12;
                if (tx < e.range[0] || tx > e.range[1])
                    e.dir *= -1;
                else
                    dx = e.dir * .5;
                dy = ty - e.y;
            }
            else if (e.type === 'rabbit') {
                e.vy = Math.min((e.vy || 0) + .62, 12);
                dy = e.vy;
            }
            else if (e.type === 'archer') {
                const px = state.gamePlayer.x + state.gamePlayer.w / 2, py = state.gamePlayer.y + state.gamePlayer.h / 2, ex = e.x + e.w / 2, ey = e.y + e.h * .45, dist = Math.hypot(px - ex, py - ey);
                if (dist < 430)
                    e.facing = px < ex ? -1 : 1;
                e.attackTimer = (e.attackTimer || 0) + 1;
                if (dist < 430 && e.attackTimer >= 105) {
                    e.attackTimer = 0;
                    state.gameEnemyShots.push({ x: ex + e.facing * 18, y: ey + 5, vx: e.facing * 6.2, vy: 0, r: 7, life: 150, trail: [], kind: 'thrownStone' });
                }
            }
            else if (e.type === 'witch') {
                const px = state.gamePlayer.x + state.gamePlayer.w / 2, py = state.gamePlayer.y + state.gamePlayer.h / 2, ex = e.x + e.w / 2, ey = e.y + e.h * .45, dist = Math.hypot(px - ex, py - ey);
                if (dist < 430)
                    e.facing = px < ex ? -1 : 1;
                e.attackTimer = (e.attackTimer || 0) + 1;
                e.vy = Math.min((e.vy || 0) + .55, 10);
                dy = e.vy;
                if ((e.attackWindup || 0) > 0) {
                    e.attackWindup--;
                    if (e.attackWindup === 0) {
                        state.gameEnemyShots.push({ x: ex + e.facing * 18, y: ey + 5, vx: e.facing * 5.4, vy: 0, r: 9, life: 150, trail: [], kind: 'witchFire' });
                        e.attackRecovery = 10;
                        e.attackTimer = 0;
                    }
                }
                else if ((e.attackRecovery || 0) > 0) {
                    e.attackRecovery--;
                }
                else if (dist < 430 && e.attackTimer >= 82) {
                    e.attackWindup = 18;
                }
                else {
                    dx = e.dir * .7;
                }
            }
            else if (e.type === 'bat') {
                dx = e.dir * 1.7;
            }
            else if (e.type === 'wisp') {
                e.vy = Math.min((e.vy || 0) + .55, 10);
                const nextX = e.x + e.dir * .75;
                if (nextX < e.range[0] || nextX > e.range[1])
                    e.dir *= -1;
                dx = e.dir * .75;
                dy = e.vy;
            }
            else if (e.type === 'enemySlime' || e.type === 'beetle') {
                e.vy = Math.min((e.vy || 0) + .55, 10);
                dx = e.dir * 1.4;
                dy = e.vy;
            }
            else if (e.type !== 'drone' && e.type !== 'bigDrone')
                dx = e.dir * .75;
            if (dx || dy) {
                const hit = moveEnemyAgainstSolids(e, dx, dy, solids);
                if ((e.type === 'beetle' || e.type === 'wisp' || e.type === 'enemySlime' || e.type === 'bat' || e.type === 'witch') && hit.blockedX)
                    e.dir *= -1;
                if ((e.type === 'beetle' || e.type === 'wisp' || e.type === 'enemySlime' || e.type === 'rabbit' || e.type === 'dragonBoss') && hit.blockedY && dy > 0) {
                    e.vy = 0;
                    if (e.type === 'rabbit')
                        e.onGround = true;
                }
                else if (e.type === 'rabbit' && dy)
                    e.onGround = false;
            }
            if (e.y >= GAME_FALL_ZONE_Y)
                e.alive = false;
        }
    for (const shot of state.gameEnemyShots) {
        const oldShotY = shot.y;
        shot.trail.unshift({ x: shot.x, y: shot.y });
        if (shot.trail.length > 10)
            shot.trail.pop();
        if (shot.kind === 'dragonDestroyer') {
            const tx = state.gamePlayer.x + state.gamePlayer.w / 2, ty = state.gamePlayer.y + state.gamePlayer.h / 2, desired = Math.atan2(ty - shot.y, tx - shot.x), speed = 4.2, current = Math.atan2(shot.vy, shot.vx), delta = Math.atan2(Math.sin(desired - current), Math.cos(desired - current)), angle = current + Math.max(-.055, Math.min(.055, delta));
            shot.vx = Math.cos(angle) * speed;
            shot.vy = Math.sin(angle) * speed;
        }
        shot.x += shot.vx;
        shot.y += shot.vy;
        if (shot.gravity)
            shot.vy += shot.gravity;
        shot.life--;
        if (shot.kind === 'dragonIcicle' && shot.life > 0 && shot.vy >= 0 && gameSolids().some(sol => shot.x >= sol.x - shot.r && shot.x <= sol.x + sol.w + shot.r && oldShotY + shot.r <= sol.y && shot.y + shot.r >= sol.y)) {
            shot.life = 0;
            continue;
        }
        if (shot.life > 0 && (['dragonFire', 'witchFire'].includes(shot.kind)) && state.gameBlocks.some(b => b.type === 'iceBlock' && !b.broken && gameOverlap({ x: shot.x - shot.r, y: shot.y - shot.r, w: shot.r * 2, h: shot.r * 2 }, b))) {
            shot.life = 0;
            continue;
        }
        if (shot.life > 0 && state.gamePlayer.form === 'mage' && state.gamePlayer.shieldTimer > 0 && (['dragonFire', 'dragonIcicle', 'dragonDestroyer', 'witchFire', 'thrownStone'].includes(shot.kind)) && shot.x + shot.r >= state.gamePlayer.x - CELL * 3 && shot.x - shot.r <= state.gamePlayer.x + state.gamePlayer.w + CELL * 3 && shot.y + shot.r >= state.gamePlayer.y - CELL * 3 && shot.y - shot.r <= state.gamePlayer.y + state.gamePlayer.h) {
            state.gameShots.push({ x: shot.x, y: shot.y, vx: state.gamePlayer.facing * 8, vy: 0, r: shot.kind === 'thrownStone' ? 7 : 7, trail: [], life: 90, kind: shot.kind === 'dragonIcicle' ? 'reflectedIcicle' : shot.kind === 'dragonDestroyer' ? 'reflectedDestroyer' : shot.kind === 'thrownStone' ? 'reflectedStone' : 'reflectedFire' });
            shot.life = 0;
            continue;
        }
        if (shot.life > 0 && gameOverlap({ x: shot.x - shot.r, y: shot.y - shot.r, w: shot.r * 2, h: shot.r * 2 }, state.gamePlayer)) {
            const wispPhasesArcherStone = shot.kind === 'thrownStone' && state.gamePlayer.form === 'wisp';
            if (!wispPhasesArcherStone) {
                const armorBlocks = shot.armorBoss && state.gameEnemies.some(a => a.type === 'armorBoss' && a.alive && a.armorInvuln > 0);
                if (!armorBlocks)
                    damageGamePlayer();
                shot.life = 0;
            }
        }
    }
    state.gameEnemyShots = state.gameEnemyShots.filter(s => s.life > 0 && s.x >= -40 && s.x <= state.gameWorldW + 40 && s.y >= -40 && s.y <= GAME_H + 40);
    if (state.gamePlayer.hp <= 0) {
        initGameFromEditor();
        gameSay('ゲームオーバー！HPがなくなりました。ステージをリセットして再開');
        return;
    }
    for (const fx of state.gameBlastEffects) {
        fx.x += fx.vx || 0;
        fx.y += fx.vy || 0;
        fx.vx = (fx.vx || 0) * .96;
        fx.vy = (fx.vy || 0) * .96;
        fx.life--;
    }
    state.gameBlastEffects = state.gameBlastEffects.filter(fx => fx.life > 0);
    if (state.gamePossessed) {
        state.gamePossessed.x = p.x + (p.w - state.gamePossessed.w) / 2;
        state.gamePossessed.y = p.y + (p.h - state.gamePossessed.h) / 2;
    }
    state.gameCamera = Math.max(0, Math.min(state.gameWorldW - GAME_W, p.x - GAME_W * .38));
    const bossInStage = state.gameEnemies.some(e => isBossType(e.type));
    if (bossInStage) {
        const bossActive = state.gameEnemies.some(e => isBossType(e.type) && e.alive);
        if (!bossActive && !state.gameBlastEffects.length) {
            state.gameWon = true;
            state.gameMessage = 'ボス撃破！ステージクリア！';
        }
    }
    else if (p.x > state.gameGoal.x - 20) {
        state.gameWon = true;
        state.gameMessage = 'ステージクリア！';
    }
    if (state.gameHintTimer > 0)
        state.gameHintTimer--;
    else
        state.gameMessage = state.gamePossessed ? (wispInsideStone ? '石の中：自由飛行（Eでは解除できない）' : 'Eで旅人に戻る') : '味方の近くで E / 憑依・ナースで回復';
    const who = ({ human: '旅人', beetle: 'スライム', wisp: 'ウィスプ', bird: '赤い鳥' })[p.form];
    const objective = p.form === 'bird' ? '能力：矢印キーで飛行・Space長押しで向き固定' : p.form === 'beetle' ? '能力：約8マス高くジャンプ' : p.form === 'wisp' ? '能力：石を通過。石の中では自由飛行' : p.form === 'mage' ? '能力：Spaceで周囲（左右3マス・上3マス）の攻撃を跳ね返す' : '目的：敵に憑依して道を切り開こう';
    msg((state.gameWon ? 'ステージクリア！' : '操作キャラ：' + who + '　｜　' + objective + '　｜　' + state.gameMessage));
}

  return { updateGame };
}
