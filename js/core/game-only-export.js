import { serializeStage } from './stage-json.js';
import { buildRuntimeStage } from '../game/stage-builder.js';
import { createZipBytes } from './zip-export.js';

const GAME_FILES = [
  'game-only.css',
  'serve.py',
  'start_server.bat',
  'assets/dragon-boss.webp',
  'js/core/object-catalog.js',
  'js/core/stage-document.js',
  'js/game-only.js',
  'js/game/game-art.js',
  'js/game/game-combat.js',
  'js/game/game-physics.js',
  'js/game/game-renderer.js',
  'js/game/game-runtime.js',
  'js/game/game-simulation.js',
  'js/game/stage-builder.js'
];

const GAME_README = `# ゲーム本体

このZIPにはプレイ用のゲームだけが含まれています。ステージエディタや編集用UIは含まれていません。

## 起動方法（Windows）
1. ZIPをすべて展開します。
2. 「start_server.bat」をダブルクリックします。
3. ブラウザでゲームが開きます。

Python 3が必要です。HTMLファイルを直接開かず、ローカルサーバー経由で起動してください。

## 起動方法（その他の環境）
このフォルダーで「python3 serve.py」を実行し、ブラウザで http://127.0.0.1:8000/ を開きます。

## 操作
- ← / →：移動
- Space：ジャンプ（魔導士憑依中は能力）
- E：憑依

## ステージ
「data/default-stage.json」に書き出し時点のステージが組み込まれています。
`;

/** Export only the playable game, with the current editor stage as its startup stage. */
export async function exportGameOnly(stage) {
  buildRuntimeStage(stage, 40);
  const files = [];
  const rootHtml = await fetch(new URL('../../game-only.html', import.meta.url), { cache: 'no-store' });
  if (!rootHtml.ok) throw new Error(`ゲーム画面を読み込めません (${rootHtml.status})`);
  files.push({ name: 'index.html', data: new Uint8Array(await rootHtml.arrayBuffer()) });

  for (const path of GAME_FILES) {
    const response = await fetch(new URL(`../../${path}`, import.meta.url), { cache: 'no-store' });
    if (!response.ok) throw new Error(`ゲームファイルを読み込めません: ${path} (${response.status})`);
    files.push({ name: path, data: new Uint8Array(await response.arrayBuffer()) });
  }
  files.push({ name: 'data/default-stage.json', data: new TextEncoder().encode(serializeStage(stage)) });
  files.push({ name: 'README.md', data: new TextEncoder().encode(GAME_README) });
  return new Blob([createZipBytes(files)], { type: 'application/zip' });
}
