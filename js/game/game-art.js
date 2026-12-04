/** Reusable Canvas art for characters, objects and distant scenery. */
export function createGameArt(dependencies) {
  const { state, GAME_W, dragonBossSprite } = dependencies;

function drawArmorBoss(x, y, w, h, facing = -1) {
    state.ctx.save();
    state.ctx.translate(x, y);
    if (facing > 0) {
        state.ctx.translate(w, 0);
        state.ctx.scale(-1, 1);
    }
    state.ctx.scale(w / 120, h / 160);
    state.ctx.fillStyle = 'rgba(20,35,48,.2)';
    state.ctx.beginPath();
    state.ctx.ellipse(60, 153, 47, 6, 0, 0, Math.PI * 2);
    state.ctx.fill();
    state.ctx.lineJoin = 'round';
    state.ctx.lineCap = 'round';
    state.ctx.lineWidth = 3.4;
    state.ctx.strokeStyle = '#1e3448';
    // Large back unit and legs.
    state.ctx.fillStyle = '#344b61';
    state.ctx.beginPath();
    state.ctx.moveTo(88, 45);
    state.ctx.lineTo(108, 45);
    state.ctx.lineTo(116, 57);
    state.ctx.lineTo(116, 98);
    state.ctx.lineTo(104, 108);
    state.ctx.lineTo(85, 103);
    state.ctx.lineTo(82, 62);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#7891a5';
    state.ctx.beginPath();
    state.ctx.moveTo(96, 61);
    state.ctx.lineTo(108, 61);
    state.ctx.lineTo(108, 91);
    state.ctx.lineTo(97, 97);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#dbe6e9';
    state.ctx.fillRect(89, 62, 4, 25);
    state.ctx.fillStyle = '#c49a55';
    state.ctx.fillRect(103, 94, 8, 12);
    state.ctx.fillStyle = '#5b7790';
    state.ctx.beginPath();
    state.ctx.moveTo(45, 103);
    state.ctx.lineTo(68, 105);
    state.ctx.lineTo(67, 140);
    state.ctx.lineTo(48, 144);
    state.ctx.lineTo(42, 136);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#425f78';
    state.ctx.beginPath();
    state.ctx.moveTo(69, 106);
    state.ctx.lineTo(90, 105);
    state.ctx.lineTo(92, 138);
    state.ctx.lineTo(86, 144);
    state.ctx.lineTo(68, 141);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#344b61';
    state.ctx.beginPath();
    state.ctx.moveTo(36, 137);
    state.ctx.lineTo(69, 137);
    state.ctx.lineTo(72, 147);
    state.ctx.lineTo(65, 152);
    state.ctx.lineTo(30, 152);
    state.ctx.lineTo(27, 146);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.beginPath();
    state.ctx.moveTo(68, 138);
    state.ctx.lineTo(97, 138);
    state.ctx.lineTo(103, 147);
    state.ctx.lineTo(98, 152);
    state.ctx.lineTo(67, 152);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#aabcc6';
    state.ctx.fillRect(38, 145, 27, 3);
    state.ctx.fillRect(73, 145, 22, 3);
    // Torso angled toward the left.
    state.ctx.fillStyle = '#5f7b93';
    state.ctx.beginPath();
    state.ctx.moveTo(43, 59);
    state.ctx.lineTo(84, 58);
    state.ctx.lineTo(92, 76);
    state.ctx.lineTo(88, 101);
    state.ctx.lineTo(73, 111);
    state.ctx.lineTo(47, 106);
    state.ctx.lineTo(39, 88);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#7892a5';
    state.ctx.beginPath();
    state.ctx.moveTo(48, 64);
    state.ctx.lineTo(78, 64);
    state.ctx.lineTo(84, 88);
    state.ctx.lineTo(75, 103);
    state.ctx.lineTo(52, 99);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#c29e5d';
    state.ctx.fillRect(56, 73, 23, 26);
    state.ctx.strokeRect(56, 73, 23, 26);
    state.ctx.fillStyle = '#f2d88d';
    state.ctx.fillRect(61, 78, 13, 16);
    state.ctx.fillStyle = '#d8c077';
    state.ctx.fillRect(44, 102, 13, 3);
    state.ctx.fillRect(73, 105, 10, 3);
    // Horizontal left-pointing arm beam cannon.
    state.ctx.fillStyle = '#71899d';
    state.ctx.beginPath();
    state.ctx.moveTo(31, 63);
    state.ctx.lineTo(53, 66);
    state.ctx.lineTo(47, 88);
    state.ctx.lineTo(31, 92);
    state.ctx.lineTo(24, 82);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#506b83';
    state.ctx.beginPath();
    state.ctx.moveTo(5, 68);
    state.ctx.lineTo(33, 68);
    state.ctx.lineTo(46, 73);
    state.ctx.lineTo(46, 83);
    state.ctx.lineTo(34, 89);
    state.ctx.lineTo(5, 88);
    state.ctx.lineTo(1, 84);
    state.ctx.lineTo(1, 73);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#71899d';
    state.ctx.beginPath();
    state.ctx.moveTo(2, 69);
    state.ctx.lineTo(12, 70);
    state.ctx.lineTo(13, 86);
    state.ctx.lineTo(2, 87);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#263b50';
    state.ctx.fillRect(1, 73, 4, 10);
    state.ctx.fillStyle = '#70c6d0';
    state.ctx.beginPath();
    state.ctx.ellipse(3, 78, 1.5, 3.4, 0, 0, Math.PI * 2);
    state.ctx.fill();
    state.ctx.fillStyle = '#d2af67';
    state.ctx.fillRect(16, 69, 4, 18);
    state.ctx.strokeStyle = '#d1dee3';
    state.ctx.lineWidth = 2.5;
    state.ctx.beginPath();
    state.ctx.moveTo(23, 72);
    state.ctx.lineTo(37, 72);
    state.ctx.stroke();
    state.ctx.lineWidth = 3.4;
    state.ctx.strokeStyle = '#1e3448';
    // Big left-facing helmet, visor, and round sensor.
    state.ctx.fillStyle = '#748da2';
    state.ctx.beginPath();
    state.ctx.moveTo(32, 15);
    state.ctx.lineTo(59, 10);
    state.ctx.lineTo(76, 14);
    state.ctx.lineTo(89, 25);
    state.ctx.lineTo(87, 45);
    state.ctx.lineTo(79, 53);
    state.ctx.lineTo(63, 59);
    state.ctx.lineTo(39, 54);
    state.ctx.lineTo(28, 45);
    state.ctx.lineTo(24, 31);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#93a8b6';
    state.ctx.beginPath();
    state.ctx.moveTo(35, 18);
    state.ctx.lineTo(58, 13);
    state.ctx.lineTo(73, 16);
    state.ctx.lineTo(57, 27);
    state.ctx.lineTo(36, 32);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#70c6d0';
    state.ctx.beginPath();
    state.ctx.moveTo(28, 27);
    state.ctx.lineTo(67, 23);
    state.ctx.lineTo(65, 41);
    state.ctx.lineTo(29, 46);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#e0ba6d';
    state.ctx.beginPath();
    state.ctx.moveTo(28, 28);
    state.ctx.lineTo(17, 30);
    state.ctx.lineTo(17, 41);
    state.ctx.lineTo(29, 43);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#aebdc5';
    state.ctx.beginPath();
    state.ctx.arc(76, 22, 12, 0, Math.PI * 2);
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#263b50';
    state.ctx.beginPath();
    state.ctx.arc(76, 22, 7, 0, Math.PI * 2);
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#d2af67';
    state.ctx.beginPath();
    state.ctx.moveTo(82, 18);
    state.ctx.lineTo(99, 16);
    state.ctx.lineTo(89, 23);
    state.ctx.lineTo(81, 22);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#d4dfe3';
    state.ctx.fillRect(47, 50, 23, 3);
    state.ctx.restore();
}

function drawDragonBoss(x, y, w, h, facing = -1, phase = 0, iceForm = false, transition = 0) {
    if (!dragonBossSprite.complete || !dragonBossSprite.naturalWidth)
        return;
    state.ctx.save();
    const bob = 0;
    if (facing > 0) {
        state.ctx.translate(x + w, y);
        state.ctx.scale(-1, 1);
    }
    else
        state.ctx.translate(x, y);
    const dw = w, dh = h * (dragonBossSprite.height / dragonBossSprite.width);
    state.ctx.filter = iceForm ? 'hue-rotate(-95deg) saturate(1.3) brightness(1.12)' : 'none';
    state.ctx.drawImage(dragonBossSprite, 0, (h - dh) / 2 + bob, dw, dh);
    state.ctx.filter = 'none';
    if (transition > 0) {
        const a = Math.min(0.72, transition / 90 * .72);
        state.ctx.globalAlpha = a;
        state.ctx.globalCompositeOperation = 'source-atop';
        state.ctx.fillStyle = '#9af2ff';
        state.ctx.fillRect(0, 0, dw, dh);
        state.ctx.globalCompositeOperation = 'source-over';
        state.ctx.globalAlpha = 1;
    }
    state.ctx.restore();
}

function gameRect(x, y, w, h, c) { state.ctx.fillStyle = c; state.ctx.fillRect(Math.round(x - state.gameCamera), Math.round(y), w, h); }

function drawSheetGhost(x, y, w, h) {
    const cx = x + w / 2;
    state.ctx.save();
    state.ctx.fillStyle = '#f5f6f1';
    state.ctx.strokeStyle = '#98a4a1';
    state.ctx.lineWidth = 1.5;
    state.ctx.beginPath();
    state.ctx.moveTo(x + w * .08, y + h * .98);
    state.ctx.lineTo(x + w * .08, y + h * .43);
    state.ctx.bezierCurveTo(x + w * .08, y + h * .16, x + w * .25, y + h * .03, cx, y + h * .03);
    state.ctx.bezierCurveTo(x + w * .75, y + h * .03, x + w * .92, y + h * .16, x + w * .92, y + h * .43);
    state.ctx.lineTo(x + w * .92, y + h * .98);
    state.ctx.quadraticCurveTo(x + w * .78, y + h * .78, x + w * .62, y + h * .98);
    state.ctx.quadraticCurveTo(cx, y + h * .78, x + w * .38, y + h * .98);
    state.ctx.quadraticCurveTo(x + w * .22, y + h * .78, x + w * .08, y + h * .98);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#34414a';
    for (const ex of [cx - w * .14, cx + w * .14]) {
        state.ctx.beginPath();
        state.ctx.ellipse(ex, y + h * .46, Math.max(1.3, w * .055), Math.max(1.8, h * .07), 0, 0, Math.PI * 2);
        state.ctx.fill();
    }
    state.ctx.restore();
}

function drawMage(x, y, w, h, facing = -1, shield = 0) {
    state.ctx.save();
    if (facing > 0) {
        state.ctx.translate(x + w, y);
        state.ctx.scale(-1, 1);
    }
    else
        state.ctx.translate(x, y);
    // Hooded black mantle: broad shoulder cape, pointed robe hem and deep hood opening.
    state.ctx.shadowColor = shield > 0 ? '#c4adff' : '#8d78d8';
    state.ctx.shadowBlur = shield > 0 ? 23 : 12;
    state.ctx.fillStyle = '#11101b';
    state.ctx.strokeStyle = '#05050b';
    state.ctx.lineWidth = 2;
    state.ctx.beginPath();
    state.ctx.moveTo(18, 5);
    state.ctx.quadraticCurveTo(8, 6, 5, 17);
    state.ctx.lineTo(1, 34);
    state.ctx.quadraticCurveTo(8, 37, 13, 35);
    state.ctx.lineTo(19, 40);
    state.ctx.lineTo(25, 35);
    state.ctx.quadraticCurveTo(31, 37, 37, 34);
    state.ctx.lineTo(33, 17);
    state.ctx.quadraticCurveTo(29, 6, 18, 5);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    // Folded mantle panels and a subtle silver-purple trim.
    state.ctx.shadowBlur = 0;
    state.ctx.strokeStyle = '#39334f';
    state.ctx.lineWidth = 1.5;
    state.ctx.beginPath();
    state.ctx.moveTo(10, 17);
    state.ctx.lineTo(8, 32);
    state.ctx.lineTo(17, 37);
    state.ctx.moveTo(28, 17);
    state.ctx.lineTo(30, 32);
    state.ctx.lineTo(21, 37);
    state.ctx.stroke();
    state.ctx.strokeStyle = '#76659d';
    state.ctx.beginPath();
    state.ctx.moveTo(4, 33);
    state.ctx.quadraticCurveTo(19, 39, 34, 33);
    state.ctx.stroke();
    // Large hood pulled forward over the face.
    state.ctx.fillStyle = '#080711';
    state.ctx.strokeStyle = '#242033';
    state.ctx.lineWidth = 1.5;
    state.ctx.beginPath();
    state.ctx.moveTo(4, 17);
    state.ctx.quadraticCurveTo(4, 3, 18, 2);
    state.ctx.quadraticCurveTo(33, 3, 34, 17);
    state.ctx.quadraticCurveTo(28, 12, 19, 12);
    state.ctx.quadraticCurveTo(10, 12, 4, 17);
    state.ctx.closePath();
    state.ctx.fill();
    state.ctx.stroke();
    state.ctx.fillStyle = '#171326';
    state.ctx.beginPath();
    state.ctx.ellipse(19, 18, 10, 8, 0, 0, Math.PI * 2);
    state.ctx.fill();
    state.ctx.fillStyle = '#c4adff';
    state.ctx.shadowColor = '#b9a5ff';
    state.ctx.shadowBlur = 7;
    state.ctx.beginPath();
    state.ctx.ellipse(14, 19, 1.8, 2.5, 0, 0, Math.PI * 2);
    state.ctx.ellipse(23, 19, 1.8, 2.5, 0, 0, Math.PI * 2);
    state.ctx.fill();
    state.ctx.shadowBlur = 0;
    if (shield > 0) {
        state.ctx.strokeStyle = 'rgba(190,166,255,' + (Math.min(1, shield / 8) * .9) + ')';
        state.ctx.lineWidth = 3;
        state.ctx.beginPath();
        state.ctx.arc(19, 21, 26 + (shield % 4), -Math.PI * .55, Math.PI * .55);
        state.ctx.stroke();
    }
    state.ctx.restore();
}

function drawRoundEnemy(x, y, type, facing = -1) {
    state.ctx.save();
    state.ctx.translate(x + (facing > 0 ? 38 : 0), y);
    if (facing > 0)
        state.ctx.scale(-1, 1);
    state.ctx.lineJoin = 'round';
    state.ctx.lineCap = 'round';
    state.ctx.lineWidth = 2;
    const outline = '#879794';
    // All three use the same soft, floating silhouette as the friendly wisp.
    let body = '#f2f4ef';
    if (type === 'archer')
        body = '#dfe9df';
    if (type === 'witch')
        body = '#e8e1ef';
    state.ctx.fillStyle = body;
    state.ctx.strokeStyle = outline;
    state.ctx.beginPath();
    if (type === 'rabbit')
        state.ctx.arc(19, 22, 17, 0, Math.PI * 2);
    else {
        state.ctx.moveTo(4, 38);
        state.ctx.lineTo(4, 17);
        state.ctx.bezierCurveTo(4, 6, 11, 2, 19, 2);
        state.ctx.bezierCurveTo(28, 2, 35, 7, 35, 18);
        state.ctx.lineTo(35, 38);
        state.ctx.quadraticCurveTo(30, 32, 25, 38);
        state.ctx.quadraticCurveTo(19, 32, 13, 38);
        state.ctx.quadraticCurveTo(8, 33, 4, 38);
        state.ctx.closePath();
    }
    state.ctx.fill();
    state.ctx.stroke();
    // Face is deliberately offset to the left, matching the default facing direction.
    state.ctx.fillStyle = '#34414a';
    state.ctx.beginPath();
    state.ctx.ellipse(13, 19, 2, 3.2, 0, 0, Math.PI * 2);
    state.ctx.fill();
    state.ctx.beginPath();
    state.ctx.ellipse(23, 19, 2, 3.2, 0, 0, Math.PI * 2);
    state.ctx.fill();
    if (type === 'rabbit') {
        // Simple round bunny: two short ears, pink inner ears, dot eyes and a tiny nose.
        state.ctx.fillStyle = body;
        state.ctx.strokeStyle = outline;
        state.ctx.lineWidth = 2;
        state.ctx.beginPath();
        state.ctx.ellipse(12, 5, 5, 10, -.18, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.stroke();
        state.ctx.beginPath();
        state.ctx.ellipse(25, 5, 5, 10, .18, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.stroke();
        state.ctx.fillStyle = '#e7a4ad';
        state.ctx.beginPath();
        state.ctx.ellipse(12, 5, 2, 6, -.18, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.beginPath();
        state.ctx.ellipse(25, 5, 2, 6, .18, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillStyle = '#d77f91';
        state.ctx.beginPath();
        state.ctx.arc(19, 25, 2.2, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillStyle = '#f0b8bd';
        state.ctx.beginPath();
        state.ctx.arc(8, 26, 2.5, 0, Math.PI * 2);
        state.ctx.arc(30, 26, 2.5, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillStyle = body;
        state.ctx.strokeStyle = outline;
        state.ctx.lineWidth = 1.2;
        state.ctx.beginPath();
        state.ctx.arc(36, 27, 3.5, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.stroke();
    }
    else if (type === 'archer') {
        // Rounded hood and a tiny bow, both integrated into the wisp silhouette.
        state.ctx.fillStyle = '#6d8a70';
        state.ctx.strokeStyle = '#536d59';
        state.ctx.lineWidth = 2;
        state.ctx.beginPath();
        state.ctx.arc(19, 11, 13, Math.PI, Math.PI * 2);
        state.ctx.lineTo(32, 15);
        state.ctx.quadraticCurveTo(20, 10, 7, 15);
        state.ctx.closePath();
        state.ctx.fill();
        state.ctx.stroke();
        state.ctx.fillStyle = '#34414a';
        state.ctx.beginPath();
        state.ctx.ellipse(13, 20, 2, 3, 0, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.strokeStyle = '#9a7950';
        state.ctx.lineWidth = 2.5;
        state.ctx.beginPath();
        state.ctx.moveTo(3, 12);
        state.ctx.quadraticCurveTo(-5, 24, 4, 34);
        state.ctx.stroke();
        state.ctx.strokeStyle = '#e7d7b9';
        state.ctx.lineWidth = 1;
        state.ctx.beginPath();
        state.ctx.moveTo(3, 12);
        state.ctx.lineTo(4, 34);
        state.ctx.stroke();
    }
    else if (type === 'witch') {
        // Soft rounded witch hat and a small glowing wand.
        state.ctx.fillStyle = '#67577c';
        state.ctx.strokeStyle = '#51445f';
        state.ctx.lineWidth = 2;
        state.ctx.beginPath();
        state.ctx.ellipse(19, 8, 17, 4, 0, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.stroke();
        state.ctx.beginPath();
        state.ctx.moveTo(7, 8);
        state.ctx.quadraticCurveTo(11, -1, 21, -7);
        state.ctx.quadraticCurveTo(22, 3, 31, 8);
        state.ctx.closePath();
        state.ctx.fill();
        state.ctx.stroke();
        state.ctx.fillStyle = '#d9b86e';
        state.ctx.beginPath();
        state.ctx.arc(31, 27, 4, 0, Math.PI * 2);
        state.ctx.fill();
        state.ctx.fillStyle = '#ff9b55';
        state.ctx.beginPath();
        state.ctx.arc(31, 27, 2, 0, Math.PI * 2);
        state.ctx.fill();
    }
    state.ctx.restore();
}

function drawBatEnemy(x, y, w, h, facing = -1) { state.ctx.save(); if (facing > 0) {
    state.ctx.translate(x + w, y);
    state.ctx.scale(-1, 1);
}
else
    state.ctx.translate(x, y); const cx = w / 2; state.ctx.fillStyle = '#252a33'; state.ctx.strokeStyle = '#10141b'; state.ctx.lineWidth = 2; state.ctx.beginPath(); state.ctx.moveTo(cx, 11); state.ctx.lineTo(cx - 5, 7); state.ctx.lineTo(cx - 11, 1); state.ctx.lineTo(cx - 12, 10); state.ctx.lineTo(2, 3); state.ctx.lineTo(5, 18); state.ctx.lineTo(11, 14); state.ctx.lineTo(cx, h - 1); state.ctx.lineTo(cx + 4, 16); state.ctx.lineTo(w - 11, 14); state.ctx.lineTo(w - 5, 18); state.ctx.lineTo(w - 2, 3); state.ctx.lineTo(cx + 12, 10); state.ctx.lineTo(cx + 11, 1); state.ctx.lineTo(cx + 5, 7); state.ctx.closePath(); state.ctx.fill(); state.ctx.stroke(); state.ctx.fillStyle = '#161a23'; state.ctx.beginPath(); state.ctx.ellipse(cx, 16, 5, 10, 0, 0, Math.PI * 2); state.ctx.fill(); state.ctx.fillStyle = '#ff7075'; state.ctx.beginPath(); state.ctx.arc(cx - 2, 13, 1.2, 0, Math.PI * 2); state.ctx.fill(); state.ctx.restore(); }

function drawCityLayer(baseY, tile, parallax, seedOffset, palette) {
    const offset = (state.gameCamera * parallax) % tile;
    for (let n = -1; n <= Math.ceil(GAME_W / tile) + 1; n++) {
        const index = n + Math.floor(state.gameCamera * parallax / tile) + seedOffset, seed = Math.abs(Math.sin(index * 78.233 + seedOffset * 4.17)) * 10000;
        const x = n * tile - offset, w = tile * (.65 + (seed % 14) / 100), h = 72 + (seed * 1.19 % 112), top = baseY - h;
        state.ctx.fillStyle = palette[Math.floor(seed) % palette.length];
        state.ctx.fillRect(Math.floor(x), Math.floor(top), Math.ceil(w), Math.ceil(h));
        state.ctx.fillStyle = 'rgba(218,231,238,.22)';
        state.ctx.fillRect(Math.floor(x), Math.floor(top), Math.ceil(w), 4);
        state.ctx.fillStyle = 'rgba(16,37,57,.18)';
        state.ctx.fillRect(Math.floor(x + w - 7), Math.floor(top + 4), 7, Math.ceil(h - 4));
        if (index % 3 === 0) {
            state.ctx.fillStyle = 'rgba(255,222,157,.58)';
            state.ctx.fillRect(Math.floor(x + 18), Math.floor(top + 27), 7, 9);
            state.ctx.fillRect(Math.floor(x + w - 27), Math.floor(top + 54), 7, 9);
        }
    }
}

  return {
    drawArmorBoss, drawDragonBoss, gameRect, drawSheetGhost, drawMage,
    drawRoundEnemy, drawBatEnemy, drawCityLayer
  };
}
