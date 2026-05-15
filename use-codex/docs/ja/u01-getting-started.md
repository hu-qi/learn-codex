# u01 - Codex 入門ガイド

> インストール、設定、そして Codex CLI の初回使用。

## 問題

OpenAI Codex CLI をローカルにインストール・設定し、初回の AI 支援コーディング体験を完了するには？

## 解決策

3ステップのクイックスタート：CLI インストール → API Key 設定 → 初回コマンド実行。

Codex CLI は OpenAI が公式提供するコマンドラインコーディングエージェントツールで、ターミナル対話を通じて AI 支援プログラミングを実現します。Agent Loop アーキテクチャを使用し（参照 → s01）、各対話でツールを自動呼び出ししてタスクを完了します。

## 実践手順

### ステップ 1: Codex CLI のインストール

```bash
# macOS / Linux
npm install -g @openai/codex

# インストール確認
codex --version
```

> **前提条件**: Node.js >= 18, npm >= 9

### ステップ 2: API Key の設定

```bash
# 環境変数の設定（推奨）
export OPENAI_API_KEY="sk-your-api-key-here"

# または設定ファイルの作成
mkdir -p ~/.codex
cat > ~/.codex/config.toml << 'EOF'
[model]
name = "o3-mini"
EOF
```

> ⚠️ **セキュリティに関する注意**: API Key をバージョン管理にコミットしないでください。`.env` ファイルまたは環境変数で管理してください。

### ステップ 3: 初回実行

```bash
# プロジェクトディレクトリに移動
cd my-project

# Codex を起動
codex "README.md ファイルを作成して"

# またはパイプ入力を使用
echo "このプロジェクトのアーキテクチャを説明して" | codex
```

### ステップ 4: 実行モードの選択

```bash
# サジェストモード（デフォルト、最安全）- 各ツール呼び出し前に確認を要求
codex --approval-mode suggest "設定ファイルを修正して"

# 自動編集モード - ファイル編集を自動承認、コマンド実行は確認が必要
codex --approval-mode auto-edit "エラーハンドリングを追加して"

# 完全自動モード（⚠️ 高リスク）- すべての操作を自動承認
codex --approval-mode full-auto "モジュール全体をリファクタリングして"
```

> ⚠️ **セキュリティ警告**: `full-auto` モードは破壊的な操作を含むすべてのコマンドを自動実行します。信頼できる環境でのみ使用してください。

### 環境診断

| 問題 | 確認コマンド | 解決策 |
|------|------------|--------|
| Node.js 未インストール | `node --version` | Node.js >= 18 をインストール |
| API Key が無効 | `echo $OPENAI_API_KEY` | Key が `sk-` で始まることを確認 |
| ネットワーク接続失敗 | `curl api.openai.com` | プロキシ設定を確認 |

## 相互参照

- → [s01 - Agent Loop](/ja/s01): Codex の基盤となる Agent Loop の動作原理を理解する
- → [s08 - Configuration](/ja/s08): config.toml の多層設定メカニズムの詳細
