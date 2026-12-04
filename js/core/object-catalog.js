/**
 * ActionEditor object definitions.
 * Editor labels, placement sizes, runtime grouping and spawn defaults live here.
 */
const catalog = {
  platform:   { name: '足場', category: 'terrain', runtimeKind: 'platform', defaultSize: { w: 4, h: 1 }, variableSize: true, resizable: true },
  stone:      { name: '石ブロック', category: 'terrain', runtimeKind: 'block', defaultSize: { w: 1, h: 1 }, variableSize: true, resizable: true },
  iceBlock:   { name: '氷ブロック', category: 'terrain', runtimeKind: 'block', defaultSize: { w: 1, h: 1 }, variableSize: true },
  bossWall:   { name: '鉄ブロック', category: 'terrain', runtimeKind: 'block', defaultSize: { w: 1, h: 1 }, variableSize: true },
  boss:       { name: '機械要塞', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 4, h: 4 }, runtime: { w: 160, h: 160, hp: 40, dir: 1, facing: 1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  armorBoss:  { name: 'アーマー', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 3, h: 4 }, runtime: { w: 120, h: 160, hp: 5, dir: -1, facing: 1, stationary: true, spawnOffset: { x: 0, y: 0 } } },
  dragonBoss: { name: 'ティアマット', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 4, h: 4 }, runtime: { w: 160, h: 160, hp: 15, dir: 1, facing: -1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  beetle:     { name: 'スライム', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 38, h: 40, hp: 1, dir: -1, facing: 1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  enemySlime: { name: '敵スライム', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 38, h: 40, hp: 1, dir: -1, facing: 1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  rabbit:     { name: 'ウサギ', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 38, h: 40, hp: 1, dir: -1, facing: -1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  archer:     { name: 'アーチャー', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 38, h: 40, hp: 1, dir: -1, facing: -1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  witch:      { name: 'ウィッチ', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 38, h: 40, hp: 1, dir: -1, facing: -1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  mage:       { name: '魔導士', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 38, h: 40, hp: 1, dir: -1, facing: -1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  wisp:       { name: 'ウィスプ', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 34, h: 38, hp: 1, dir: 1, facing: 1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  bat:        { name: 'コウモリ', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 38, h: 28, hp: 1, dir: -1, facing: 1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  bird:       { name: '赤い鳥', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 40, h: 34, hp: 1, dir: 1, facing: 1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  drone:      { name: 'ドローン', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 24, h: 24, hp: 1, dir: 0, facing: 1, stationary: true, spawnOffset: { x: 3, y: 2 } } },
  redDrone:   { name: '赤色ドローン', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 1, h: 1 }, runtime: { w: 34, h: 32, hp: 1, dir: 0, facing: 1, patrol: 70, spawnOffset: { x: 3, y: 2 } } },
  bigDrone:   { name: '大型ドローン', category: 'enemy', runtimeKind: 'enemy', defaultSize: { w: 2, h: 2 }, runtime: { w: 72, h: 72, hp: 3, dir: 0, facing: 1, stationary: true, spawnOffset: { x: 3, y: 2 } } },
  bossDoor:   { name: 'ボス入口', category: 'gimmick', runtimeKind: 'bossDoor', defaultSize: { w: 2, h: 3 } },
  start:      { name: 'スタート', category: 'marker', runtimeKind: 'start', defaultSize: { w: 1, h: 2 } },
  goal:       { name: 'ゴール', category: 'marker', runtimeKind: 'goal', defaultSize: { w: 2, h: 3 } },
  star:       { name: '星', category: 'pickup', runtimeKind: 'pickup', defaultSize: { w: 1, h: 1 } },
  nurse:      { name: 'ナース', category: 'friendly', runtimeKind: 'nurse', defaultSize: { w: 1, h: 1 } }
};

export const OBJECT_CATALOG = Object.freeze(Object.fromEntries(
  Object.entries(catalog).map(([type, spec]) => [type, Object.freeze({
    ...spec,
    defaultSize: Object.freeze({ ...spec.defaultSize }),
    ...(spec.runtime ? {
      runtime: Object.freeze({
        ...spec.runtime,
        ...(spec.runtime.spawnOffset ? { spawnOffset: Object.freeze({ ...spec.runtime.spawnOffset }) } : {})
      })
    } : {})
  })])
));

export const OBJECT_TYPES = Object.freeze(Object.keys(OBJECT_CATALOG));
export const ENEMY_TYPES = Object.freeze(OBJECT_TYPES.filter(type => OBJECT_CATALOG[type].runtimeKind === 'enemy'));
export const EDITABLE_SIZE_TYPES = Object.freeze(OBJECT_TYPES.filter(type => OBJECT_CATALOG[type].resizable));

export function isKnownObjectType(type) {
  return Object.prototype.hasOwnProperty.call(OBJECT_CATALOG, type);
}

export function getObjectSpec(type) {
  return OBJECT_CATALOG[type] ?? null;
}

export function getObjectName(type) {
  return OBJECT_CATALOG[type]?.name ?? String(type ?? '');
}

/** Matches the dimensions used by the original editor and runtime. */
export function getObjectDimensions(item) {
  const spec = OBJECT_CATALOG[item?.type];
  if (!spec) return { w: Math.max(1, Number(item?.w) || 1), h: Math.max(1, Number(item?.h) || 1) };
  if (!spec.variableSize) return { ...spec.defaultSize };
  return {
    w: Math.max(1, Number(item?.w) || spec.defaultSize.w),
    h: Math.max(1, Number(item?.h) || spec.defaultSize.h)
  };
}

export function createStageObject(type, id, x, y) {
  const spec = OBJECT_CATALOG[type];
  if (!spec) throw new Error(`未対応のパーツです: ${type}`);
  return { id, type, x, y, w: spec.defaultSize.w, h: spec.defaultSize.h };
}

export function getNextObjectId(objects) {
  return Math.max(0, ...objects.map(object => Number(object.id) || 0)) + 1;
}
