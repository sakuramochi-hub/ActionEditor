import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  createStageDocument,
  cloneStageDocument,
  STAGE_FORMAT,
  STAGE_HEIGHT
} from '../js/core/stage-document.js';
import {
  getObjectDimensions,
  createStageObject,
  getNextObjectId,
  OBJECT_CATALOG,
  OBJECT_TYPES
} from '../js/core/object-catalog.js';
import { StageHistory } from '../js/core/stage-history.js';
import { parseStageJson, serializeStage } from '../js/core/stage-json.js';
import { buildRuntimeStage } from '../js/game/stage-builder.js';

const defaultStageJson = JSON.parse(await readFile(new URL('../data/default-stage.json', import.meta.url), 'utf8'));
const defaultStage = createStageDocument(defaultStageJson);

function makeStage(objects = []) {
  return createStageDocument({
    format: STAGE_FORMAT,
    version: 1,
    name: 'テストステージ',
    width: 30,
    height: STAGE_HEIGHT,
    objects
  });
}

test('初期ステージJSONを完全に読み込める', () => {
  assert.equal(defaultStage.format, STAGE_FORMAT);
  assert.equal(defaultStage.version, 1);
  assert.equal(defaultStage.width, 150);
  assert.equal(defaultStage.height, STAGE_HEIGHT);
  assert.equal(defaultStage.name, '空中');
  assert.equal(defaultStage.objects.length, 223);
  assert.equal(new Set(defaultStage.objects.map(object => object.id)).size, 223);
  assert.ok(defaultStage.objects.some(object => object.type === 'start'));
  assert.ok(defaultStage.objects.some(object => object.type === 'goal'));
});

test('従来形式のversion/height省略JSONも読み込める', () => {
  const legacy = {
    format: defaultStage.format,
    name: defaultStage.name,
    width: defaultStage.width,
    objects: defaultStage.objects
  };
  const restored = parseStageJson(JSON.stringify(legacy));
  assert.equal(restored.version, 1);
  assert.equal(restored.height, STAGE_HEIGHT);
  assert.deepEqual(restored.objects, defaultStage.objects);
});

test('初期ステージ全体をゲーム実行用データへ変換できる', () => {
  const runtime = buildRuntimeStage(defaultStage);
  assert.equal(runtime.worldWidth, 6000);
  assert.equal(runtime.stageTitle, '空中');
  assert.ok(runtime.platforms.length > 0);
  assert.ok(runtime.blocks.length > 0);
  assert.ok(runtime.enemies.length > 0);
  assert.equal(runtime.start.x, 85);
  assert.equal(runtime.goal.x, 103 * 40);
});

test('オブジェクトカタログが全種類のサイズと識別を提供する', () => {
  assert.ok(OBJECT_TYPES.length >= 20);
  assert.ok(OBJECT_TYPES.every(type => typeof OBJECT_CATALOG[type].runtimeKind === 'string'));
  assert.ok(OBJECT_TYPES.filter(type => OBJECT_CATALOG[type].runtimeKind === 'enemy')
    .every(type => OBJECT_CATALOG[type].runtime && OBJECT_CATALOG[type].runtime.spawnOffset));
  assert.deepEqual(getObjectDimensions({ type: 'dragonBoss', w: 1, h: 1 }), { w: 4, h: 4 });
  assert.deepEqual(getObjectDimensions({ type: 'armorBoss', w: 1, h: 1 }), { w: 3, h: 4 });
  assert.deepEqual(getObjectDimensions({ type: 'platform', w: 6, h: 2 }), { w: 6, h: 2 });
  assert.deepEqual(createStageObject('goal', 99, 10, 3), {
    id: 99, type: 'goal', x: 10, y: 3, w: 2, h: 3
  });
  assert.equal(getNextObjectId([{ id: 5 }, { id: 42 }]), 43);
});

test('JSONの保存と読み込みを往復してデータを保持する', () => {
  const serialized = serializeStage(defaultStage);
  const restored = parseStageJson(serialized);
  assert.deepEqual(restored, defaultStage);
  assert.deepEqual(cloneStageDocument(restored), defaultStage);
});

