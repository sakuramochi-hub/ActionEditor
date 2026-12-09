import { getObjectDimensions, isKnownObjectType } from './object-catalog.js';

export const STAGE_FORMAT = 'possession-runner-level';
export const STAGE_VERSION = 1;
export const STAGE_HEIGHT = 14;
export const MIN_STAGE_WIDTH = 30;
export const MAX_STAGE_WIDTH = 150;

export function cloneStageDocument(stage) {
  return {
    format: stage.format,
    version: stage.version,
    name: stage.name,
    width: stage.width,
    height: stage.height,
    objects: stage.objects.map(object => ({ ...object }))
  };
}

/**
 * Parse and normalize a stage document without silently discarding objects.
 * Coordinates remain grid-aligned and legacy v1 files keep their original shape.
 */
export function createStageDocument(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('ステージJSONのルートはオブジェクトである必要があります');
  }
  if (raw.format !== STAGE_FORMAT) {
    throw new Error(`ステージ形式が違います: ${String(raw.format ?? '(未指定)')}`);
  }

  const version = raw.version == null ? STAGE_VERSION : Number(raw.version);
  if (!Number.isInteger(version) || version !== STAGE_VERSION) {
    throw new Error(`未対応のステージバージョンです: ${String(raw.version)}`);
  }

  const widthValue = raw.width == null ? 150 : Number(raw.width);
  if (!Number.isFinite(widthValue)) throw new Error('ステージ幅が数値ではありません');
  const width = Math.max(MIN_STAGE_WIDTH, Math.min(MAX_STAGE_WIDTH, Math.round(widthValue)));

  const height = raw.height == null ? STAGE_HEIGHT : Number(raw.height);
  if (height !== STAGE_HEIGHT) {
    throw new Error(`ステージ高さは${STAGE_HEIGHT}マスに固定されています`);
  }
  if (!Array.isArray(raw.objects)) throw new Error('objectsが配列ではありません');

  const ids = new Set();
  const objects = raw.objects.map((source, index) => {
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      throw new Error(`${index + 1}番目のパーツがオブジェクトではありません`);
    }
    if (!isKnownObjectType(source.type)) {
      throw new Error(`${index + 1}番目のパーツの種類が未対応です: ${String(source.type)}`);
    }

    const fallbackId = index + 1;
    const idValue = source.id == null ? fallbackId : Number(source.id);
    const id = Number.isSafeInteger(idValue) && idValue > 0 ? idValue : fallbackId;
    if (ids.has(id)) throw new Error(`パーツIDが重複しています: ${id}`);
    ids.add(id);

    const readGridValue = (value, fallback, field) => {
      const number = value == null ? fallback : Number(value);
      if (!Number.isFinite(number)) throw new Error(`${id}番の${field}が数値ではありません`);
      return Math.round(number);
    };

    const provisional = {
      id,
      type: source.type,
      x: readGridValue(source.x, 0, 'X座標'),
      y: readGridValue(source.y, 0, 'Y座標'),
      w: readGridValue(source.w, 1, '横幅'),
      h: readGridValue(source.h, 1, '高さ')
    };
    const dimensions = getObjectDimensions(provisional);
    provisional.w = dimensions.w;
    provisional.h = dimensions.h;

    if (provisional.w > width || provisional.h > STAGE_HEIGHT) {
      throw new Error(`${id}番のパーツがステージより大きくなっています`);
    }
    provisional.x = Math.max(0, Math.min(width - provisional.w, provisional.x));
    provisional.y = Math.max(0, Math.min(STAGE_HEIGHT - provisional.h, provisional.y));
    return provisional;
  });

  const name = String(raw.name ?? '無題のステージ').trim().slice(0, 40) || '無題のステージ';
  return { format: STAGE_FORMAT, version: STAGE_VERSION, name, width, height: STAGE_HEIGHT, objects };
}

export function createBlankStage(name = '無題のステージ', width = 150) {
  return createStageDocument({
    format: STAGE_FORMAT,
    version: STAGE_VERSION,
    name,
    width,
    height: STAGE_HEIGHT,
    objects: []
  });
}
