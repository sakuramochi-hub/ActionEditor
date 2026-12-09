import test from 'node:test';
import assert from 'node:assert/strict';
import { createZipBytes } from '../js/core/zip-export.js';

test('ZIP書き出しはUTF-8ファイル名と内容を含む有効なZIPを生成する', () => {
  const bytes = createZipBytes([
    { name: 'data/default-stage.json', data: '{"name":"空中"}' },
    { name: 'README.md', data: 'ゲーム本体' }
  ]);
  assert.equal(new DataView(bytes.buffer).getUint32(0, true), 0x04034b50);
  assert.equal(new DataView(bytes.buffer).getUint32(bytes.length - 22, true), 0x06054b50);
  assert.ok(new TextDecoder().decode(bytes).includes('data/default-stage.json'));
  assert.ok(new TextDecoder().decode(bytes).includes('空中'));
});
