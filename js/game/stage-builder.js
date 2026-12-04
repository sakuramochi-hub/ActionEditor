import { ENEMY_TYPES, getObjectSpec } from '../core/object-catalog.js';

function createRuntimeEnemy(object, cell, worldWidth) {
  const profile = getObjectSpec(object.type)?.runtime;
  if (!profile || !ENEMY_TYPES.includes(object.type)) return null;

  const tileX = object.x * cell;
  const tileY = object.y * cell;
  const offset = profile.spawnOffset ?? { x: 3, y: 2 };
  const x = tileX + offset.x;
  const y = tileY + offset.y;
  const stationary = profile.stationary === true;
  const range = stationary
    ? [tileX, tileX]
    : [Math.max(0, tileX - (profile.patrol ?? 70)), Math.min(worldWidth - 50, tileX + (profile.patrol ?? 70))];

  return {
    x,
    y,
    type: object.type,
    w: profile.w,
    h: profile.h,
    dir: profile.dir,
    facing: profile.facing,
    range,
    alive: true,
    homeX: x,
    homeY: y,
    phase: 0,
    vy: 0,
    hp: profile.hp,
    maxHp: profile.hp,
    armorInvuln: 0,
    armorAttackTimer: 50,
    armorAttackPattern: 0,
    attackTimer: 0
  };
}

/** Convert the serializable editor document into the runtime's mutable world state. */
export function buildRuntimeStage(stage, cell = 40) {
  const objects = stage.objects;
  const byKind = kind => objects.filter(object => getObjectSpec(object.type)?.runtimeKind === kind);
  const start = byKind('start')[0];
  const goal = byKind('goal')[0];
  if (!start || !goal) {
    throw new Error('テストにはスタートとゴールが必要です');
  }

  const worldWidth = Math.max(1200, Math.min(6000, stage.width * cell));
  const platforms = byKind('platform')
    .map(object => [object.x * cell, object.y * cell, object.w * cell, object.h * cell]);
  const blocks = byKind('block')
    .map(object => ({
      x: object.x * cell,
      y: object.y * cell,
      w: object.w * cell,
      h: object.h * cell,
      type: object.type,
      broken: false
    }));
  const pickups = byKind('pickup')
    .map(object => ({ x: object.x * cell + 5, y: object.y * cell + 5, w: 28, h: 28, alive: true }));
  const nurses = byKind('nurse')
    .map(object => ({ x: object.x * cell + 3, y: object.y * cell + 2, w: 38, h: 38, alive: true, used: false, phase: 0 }));
  const enemies = byKind('enemy')
    .map(object => createRuntimeEnemy(object, cell, worldWidth))
    .filter(Boolean);
  const bossDoors = byKind('bossDoor')
    .map(object => ({ id: object.id, x: object.x * cell, y: object.y * cell, w: 2 * cell, h: 3 * cell, active: true }));
  const gameGoal = { x: goal.x * cell, y: goal.y * cell, w: goal.w * cell, h: goal.h * cell };

  return {
    worldWidth,
    stageTitle: String(stage.name || '無題のステージ').slice(0, 40),
    platforms,
    blocks,
    decorations: [],
    pickups,
    nurses,
    enemies,
    start: { x: start.x * cell + 5, y: Math.max(0, start.y * cell - 46) },
    goal: gameGoal,
    bossDoors,
    bossBounds: bossDoors.length > 1
      ? { left: Math.max(...bossDoors.map(door => door.x)), right: gameGoal.x + gameGoal.w + cell }
      : null
  };
}
