# Codex を学ぶ

OpenAI Codex Agent Harness エンジニアリングのインタラクティブチュートリアル。

## 概要

このチュートリアルでは、基本的な Agent Loop から高度な Worktree Isolation まで、12 の段階的なコースを通じて Codex ベースのエージェントをゼロから構築します。

## コース一覧

| コース | トピック | 核心概念 |
|--------|----------|---------|
| s01 | Agent Loop | One loop & Bash is all you need |
| s02 | Tool Use | Route tools to handlers |
| s03 | Todo Write | Track tasks in context |
| s04 | Subagent | Delegate to isolated agents |
| s05 | Skill Loading | Load knowledge on demand |
| s06 | Context Compact | Manage context overflow |
| s07 | Task System | Persist tasks to files |
| s08 | Background Tasks | Poll and execute async |
| s09 | Agent Teams | Multi-agent collaboration |
| s10 | Team Protocols | Define communication patterns |
| s11 | Autonomous Agents | Self-driven task claiming |
| s12 | Worktree Isolation | Git worktree for parallel work |

## クイックスタート

```bash
# Python 依存関係をインストール
pip install -r requirements.txt

# Node.js 依存関係をインストール
npm install

# 環境変数を設定
cp .env.example .env
# .env を編集して OpenAI API key を設定

# コースを実行
python agents/s01_agent_loop.py

# Web プラットフォームを起動
npm run dev
```

## 構造

```
├── agents/          # Python 実装
├── agents-ts/       # TypeScript 実装
├── docs/            # 多言語ドキュメント
│   ├── zh/          # 中国語
│   ├── en/          # 英語
│   └── ja/          # 日本語
├── web/             # インタラクティブ Web プラットフォーム
├── skills/          # Skill テンプレート
└── tests/           # テストスイート
```

## ライセンス

MIT
