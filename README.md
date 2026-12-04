# ActionEditor

## 起動方法

1. `start_server.bat` をダブルクリックします。
2. ブラウザで `http://127.0.0.1:8000/` が開きます。
3. 終了するときは、サーバーを起動した黒い画面で `Ctrl + C` を押します。

このエディタはJavaScriptのES ModulesとJSONファイルを読み込むため、HTMLファイルを直接開かず、ローカルサーバー経由で起動してください。
Python 3が必要です。

## 自動テスト

Node.jsをインストールした環境では、次のいずれかで実行できます。

- `run_tests.bat` をダブルクリック
- このフォルダーで `node --test` を実行

## 主な構成

- `js/core/`: オブジェクト定義、ステージ文書、履歴、JSON入出力
- `js/editor/`: 編集操作と編集画面の描画
- `js/game/`: ゲーム用ステージ生成、物理、戦闘・憑依、シミュレーション、キャラクター描画、画面描画、実行管理
- `data/`: 初期ステージJSON
- `assets/`: ゲーム内画像
- `tests/`: Node.js自動テスト

ステージJSONの形式は `possession-runner-level` / version 1を維持しています。
