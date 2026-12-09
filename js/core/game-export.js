import { serializeStage } from './stage-json.js';
import { buildRuntimeStage } from '../game/stage-builder.js';
import { createZipBytes } from './zip-export.js';

const PROJECT_FILES = [
  'index.html',
  'game-only.html',
  'game-only.css',
  'editor.css',
  'package.json',
  'serve.py',
  'start_server.bat',
  'run_tests.bat',
  'assets/dragon-boss.webp',
  'js/app.js',
  'js/game-only.js',
  'js/core/game-only-export.js',
  'js/core/object-catalog.js',
  'js/core/stage-document.js',
  'js/core/stage-history.js',
  'js/core/stage-json.js',
  'js/core/game-export.js',
  'js/core/zip-export.js',
  'js/editor/editor-controller.js',
  'js/editor/editor-renderer.js',
  'js/game/game-art.js',
  'js/game/game-combat.js',
  'js/game/game-physics.js',
  'js/game/game-renderer.js',
  'js/game/game-runtime.js',
  'js/game/game-simulation.js',
  'js/game/stage-builder.js',
  'tests/core.test.js',
  'tests/render-smoke.test.js',
  'tests/zip-export.test.js'
];

const EXPORTED_README = `# 書き出し済みゲーム

このフォルダーには、ステージエディタで書き出したステージを初期ステージとして組み込んだゲーム一式が入っています。

## 起動方法（Windows）
1. ZIPをすべて展開します。
2. 展開したフォルダー内の「start_server.bat」をダブルクリックします。
3. ブラウザでゲームが開きます。

Python 3が必要です。HTMLファイルを直接開かず、必ずローカルサーバー経由で起動してください。

## 起動方法（その他の環境）
このフォルダーで次を実行してください。

\`\`\`bash
python3 serve.py
\`\`\`

その後、ブラウザで http://127.0.0.1:8000/ を開きます。

## ステージ
「data/default-stage.json」に、書き出し時点のステージ内容が設定されています。エディタからゲームのテストプレイもできます。
`;

/** Build a complete game project ZIP with the supplied editor stage as its startup stage. */
export async function exportGameProject(stage) {
  // Fail early when the stage cannot be started by the game runtime.
  buildRuntimeStage(stage, 40);
  const files = [];
  for (const path of PROJECT_FILES) {
    const response = await fetch(new URL(`../../${path}`, import.meta.url), { cache: 'no-store' });
    if (!response.ok) throw new Error(`ゲームファイルを読み込めません: ${path} (${response.status})`);
    files.push({ name: path, data: new Uint8Array(await response.arrayBuffer()) });
  }
  files.push({ name: 'data/default-stage.json', data: new TextEncoder().encode(serializeStage(stage)) });
  files.push({ name: 'README.md', data: new TextEncoder().encode(EXPORTED_README) });
  return new Blob([createZipBytes(files)], { type: 'application/zip' });
}