test('JSON読み込みは未知の形式・バージョン・パーツを検出する', () => {
  assert.throws(() => createStageDocument({ ...defaultStageJson, format: 'other' }), /ステージ形式/);
  assert.throws(() => createStageDocument({ ...defaultStageJson, version: 999 }), /バージョン/);
  assert.throws(() => createStageDocument({
    ...defaultStageJson,
    objects: [{ id: 1, type: 'not-a-real-object', x: 0, y: 0, w: 1, h: 1 }]
  }), /未対応/);
  assert.throws(() => createStageDocument({
    ...defaultStageJson,
    objects: [
      { id: 1, type: 'stone', x: 0, y: 0, w: 1, h: 1 },
      { id: 1, type: 'stone', x: 1, y: 0, w: 1, h: 1 }
    ]
  }), /重複/);
});

test('ステージの範囲と固定サイズを正規化する', () => {
  const stage = createStageDocument({
    format: STAGE_FORMAT,
    version: 1,
    name: ' 範囲テスト ',
    width: 500,
    objects: [
      { id: 1, type: 'stone', x: -10, y: 99, w: 2, h: 2 },
      { id: 2, type: 'dragonBoss', x: 149, y: 12, w: 1, h: 1 }
    ]
  });
  assert.equal(stage.name, '範囲テスト');
  assert.equal(stage.width, 150);
  assert.deepEqual(stage.objects[0], { id: 1, type: 'stone', x: 0, y: 12, w: 2, h: 2 });
  assert.deepEqual(stage.objects[1], { id: 2, type: 'dragonBoss', x: 146, y: 10, w: 4, h: 4 });
});

test('Undo/Redoはステージ名・横幅・配置物をまとめて復元する', () => {
  const history = new StageHistory(10);
  const first = makeStage([{ id: 1, type: 'start', x: 1, y: 10, w: 1, h: 2 }]);
  history.commit(first);

  const second = cloneStageDocument(first);
  second.name = '変更後';
  second.width = 45;
  second.objects.push({ id: 2, type: 'goal', x: 30, y: 9, w: 2, h: 3 });
  const restored = history.undo(second);
  assert.deepEqual(restored, first);
  assert.equal(history.canRedo, true);

  const redone = history.redo(restored);
  assert.deepEqual(redone, second);
  assert.equal(history.canUndo, true);
});

test('ステージJSONからゲーム用ワールドを構築できる', () => {
  const stage = makeStage([
    { id: 1, type: 'start', x: 2, y: 10, w: 1, h: 2 },
    { id: 2, type: 'goal', x: 25, y: 9, w: 2, h: 3 },
    { id: 3, type: 'platform', x: 0, y: 12, w: 30, h: 1 },
    { id: 4, type: 'stone', x: 8, y: 10, w: 1, h: 1 },
    { id: 5, type: 'redDrone', x: 12, y: 7, w: 1, h: 1 },
    { id: 6, type: 'nurse', x: 15, y: 11, w: 1, h: 1 },
    { id: 7, type: 'star', x: 18, y: 10, w: 1, h: 1 }
  ]);
  const runtime = buildRuntimeStage(stage);
  assert.equal(runtime.worldWidth, 1200);
  assert.equal(runtime.stageTitle, 'テストステージ');
  assert.deepEqual(runtime.start, { x: 85, y: 354 });
  assert.equal(runtime.platforms.length, 1);
  assert.equal(runtime.blocks.length, 1);
  assert.equal(runtime.enemies.length, 1);
  assert.equal(runtime.enemies[0].type, 'redDrone');
  assert.equal(runtime.enemies[0].dir, 0);
  assert.equal(runtime.nurses.length, 1);
  assert.equal(runtime.pickups.length, 1);
});


