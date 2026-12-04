import { cloneStageDocument, createStageDocument } from './stage-document.js';

export function parseStageJson(text) {
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    throw new Error(`JSONを解析できません: ${error.message}`);
  }
  return createStageDocument(parsed);
}

export function serializeStage(stage) {
  const normalized = createStageDocument(stage);
  return JSON.stringify(cloneStageDocument(normalized), null, 2);
}

export async function readStageFile(file) {
  if (!file) throw new Error('読み込むファイルが選択されていません');
  return parseStageJson(await file.text());
}

export function downloadStage(stage, filename = 'possession-stage.json') {
  const blob = new Blob([serializeStage(stage)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
