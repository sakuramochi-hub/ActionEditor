import { createGameArt } from './game-art.js';

/** Canvas rendering for the current game frame and HUD. */
export function createGameRenderer(dependencies) {
  const { state, CELL, GAME_W, GAME_H, dragonBossSprite, fitGameCanvas, isBossType } = dependencies;
  const {
    drawArmorBoss, drawDragonBoss, gameRect, drawSheetGhost, drawMage,
    drawRoundEnemy, drawBatEnemy, drawCityLayer
  } = createGameArt({ state, GAME_W, dragonBossSprite });

function drawGame() {
    if (!state.test || !state.gamePlayer)
        return;
    fitGameCanvas();
    state.ctx.clearRect(0, 0, GAME_W, GAME_H);
    state.ctx.imageSmoothingEnabled = false;
    // These world, scenery, object and character renderers mirror the game source.
    let g = state.ctx.createLinearGradient(0, 0, 0, GAME_H);
    g.addColorStop(0, '#76b8df');
    g.addColorStop(.7, '#c2dfe9');
    g.addColorStop(1, '#f0d2b2');
    state.ctx.fillStyle = g;
    state.ctx.fillRect(0, 0, GAME_W, GAME_H);
    state.ctx.fillStyle = 'rgba(255,255,255,.24)';
    state.ctx.fillRect(120, 112, 96, 5);
    state.ctx.fillRect(148, 104, 74, 5);
    state.ctx.fillRect(690, 205, 104, 5);
    state.ctx.fillRect(720, 197, 70, 5);
    drawCityLayer(482, 190, .12, 11, ['#70899d', '#788fa1', '#687f94', '#8296a6']);
    for (const door of state.gameBossDoors)
        if (door.active) {
            const x = door.x - state.gameCamera, y = door.y, w = door.w, h = door.h;
            state.ctx.save();
            state.ctx.shadowColor = '#62deed';
            state.ctx.shadowBlur = 18;
            state.ctx.fillStyle = '#263a54';
            state.ctx.beginPath();
            state.ctx.moveTo(x + 4, y + h);
            state.ctx.lineTo(x + 4, y + 30);
            state.ctx.quadraticCurveTo(x + 4, y + 3, x + w / 2, y + 3);
            state.ctx.quadraticCurveTo(x + w - 4, y + 3, x + w - 4, y + 30);
            state.ctx.lineTo(x + w - 4, y + h);
            state.ctx.closePath();
            state.ctx.fill();
            state.ctx.shadowBlur = 0;
            state.ctx.fillStyle = '#72d8e5';
            state.ctx.beginPath();
            state.ctx.moveTo(x + 13, y + h);
            state.ctx.lineTo(x + 13, y + 31);
            state.ctx.quadraticCurveTo(x + 13, y + 13, x + w / 2, y + 13);
            state.ctx.quadraticCurveTo(x + w - 13, y + 13, x + w - 13, y + 31);
            state.ctx.lineTo(x + w - 13, y + h);
            state.ctx.closePath();
            state.ctx.fill();
            state.ctx.fillStyle = 'rgba(229,252,255,.55)';
            state.ctx.fillRect(x + 24, y + 38, 5, h - 45);
            state.ctx.restore();
        }
    if (state.gameInBossRoom && state.gameBossBounds) {
        gameRect(state.gameBossBounds.left, 240, CELL, 240, '#596a7d');
        gameRect(state.gameBossBounds.left + 5, 248, CELL - 10, 232, '#718497');
    }
    for (const a of state.gamePlatforms) {
        gameRect(a[0], a[1], a[2], a[3], '#78553d');
        gameRect(a[0], a[1], a[2], 9, '#57a65b');
        for (let x = a[0] + 12; x < a[0] + a[2]; x += 38)
            gameRect(x, a[1] + 17, 20, 5, '#916b4b');
    }
    for (const item of state.gamePickups)
        if (item.alive) {
            const sx = item.x - state.gameCamera, sy = item.y;
            state.ctx.save();
            state.ctx.shadowColor = '#ffe36a';
            state.ctx.shadowBlur = 13;
            state.ctx.fillStyle = '#ffd84a';
            state.ctx.strokeStyle = '#fff4b0';
            state.ctx.lineWidth = 2;
            state.ctx.beginPath();
            for (let k = 0; k < 10; k++) {
                const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 8 : 15;
                const xx = sx + 14 + Math.cos(a) * r, yy = sy + 14 + Math.sin(a) * r;
                k ? state.ctx.lineTo(xx, yy) : state.ctx.moveTo(xx, yy);
            }
            state.ctx.closePath();
            state.ctx.fill();
            state.ctx.stroke();
            state.ctx.restore();
        }
    for (const n of state.gameNurses) {
        const x = n.x - state.gameCamera, y = n.y;
        state.ctx.save();
        state.ctx.shadowColor = n.used ? '#a98c9c' : '#ff9bc9';
        state.ctx.shadowBlur = n.used ? 2 : 9;
        state.ctx.fillStyle = n.used ? '#b9aab2' : '#f28fbd';
        state.ctx.strokeStyle = n.used ? '#81727b' : '#bd5d91';
        state.ctx.lineWidth = 2;
        state.ctx.beginPath();
        state.ctx.ellipse(x + 19, y + 25, 18, 13, 0, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.stroke();
        state.ctx.shadowBlur = 0;
        state.ctx.strokeStyle = '#57334a';
        state.ctx.fillStyle = '#57334a';
        if (n.used) {
            state.ctx.lineWidth = 1.8;
            state.ctx.beginPath();
            state.ctx.moveTo(x + 11, y + 23);
            state.ctx.quadraticCurveTo(x + 14, y + 20, x + 17, y + 23);
            state.ctx.moveTo(x + 22, y + 23);
            state.ctx.quadraticCurveTo(x + 25, y + 20, x + 28, y + 23);
            state.ctx.stroke();
            state.ctx.fillStyle = '#8a6b7b';
            state.ctx.font = 'bold 11px sans-serif';
            state.ctx.fillText('Zzz', x + 24, y + 8);
        }
        else {
            state.ctx.beginPath();
            state.ctx.arc(x + 14, y + 23, 1.8, 0, Math.PI * 2);
            state.ctx.arc(x + 25, y + 23, 1.8, 0, Math.PI * 2);
            state.ctx.fill();
        }
        state.ctx.fillStyle = n.used ? '#d8d0d4' : '#fff';
        state.ctx.strokeStyle = '#d7dce5';
        state.ctx.fillRect(x + 9, y + 7, 21, 10);
        state.ctx.strokeRect(x + 9, y + 7, 21, 10);
        state.ctx.fillStyle = n.used ? '#b49aa8' : '#ed5b91';
        state.ctx.fillRect(x + 17, y + 7, 5, 9);
        state.ctx.fillRect(x + 15, y + 10, 9, 3);
        state.ctx.restore();
    }
    for (const b of state.gameBlocks)
        if (!b.broken) {
            if (b.type === 'iceBlock') {
                gameRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2, '#8fe7f4');
                gameRect(b.x + 5, b.y + 5, b.w - 10, 4, '#efffff');
                gameRect(b.x + b.w * .58, b.y + 13, 4, Math.max(4, b.h - 19), '#b9f5ff');
                gameRect(b.x + 7, b.y + b.h - 7, b.w - 14, 3, '#54bfd8');
            }
            else if (b.type === 'bossWall') {
                for (let yy = b.y; yy < b.y + b.h; yy += CELL)
                    for (let xx = b.x; xx < b.x + b.w; xx += CELL) {
                        gameRect(xx + 1, yy + 1, CELL - 2, CELL - 2, '#34495b');
                        gameRect(xx + 4, yy + 4, CELL - 8, 4, '#829aa9');
                        gameRect(xx + 4, yy + 10, CELL - 8, CELL - 15, '#40596d');
                        gameRect(xx + 7, yy + 8, 4, 4, '#b2c3cb');
                        gameRect(xx + CELL - 11, yy + 8, 4, 4, '#b2c3cb');
                        gameRect(xx + 4, yy + CELL - 7, CELL - 8, 3, '#1e2d3a');
                    }
            }
            else {
                gameRect(b.x, b.y, b.w, b.h, '#8b909e');
                gameRect(b.x + 5, b.y + 5, b.w - 10, b.h - 10, '#b9c0c9');
                gameRect(b.x + 10, b.y + 17, 8, 5, '#747d8b');
            }
        }
    gameRect(state.gameGoal.x, state.gameGoal.y, state.gameGoal.w, state.gameGoal.h, '#66506e');
    gameRect(state.gameGoal.x + 9, state.gameGoal.y + 12, state.gameGoal.w - 18, state.gameGoal.h - 12, '#f5d77b');
    gameRect(state.gameGoal.x + 20, state.gameGoal.y + 26, 15, state.gameGoal.h - 26, '#a97b45');
    for (const d of state.gameDecorations)
        drawArmorBoss(d.x - state.gameCamera, d.y, d.w, d.h);
    for (const e of state.gameEnemies)
        if (e.alive && e !== state.gamePossessed) {
            const x = e.x - state.gameCamera, y = e.y;
            state.ctx.globalAlpha = 1;
            if (e.type === 'dragonBoss' && (e.stunTimer || 0) > 0 && Math.floor(e.stunTimer / 3) % 2 === 0) {
                state.ctx.shadowColor = '#a9f4ff';
                state.ctx.shadowBlur = 20;
            }
            if (isBossType(e.type) && e.dying)
                state.ctx.globalAlpha = Math.floor(e.deathTimer / 6) % 2 ? .18 : .95;
            if (['beetle', 'wisp', 'bird', 'mage'].includes(e.type)) {
                state.ctx.shadowColor = 'rgba(255,224,92,.9)';
                state.ctx.shadowBlur = 13;
            }
            if (e.type === 'armorBoss') {
                const armorAlpha = state.ctx.globalAlpha;
                if (e.armorInvuln > 0 && Math.floor(e.armorInvuln / 6) % 2 === 0)
                    state.ctx.globalAlpha = armorAlpha * .38;
                drawArmorBoss(x, y, e.w, e.h, e.facing || -1);
                state.ctx.globalAlpha = armorAlpha;
                state.ctx.fillStyle = '#1b2b39';
                state.ctx.fillRect(x + 12, y - 22, e.w - 24, 8);
                state.ctx.fillStyle = '#ef5960';
                state.ctx.fillRect(x + 12, y - 22, (e.w - 24) * (e.hp / e.maxHp), 8);
                state.ctx.fillStyle = '#fff';
                state.ctx.font = 'bold 13px sans-serif';
                state.ctx.textAlign = 'center';
                state.ctx.fillText('アーマー  ' + e.hp + ' / 5', x + e.w / 2, y - 27);
                state.ctx.textAlign = 'left';
            }
            else if (e.type === 'bird') {
                state.ctx.fillStyle = '#d84f54';
                state.ctx.beginPath();
                state.ctx.ellipse(x + 20, y + 18, 16, 12, 0, 0, 7);
                state.ctx.fill();
                state.ctx.fillStyle = '#f17864';
                state.ctx.beginPath();
                state.ctx.ellipse(x + 16, y + 10, 10, 8, -.3, Math.PI, Math.PI * 2);
                state.ctx.fill();
                state.ctx.fillStyle = '#ffcf74';
                state.ctx.beginPath();
                state.ctx.moveTo(x + 31, y + 15);
                state.ctx.lineTo(x + 41, y + 18);
                state.ctx.lineTo(x + 31, y + 21);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.fillStyle = '#fff1cf';
                state.ctx.fillRect(x + 24, y + 12, 5, 5);
                state.ctx.fillStyle = '#372c42';
                state.ctx.fillRect(x + 27, y + 14, 2, 2);
            }
            else if (e.type === 'drone') {
                state.ctx.fillStyle = '#aab6ba';
                state.ctx.strokeStyle = '#435660';
                state.ctx.lineWidth = 2;
                state.ctx.beginPath();
                state.ctx.moveTo(x + 12, y + 2);
                state.ctx.lineTo(x + 24, y + 12);
                state.ctx.lineTo(x + 12, y + 22);
                state.ctx.lineTo(x, y + 12);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.fillStyle = '#8df2e7';
                state.ctx.beginPath();
                state.ctx.arc(x + 12, y + 12, 3, 0, Math.PI * 2);
                state.ctx.fill();
            }
            else if (e.type === 'redDrone') {
                state.ctx.save();
                state.ctx.shadowColor = '#ff575e';
                state.ctx.shadowBlur = 10;
                state.ctx.fillStyle = '#d8434d';
                state.ctx.strokeStyle = '#742936';
                state.ctx.lineWidth = 3;
                state.ctx.beginPath();
                state.ctx.moveTo(x + e.w / 2, y + 1);
                state.ctx.lineTo(x + e.w - 1, y + e.h / 2);
                state.ctx.lineTo(x + e.w / 2, y + e.h - 1);
                state.ctx.lineTo(x + 1, y + e.h / 2);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.shadowBlur = 0;
                state.ctx.fillStyle = '#ffc2a0';
                state.ctx.beginPath();
                state.ctx.arc(x + e.w / 2, y + e.h / 2, 6, 0, Math.PI * 2);
                state.ctx.fill();
                state.ctx.fillStyle = '#ff9b65';
                state.ctx.fillRect(x - 4, y + e.h / 2 - 3, 5, 6);
                state.ctx.fillRect(x + e.w - 1, y + e.h / 2 - 3, 5, 6);
                state.ctx.restore();
            }
            else if (e.type === 'dragonBoss') {
                drawDragonBoss(x, y, e.w, e.h, e.facing || -1, e.phase, e.hp <= 6, e.phaseTransition || 0);
                if (!e.dying && e.phaseTwo && e.iceStage === 'destroyCharge') {
                    const charge = Math.min(1, (e.chargeTimer || 0) / 300), pulse = 1 + Math.sin((e.chargeTimer || 0) * .22) * .16, orbX = x + e.w * ((e.facing || -1) < 0 ? .22 : .78), orbY = y + e.h * .43, orbR = (5 + charge * 13) * pulse;
                    state.ctx.save();
                    state.ctx.globalCompositeOperation = 'lighter';
                    state.ctx.strokeStyle = 'rgba(191,119,255,' + (.35 + charge * .5) + ')';
                    state.ctx.lineWidth = 2 + charge * 2;
                    state.ctx.beginPath();
                    state.ctx.arc(orbX, orbY, orbR * 1.75 + (1 - charge) * 5 + (e.chargeTimer % 18) * .12, 0, Math.PI * 2);
                    state.ctx.stroke();
                    state.ctx.strokeStyle = 'rgba(226,194,255,' + (.45 + charge * .45) + ')';
                    state.ctx.lineWidth = 1.5;
                    state.ctx.beginPath();
                    state.ctx.arc(orbX, orbY, orbR * 1.2, -(e.chargeTimer || 0) * .035, (e.chargeTimer || 0) * .035 + Math.PI * 1.65);
                    state.ctx.stroke();
                    state.ctx.shadowColor = '#b66aff';
                    state.ctx.shadowBlur = 14 + charge * 24;
                    state.ctx.fillStyle = '#8b39e8';
                    state.ctx.beginPath();
                    state.ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
                    state.ctx.fill();
                    state.ctx.fillStyle = '#f2dcff';
                    state.ctx.beginPath();
                    state.ctx.arc(orbX - 2, orbY - 2, orbR * .42, 0, Math.PI * 2);
                    state.ctx.fill();
                    for (let i = 0; i < 8; i++) {
                        const a = (e.chargeTimer || 0) * .055 + i * Math.PI / 4, rr = orbR * 1.8 + Math.sin((e.chargeTimer || 0) * .08 + i) * 4;
                        state.ctx.globalAlpha = .35 + charge * .6;
                        state.ctx.fillStyle = i % 2 ? '#d5a5ff' : '#fff0ff';
                        state.ctx.beginPath();
                        state.ctx.arc(orbX + Math.cos(a) * rr, orbY + Math.sin(a) * rr, 1.5 + charge * 2, 0, Math.PI * 2);
                        state.ctx.fill();
                    }
                    state.ctx.restore();
                }
                if (!e.dying) {
                    state.ctx.fillStyle = '#21152e';
                    state.ctx.fillRect(x + 12, y - 19, e.w - 24, 8);
                    state.ctx.fillStyle = e.hp <= 6 ? '#65d9ed' : '#e85b62';
                    state.ctx.fillRect(x + 12, y - 19, (e.w - 24) * (e.hp / e.maxHp), 8);
                    state.ctx.fillStyle = '#fff';
                    state.ctx.font = 'bold 14px sans-serif';
                    state.ctx.textAlign = 'center';
                    state.ctx.fillText('ティアマット ' + e.hp + ' / ' + e.maxHp, x + e.w / 2, y - 24);
                    state.ctx.textAlign = 'left';
                }
            }
            else if (e.type === 'boss') {
                state.ctx.save();
                state.ctx.shadowColor = '#f25361';
                state.ctx.shadowBlur = 12;
                state.ctx.fillStyle = '#1c2d3b';
                state.ctx.strokeStyle = '#101e29';
                state.ctx.lineWidth = 5;
                state.ctx.beginPath();
                state.ctx.moveTo(x + 40, y + 5);
                state.ctx.lineTo(x + 120, y + 5);
                state.ctx.lineTo(x + 155, y + 40);
                state.ctx.lineTo(x + 155, y + 120);
                state.ctx.lineTo(x + 120, y + 155);
                state.ctx.lineTo(x + 40, y + 155);
                state.ctx.lineTo(x + 5, y + 120);
                state.ctx.lineTo(x + 5, y + 40);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.shadowBlur = 0;
                state.ctx.fillStyle = '#617b8d';
                state.ctx.strokeStyle = '#293d4d';
                state.ctx.lineWidth = 4;
                state.ctx.beginPath();
                state.ctx.moveTo(x + 48, y + 20);
                state.ctx.lineTo(x + 112, y + 20);
                state.ctx.lineTo(x + 140, y + 48);
                state.ctx.lineTo(x + 140, y + 112);
                state.ctx.lineTo(x + 112, y + 140);
                state.ctx.lineTo(x + 48, y + 140);
                state.ctx.lineTo(x + 20, y + 112);
                state.ctx.lineTo(x + 20, y + 48);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.fillStyle = '#344b5e';
                state.ctx.beginPath();
                state.ctx.moveTo(x + 58, y + 34);
                state.ctx.lineTo(x + 102, y + 34);
                state.ctx.lineTo(x + 126, y + 58);
                state.ctx.lineTo(x + 126, y + 102);
                state.ctx.lineTo(x + 102, y + 126);
                state.ctx.lineTo(x + 58, y + 126);
                state.ctx.lineTo(x + 34, y + 102);
                state.ctx.lineTo(x + 34, y + 58);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.strokeStyle = '#90a8b5';
                state.ctx.lineWidth = 3;
                for (const a of [[48, 48], [112, 48], [112, 112], [48, 112]]) {
                    state.ctx.beginPath();
                    state.ctx.moveTo(x + 80, y + 80);
                    state.ctx.lineTo(x + a[0], y + a[1]);
                    state.ctx.stroke();
                }
                state.ctx.fillStyle = '#d74858';
                state.ctx.strokeStyle = '#ff9c70';
                state.ctx.lineWidth = 5;
                state.ctx.beginPath();
                state.ctx.arc(x + 80, y + 80, 29, 0, Math.PI * 2);
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.fillStyle = '#ffe38a';
                state.ctx.beginPath();
                state.ctx.arc(x + 80, y + 80, 15, 0, Math.PI * 2);
                state.ctx.fill();
                state.ctx.fillStyle = '#8ce8ef';
                for (const [lx, ly] of [[29, 29], [131, 29], [131, 131], [29, 131]]) {
                    state.ctx.beginPath();
                    state.ctx.arc(x + lx, y + ly, 5, 0, Math.PI * 2);
                    state.ctx.fill();
                }
                state.ctx.fillStyle = '#ff9256';
                const flare = 4 + Math.sin(e.phase * 5) * 3;
                state.ctx.fillRect(x + 49, y + 151, 18, flare);
                state.ctx.fillRect(x + 93, y + 151, 18, flare);
                if (!e.dying) {
                    state.ctx.fillStyle = '#182733';
                    state.ctx.fillRect(x + 18, y - 17, e.w - 36, 8);
                    state.ctx.fillStyle = '#ef5360';
                    state.ctx.fillRect(x + 18, y - 17, (e.w - 36) * (e.hp / 40), 8);
                    state.ctx.fillStyle = '#fff';
                    state.ctx.font = 'bold 14px sans-serif';
                    state.ctx.textAlign = 'center';
                    state.ctx.fillText('HP ' + e.hp + ' / 40', x + e.w / 2, y - 22);
                    state.ctx.textAlign = 'left';
                }
                state.ctx.restore();
            }
            else if (e.type === 'bigDrone') {
                state.ctx.fillStyle = '#374957';
                state.ctx.strokeStyle = '#1d2d39';
                state.ctx.lineWidth = 5;
                state.ctx.beginPath();
                state.ctx.moveTo(x + e.w / 2, y + 2);
                state.ctx.lineTo(x + e.w - 2, y + e.h / 2);
                state.ctx.lineTo(x + e.w / 2, y + e.h - 2);
                state.ctx.lineTo(x + 2, y + e.h / 2);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.fillStyle = '#91a6b2';
                state.ctx.beginPath();
                state.ctx.moveTo(x + e.w / 2, y + 12);
                state.ctx.lineTo(x + e.w - 12, y + e.h / 2);
                state.ctx.lineTo(x + e.w / 2, y + e.h - 12);
                state.ctx.lineTo(x + 12, y + e.h / 2);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.fillStyle = '#db4653';
                state.ctx.beginPath();
                state.ctx.moveTo(x + e.w / 2, y + 22);
                state.ctx.lineTo(x + e.w - 22, y + e.h / 2);
                state.ctx.lineTo(x + e.w / 2, y + e.h - 22);
                state.ctx.lineTo(x + 22, y + e.h / 2);
                state.ctx.closePath();
                state.ctx.fill();
                state.ctx.fillStyle = '#ffe377';
                state.ctx.beginPath();
                state.ctx.arc(x + e.w / 2, y + e.h / 2, 8, 0, Math.PI * 2);
                state.ctx.fill();
                state.ctx.fillStyle = '#b8c7cf';
                state.ctx.fillRect(x + 8, y + e.h / 2 - 7, 15, 14);
                state.ctx.fillRect(x + e.w - 23, y + e.h / 2 - 7, 15, 14);
                state.ctx.fillStyle = '#202a34';
                state.ctx.fillRect(x + 6, y - 13, e.w, 6);
                state.ctx.fillStyle = '#fa5961';
                state.ctx.fillRect(x + 6, y - 13, e.w * (e.hp / 3), 6);
                state.ctx.fillStyle = '#fff';
                state.ctx.font = 'bold 13px sans-serif';
                state.ctx.textAlign = 'center';
                state.ctx.fillText('' + e.hp + '/3', x + e.w / 2, y - 18);
                state.ctx.textAlign = 'left';
            }
            else if (e.type === 'beetle') {
                state.ctx.fillStyle = '#a6c96a';
                state.ctx.strokeStyle = '#78964d';
                state.ctx.lineWidth = 1;
                state.ctx.beginPath();
                state.ctx.ellipse(x + 19, y + 24, 19, 13, 0, 0, Math.PI * 2);
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.fillStyle = '#34452f';
                state.ctx.beginPath();
                state.ctx.arc(x + 14, y + 22, 1.6, 0, Math.PI * 2);
                state.ctx.arc(x + 24, y + 22, 1.6, 0, Math.PI * 2);
                state.ctx.fill();
            }
            else if (e.type === 'wisp')
                drawSheetGhost(x, y, e.w, e.h);
            else if (e.type === 'mage')
                drawMage(x, y, e.w, e.h, e.facing, -1);
            else if (e.type === 'bat')
                drawBatEnemy(x, y, e.w, e.h, e.dir);
            else if (['rabbit', 'archer', 'witch'].includes(e.type))
                drawRoundEnemy(x, y, e.type, e.facing ?? -1);
            else if (e.type === 'enemySlime') {
                state.ctx.fillStyle = '#252a33';
                state.ctx.strokeStyle = '#10141b';
                state.ctx.lineWidth = 2;
                state.ctx.beginPath();
                state.ctx.ellipse(x + 19, y + 24, 19, 13, 0, 0, Math.PI * 2);
                state.ctx.fill();
                state.ctx.stroke();
                state.ctx.fillStyle = '#e1e6eb';
                state.ctx.beginPath();
                state.ctx.arc(x + 14, y + 22, 1.8, 0, Math.PI * 2);
                state.ctx.arc(x + 24, y + 22, 1.8, 0, Math.PI * 2);
                state.ctx.fill();
            }
            state.ctx.shadowBlur = 0;
            state.ctx.shadowColor = 'transparent';
        }
    state.ctx.globalAlpha = 1;
    for (const fx of state.gameBlastEffects) {
        const alpha = Math.max(0, fx.life / fx.maxLife), sx = fx.x - state.gameCamera;
        state.ctx.save();
        state.ctx.globalAlpha = alpha;
        if (fx.kind === 'ring') {
            state.ctx.strokeStyle = fx.color;
            state.ctx.lineWidth = 3;
            state.ctx.beginPath();
            state.ctx.arc(sx, fx.y, fx.r + (1 - alpha) * 34, 0, Math.PI * 2);
            state.ctx.stroke();
        }
        else {
            state.ctx.shadowColor = fx.color;
            state.ctx.shadowBlur = 10;
            state.ctx.fillStyle = fx.color;
            state.ctx.beginPath();
            state.ctx.arc(sx, fx.y, fx.r * alpha + .8, 0, Math.PI * 2);
            state.ctx.fill();
        }
        state.ctx.restore();
    }
    for (const shot of state.gameEnemyShots) {
        const sx = shot.x - state.gameCamera, sy = shot.y;
        if (shot.kind === 'thrownStone') {
            state.ctx.save();
            state.ctx.translate(sx, sy);
            state.ctx.rotate(Math.atan2(shot.vy, shot.vx));
            state.ctx.fillStyle = '#777f8d';
            state.ctx.strokeStyle = '#414955';
            state.ctx.lineWidth = 2;
            state.ctx.beginPath();
            state.ctx.moveTo(-8, -4);
            state.ctx.lineTo(-3, -8);
            state.ctx.lineTo(7, -5);
            state.ctx.lineTo(9, 3);
            state.ctx.lineTo(1, 8);
            state.ctx.lineTo(-7, 5);
            state.ctx.closePath();
            state.ctx.fill();
            state.ctx.stroke();
            state.ctx.restore();
        }
        else if (shot.kind === 'witchFire') {
            state.ctx.save();
            state.ctx.shadowColor = '#ff5b27';
            state.ctx.shadowBlur = 14;
            state.ctx.fillStyle = '#f04b27';
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.fillStyle = '#ffd05c';
            state.ctx.beginPath();
            state.ctx.arc(sx - 2, sy - 2, shot.r * .48, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.restore();
        }
        else if (shot.kind === 'armorMissile') {
            for (let i = shot.trail.length - 1; i >= 0; i--) {
                const t = shot.trail[i], fade = 1 - i / (shot.trail.length + 1);
                state.ctx.globalAlpha = .12 + .28 * fade;
                state.ctx.fillStyle = '#ff9c57';
                state.ctx.beginPath();
                state.ctx.arc(t.x - state.gameCamera, t.y, shot.r * (.25 + .35 * fade), 0, Math.PI * 2);
                state.ctx.fill();
            }
            state.ctx.globalAlpha = 1;
            state.ctx.save();
            state.ctx.translate(sx, sy);
            state.ctx.rotate(Math.atan2(shot.vy, shot.vx));
            state.ctx.shadowColor = '#ff633e';
            state.ctx.shadowBlur = 10;
            state.ctx.fillStyle = '#d9473e';
            state.ctx.beginPath();
            state.ctx.moveTo(11, 0);
            state.ctx.lineTo(1, -5);
            state.ctx.lineTo(-8, -4);
            state.ctx.lineTo(-8, 4);
            state.ctx.lineTo(1, 5);
            state.ctx.closePath();
            state.ctx.fill();
            state.ctx.fillStyle = '#ffd06a';
            state.ctx.beginPath();
            state.ctx.moveTo(-8, -3);
            state.ctx.lineTo(-14, 0);
            state.ctx.lineTo(-8, 3);
            state.ctx.closePath();
            state.ctx.fill();
            state.ctx.fillStyle = '#dbeaf1';
            state.ctx.fillRect(-1, -2, 5, 2);
            state.ctx.restore();
        }
        else if (shot.kind === 'dragonDestroyer') {
            state.ctx.save();
            state.ctx.shadowColor = '#a85cff';
            state.ctx.shadowBlur = 22;
            state.ctx.fillStyle = '#7827d8';
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.strokeStyle = '#e6caff';
            state.ctx.lineWidth = 3;
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r * .68, 0, Math.PI * 2);
            state.ctx.stroke();
            state.ctx.restore();
        }
        else if (shot.kind === 'dragonFire') {
            state.ctx.save();
            state.ctx.shadowColor = '#ff572d';
            state.ctx.shadowBlur = 16;
            state.ctx.fillStyle = '#ed452b';
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.fillStyle = '#ffd45e';
            state.ctx.beginPath();
            state.ctx.arc(sx - 2, sy - 2, shot.r * .48, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.restore();
        }
        else if (shot.kind === 'dragonIcicle') {
            state.ctx.save();
            state.ctx.translate(sx, sy);
            state.ctx.rotate(Math.PI);
            state.ctx.shadowColor = '#8beaff';
            state.ctx.shadowBlur = 12;
            state.ctx.fillStyle = '#b9f4ff';
            state.ctx.strokeStyle = '#4caecb';
            state.ctx.lineWidth = 2;
            state.ctx.beginPath();
            state.ctx.moveTo(0, -17);
            state.ctx.lineTo(8, 7);
            state.ctx.lineTo(4, 12);
            state.ctx.lineTo(-5, 12);
            state.ctx.lineTo(-8, 7);
            state.ctx.closePath();
            state.ctx.fill();
            state.ctx.stroke();
            state.ctx.restore();
        }
        else if (shot.kind === 'armorShell') {
            for (let i = shot.trail.length - 1; i >= 0; i--) {
                const t = shot.trail[i], fade = 1 - i / (shot.trail.length + 1);
                state.ctx.globalAlpha = .12 + .28 * fade;
                state.ctx.fillStyle = '#ff9d58';
                state.ctx.beginPath();
                state.ctx.arc(t.x - state.gameCamera, t.y, shot.r * (.35 + .5 * fade), 0, Math.PI * 2);
                state.ctx.fill();
            }
            state.ctx.globalAlpha = 1;
            state.ctx.fillStyle = 'rgba(255,119,55,.25)';
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r * 1.8, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.fillStyle = '#ed713e';
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.strokeStyle = '#ffd18a';
            state.ctx.lineWidth = 3;
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r * .68, 0, Math.PI * 2);
            state.ctx.stroke();
            state.ctx.fillStyle = '#fff1c2';
            state.ctx.beginPath();
            state.ctx.arc(sx - 4, sy - 4, shot.r * .28, 0, Math.PI * 2);
            state.ctx.fill();
        }
        else {
            for (let i = shot.trail.length - 1; i >= 0; i--) {
                const t = shot.trail[i], fade = 1 - i / (shot.trail.length + 1);
                state.ctx.globalAlpha = .12 + .32 * fade;
                state.ctx.fillStyle = i % 2 ? '#54c9ff' : '#9beaff';
                state.ctx.beginPath();
                state.ctx.arc(t.x - state.gameCamera, t.y, shot.r * (.3 + .5 * fade), 0, Math.PI * 2);
                state.ctx.fill();
            }
            state.ctx.globalAlpha = 1;
            state.ctx.fillStyle = 'rgba(55,166,255,.28)';
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r * 2, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.fillStyle = '#39aef5';
            state.ctx.beginPath();
            state.ctx.arc(sx, sy, shot.r, 0, Math.PI * 2);
            state.ctx.fill();
            state.ctx.fillStyle = '#e8fbff';
            state.ctx.beginPath();
            state.ctx.arc(sx - 2, sy - 2, shot.r * .45, 0, Math.PI * 2);
            state.ctx.fill();
        }
    }
    for (const shot of state.gameShots) {
        if (shot.kind === 'reflectedIceBlock') {
            const sx = shot.x - state.gameCamera;
            state.ctx.save();
            state.ctx.translate(sx, shot.y);
            state.ctx.rotate(Math.atan2(shot.vy, shot.vx) * .25);
            state.ctx.shadowColor = '#79e7fa';
            state.ctx.shadowBlur = 15;
            state.ctx.fillStyle = '#83e3f3';
            state.ctx.strokeStyle = '#e5fcff';
            state.ctx.lineWidth = 3;
            state.ctx.fillRect(-shot.r, -shot.r, shot.r * 2, shot.r * 2);
            state.ctx.strokeRect(-shot.r, -shot.r, shot.r * 2, shot.r * 2);
            state.ctx.fillStyle = '#dffcff';
            state.ctx.fillRect(-shot.r + 5, -shot.r + 5, shot.r * .8, 4);
            state.ctx.fillStyle = '#55bfd8';
            state.ctx.fillRect(2, 0, 4, shot.r);
            state.ctx.restore();
            continue;
        }
        const aqua = shot.kind === 'reflectedIcicle', destroyer = shot.kind === 'reflectedDestroyer', stone = shot.kind === 'reflectedStone', ice = shot.kind === 'reflectedIceBlock';
        for (let i = shot.trail.length - 1; i >= 0; i--) {
            const t = shot.trail[i], fade = 1 - i / (shot.trail.length + 1);
            state.ctx.globalAlpha = .16 + .42 * fade;
            state.ctx.fillStyle = ice ? (i % 2 ? '#65cfe5' : '#d9fbff') : destroyer ? (i % 2 ? '#c28aff' : '#f0d7ff') : aqua ? (i % 2 ? '#53dff5' : '#b8f8ff') : stone ? (i % 2 ? '#8997a5' : '#dce5ed') : (i % 2 ? '#ff713e' : '#ffd05c');
            state.ctx.beginPath();
            state.ctx.arc(t.x - state.gameCamera, t.y, shot.r * (.35 + .55 * fade), 0, Math.PI * 2);
            state.ctx.fill();
        }
        state.ctx.globalAlpha = 1;
        state.ctx.fillStyle = ice ? 'rgba(95,220,245,.42)' : destroyer ? 'rgba(177,104,255,.38)' : aqua ? 'rgba(75,220,245,.34)' : stone ? 'rgba(160,178,194,.38)' : 'rgba(255,105,45,.32)';
        state.ctx.beginPath();
        state.ctx.arc(shot.x - state.gameCamera, shot.y, shot.r * 1.8, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillStyle = ice ? '#82e5f5' : destroyer ? '#a65cff' : aqua ? '#42cde8' : stone ? '#9eacba' : '#ff713e';
        state.ctx.beginPath();
        state.ctx.arc(shot.x - state.gameCamera, shot.y, shot.r, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillStyle = ice ? '#f2ffff' : destroyer ? '#f4eaff' : aqua ? '#e2fdff' : stone ? '#f4f7fa' : '#fff0a2';
        state.ctx.beginPath();
        state.ctx.arc(shot.x - state.gameCamera - 2, shot.y - 2, shot.r * .45, 0, Math.PI * 2);
        state.ctx.fill();
    }
    const p = state.gamePlayer, px = p.x - state.gameCamera, py = p.y;
    state.ctx.globalAlpha = p.invuln > 0 && Math.floor(p.invuln / 5) % 2 === 0 ? .35 : 1;
    if (p.form === 'bird') {
        state.ctx.save();
        state.ctx.translate(px + p.w / 2, py + p.h / 2);
        if (p.facing < 0)
            state.ctx.scale(-1, 1);
        state.ctx.fillStyle = '#d84f54';
        state.ctx.beginPath();
        state.ctx.ellipse(0, 0, 17, 12, 0, 0, 7);
        state.ctx.fill();
        state.ctx.fillStyle = '#f17864';
        state.ctx.beginPath();
        state.ctx.ellipse(-4, -8, 10, 8, -.4, Math.PI, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillStyle = '#ffcf74';
        state.ctx.beginPath();
        state.ctx.moveTo(13, -3);
        state.ctx.lineTo(25, 0);
        state.ctx.lineTo(13, 4);
        state.ctx.closePath();
        state.ctx.fill();
        state.ctx.fillStyle = '#fff1cf';
        state.ctx.fillRect(6, -7, 5, 5);
        state.ctx.fillStyle = '#372c42';
        state.ctx.fillRect(8, -5, 2, 2);
        state.ctx.restore();
    }
    else if (p.form === 'human') {
        state.ctx.fillStyle = '#e4a36e';
        state.ctx.fillRect(px + 7, py, 17, 16);
        state.ctx.fillStyle = '#3156a5';
        state.ctx.fillRect(px + 4, py + 16, 23, 21);
        state.ctx.fillStyle = '#e8d9b6';
        state.ctx.fillRect(px + 5, py + 37, 8, 9);
        state.ctx.fillRect(px + 19, py + 37, 8, 9);
        state.ctx.fillStyle = '#5b352b';
        state.ctx.fillRect(px + 5, py - 3, 19, 7);
    }
    else if (p.form === 'beetle') {
        state.ctx.fillStyle = '#a6c96a';
        state.ctx.strokeStyle = '#78964d';
        state.ctx.lineWidth = 1;
        state.ctx.beginPath();
        state.ctx.ellipse(px + p.w / 2, py + 31, p.w * .48, 11, 0, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.stroke();
        state.ctx.fillStyle = '#34452f';
        state.ctx.beginPath();
        state.ctx.arc(px + p.w * .38, py + 29, 1.5, 0, Math.PI * 2);
        state.ctx.arc(px + p.w * .68, py + 29, 1.5, 0, Math.PI * 2);
        state.ctx.fill();
    }
    else if (p.form === 'wisp')
        drawSheetGhost(px, py, p.w, p.h);
    else if (p.form === 'mage')
        drawMage(px, py, p.w, p.h, p.facing, p.shieldTimer || 0);
    if (p.healFlash > 0 && Math.floor(p.healFlash / 6) % 2 === 0) {
        state.ctx.save();
        state.ctx.globalAlpha = .42;
        state.ctx.fillStyle = '#ff62b5';
        state.ctx.beginPath();
        state.ctx.roundRect(px + 2, py + 2, p.w - 4, p.h - 4, 9);
        state.ctx.fill();
        state.ctx.restore();
        state.ctx.save();
        state.ctx.strokeStyle = '#ff69bd';
        state.ctx.lineWidth = 3;
        state.ctx.shadowColor = '#ff42aa';
        state.ctx.shadowBlur = 15;
        state.ctx.beginPath();
        state.ctx.ellipse(px + p.w / 2, py + p.h / 2, p.w * .72, p.h * .62, 0, 0, Math.PI * 2);
        state.ctx.stroke();
        state.ctx.restore();
    }
    if (state.gamePossessed) {
        state.ctx.strokeStyle = '#ffe66d';
        state.ctx.lineWidth = 3;
        state.ctx.beginPath();
        state.ctx.arc(px + 15, py + 22, 27 + Math.sin(Date.now() / 120) * 3, 0, 7);
        state.ctx.stroke();
    }
    state.ctx.globalAlpha = 1;
    state.ctx.fillStyle = '#19324b';
    state.ctx.font = 'bold 16px sans-serif';
    state.ctx.fillText(state.gameStageTitle, 22, 32);
    state.ctx.fillStyle = '#19324b';
    state.ctx.font = '13px sans-serif';
    state.ctx.fillText(state.gamePlayer.form === 'bird' ? '赤い鳥：矢印キーで飛行・Space長押しで向き固定' : state.gamePlayer.form === 'mage' ? '魔導士：Spaceで周囲（左右3マス・上3マス）の攻撃を跳ね返す' : '憑依の力で突破しよう', 22, 53);
    state.ctx.fillStyle = '#19324b';
    state.ctx.fillRect(22, 68, 180, 7);
    state.ctx.fillStyle = '#f5c85c';
    state.ctx.fillRect(22, 68, 180 * Math.min(1, p.x / state.gameGoal.x), 7);
    state.ctx.fillStyle = '#19324b';
    state.ctx.font = 'bold 17px sans-serif';
    state.ctx.fillText('HP', 218, 76);
    for (let i = 0; i < p.maxHp; i++) {
        state.ctx.fillStyle = i < p.hp ? '#ef5360' : 'rgba(25,50,75,.3)';
        state.ctx.beginPath();
        state.ctx.arc(255 + i * 23, 70, 7, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillRect(251 + i * 23, 70, 8, 7);
    }
    if (state.gameInBossRoom) {
        state.ctx.fillStyle = 'rgba(19,35,58,.62)';
        state.ctx.fillRect(GAME_W - 205, 18, 180, 32);
        state.ctx.fillStyle = '#e9f5ff';
        state.ctx.font = 'bold 15px sans-serif';
        state.ctx.textAlign = 'center';
        state.ctx.fillText('BOSS ROOM  ｜  PORTAL LINK', GAME_W - 115, 39);
        state.ctx.textAlign = 'left';
    }
    if (state.gameRoomEntryTimer > 0) {
        state.ctx.fillStyle = 'rgba(19,35,58,.68)';
        state.ctx.fillRect(GAME_W / 2 - 160, 82, 320, 48);
        state.ctx.fillStyle = '#fff';
        state.ctx.textAlign = 'center';
        state.ctx.font = 'bold 26px sans-serif';
        state.ctx.fillText('BOSS ROOM', GAME_W / 2, 114);
        state.ctx.textAlign = 'left';
    }
    if (state.gameWon) {
        state.ctx.fillStyle = 'rgba(16,32,61,0.8)';
        state.ctx.fillRect(0, 0, GAME_W, GAME_H);
        state.ctx.fillStyle = 'white';
        state.ctx.textAlign = 'center';
        state.ctx.font = 'bold 46px sans-serif';
        state.ctx.fillText('STAGE CLEAR!', GAME_W / 2, GAME_H / 2 - 10);
        state.ctx.font = '20px sans-serif';
        state.ctx.fillText('憑依の力で遺跡を突破した！', GAME_W / 2, GAME_H / 2 + 30);
        state.ctx.textAlign = 'left';
    }
}

  return { drawGame };
}