test('カタログ全種類をゲーム用データへ分類できる', () => {
  const objects = OBJECT_TYPES.map((type, index) => createStageObject(type, index + 1, index, 0));
  const stage = createStageDocument({
    format: STAGE_FORMAT,
    version: 1,
    name: '全パーツテスト',
    width: 150,
    height: STAGE_HEIGHT,
    objects
  });
  const runtime = buildRuntimeStage(stage);
  const expectedEnemies = OBJECT_TYPES.filter(type => OBJECT_CATALOG[type].runtimeKind === 'enemy').length;
  const expectedBlocks = OBJECT_TYPES.filter(type => OBJECT_CATALOG[type].runtimeKind === 'block').length;
  assert.equal(runtime.enemies.length, expectedEnemies);
  assert.equal(runtime.blocks.length, expectedBlocks);
  const armor = runtime.enemies.find(enemy => enemy.type === 'armorBoss');
  const ordinary = runtime.enemies.find(enemy => enemy.type === 'beetle');
  assert.deepEqual([armor.x, armor.y], [5 * 40, 0]);
  assert.deepEqual([ordinary.x, ordinary.y], [7 * 40 + 3, 2]);
});


test('ボス部屋がステージ右端を越える場合も移動ワールドを拡張する', () => {
  const stage = createStageDocument({
    format: STAGE_FORMAT,
    version: 1,
    name: 'ボス部屋右端テスト',
    width: 150,
    height: STAGE_HEIGHT,
    objects: [
      { id: 1, type: 'start', x: 2, y: 10, w: 1, h: 2 },
      { id: 2, type: 'goal', x: 133, y: 3, w: 2, h: 3 },
      { id: 3, type: 'bossDoor', x: 140, y: 8, w: 2, h: 3 },
      { id: 4, type: 'bossDoor', x: 148, y: 8, w: 2, h: 3 }
    ]
  });
  const runtime = buildRuntimeStage(stage);
  assert.ok(runtime.worldWidth > runtime.bossBounds.right);
  assert.ok(runtime.worldWidth - runtime.bossBounds.right >= 80);
  assert.ok(runtime.bossBounds.right - runtime.bossBounds.left >= 320);
});

test('スタートまたはゴールがないステージはゲーム化できない', () => {
  const stage = makeStage([{ id: 1, type: 'start', x: 1, y: 10, w: 1, h: 2 }]);
  assert.throws(() => buildRuntimeStage(stage), /スタートとゴール/);
});


test('ボス部屋のゴールが入口より手前でも左右に移動できる幅を確保する', () => {
  const stage = makeStage([
    { id: 1, type: 'start', x: 1, y: 10, w: 1, h: 2 },
    { id: 2, type: 'goal', x: 10, y: 3, w: 2, h: 3 },
    { id: 3, type: 'bossDoor', x: 20, y: 8, w: 2, h: 3 },
    { id: 4, type: 'bossDoor', x: 30, y: 8, w: 2, h: 3 }
  ]);
  const runtime = buildRuntimeStage(stage);
  assert.equal(runtime.bossBounds.left, 28 * 40);
  assert.ok(runtime.bossBounds.right - runtime.bossBounds.left >= 8 * 40);
  assert.ok(runtime.bossBounds.right > runtime.bossBounds.left + 30 + 1);
});

test('ボス部屋の左右移動範囲を全高のbossWallから取得する', () => {
  const walls = [];
  let id = 10;
  for (let y = 0; y < STAGE_HEIGHT; y++) {
    walls.push({ id: id++, type: 'bossWall', x: 127, y, w: 1, h: 1 });
    walls.push({ id: id++, type: 'bossWall', x: 148, y, w: 1, h: 1 });
  }
  const stage = createStageDocument({
    format: STAGE_FORMAT,
    version: 1,
    name: '壁から範囲を取得するテスト',
    width: 150,
    height: STAGE_HEIGHT,
    objects: [
      { id: 1, type: 'start', x: 2, y: 10, w: 1, h: 2 },
      { id: 2, type: 'goal', x: 103, y: 6, w: 2, h: 3 },
      { id: 3, type: 'bossDoor', x: 1, y: 1, w: 2, h: 3 },
      { id: 4, type: 'bossDoor', x: 130, y: 7, w: 2, h: 3 },
      ...walls
    ]
  });
  const runtime = buildRuntimeStage(stage);
  assert.deepEqual(runtime.bossBounds, { left: 128 * 40, right: 148 * 40 });
  assert.ok(runtime.worldWidth >= runtime.bossBounds.right + 2 * 40);
});
