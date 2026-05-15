# u08 - 実践プロジェクト

> 三つの段階的実践例、簡単なものから高度なものまで。

## 問題

実際のプロジェクトで Codex を効率的に使い、作成からデプロイまでの完全な流れをどう実行するか？

## 解決策

三つの段階的実践例：
1. **hello-codex** (入門): 最小 Python プロジェクト
2. **todo-app** (中級): Next.js フルスタックアプリ
3. **rest-api** (上級): FastAPI バックエンドサービス

## 実践手順

### 例 1: hello-codex (入門)

```bash
# 1. プロジェクト作成
mkdir hello-codex && cd hello-codex
git init

# 2. Codex で初期コードを生成
codex "名前引数を受け取り挨拶文を出力する Python CLI ツールを作成、argparse を使用"

# 3. テストを追加
codex "main.py の pytest ユニットテストを生成"

# 4. プロジェクトを完成
codex "README.md、.gitignore、requirements.txt を追加"
```

### 例 2: todo-app (中級)

```bash
# 1. Next.js プロジェクトを初期化
npx create-next-app@latest todo-app --typescript --tailwind
cd todo-app

# 2. Codex で段階的に開発
codex "Todo データモデルを作成 (TypeScript interface + Zod schema)"
codex "TodoList コンポーネントを作成、Todo リストを表示"
codex "Todo の追加・削除機能を追加"
codex "localStorage で Todo データを永続化"

# 3. テストとレビュー
codex "TodoList コンポーネントの Vitest ユニットテストを生成"
codex "全コードをレビュー、型安全性を確認"
```

### 例 3: rest-api (上級)

```bash
# 1. FastAPI プロジェクトスケルトンを作成
codex "FastAPI プロジェクトを作成: プロジェクト構造、pyproject.toml、Dockerfile"

# 2. コア機能を開発
codex "User モデル (SQLModel)、CRUD ルート、Pydantic schema を実装"
codex "JWT 認証ミドルウェアを追加"
codex "ページネーションとフィルタリングを実装"

# 3. エンドツーエンド検証
codex "認証、CRUD、エラー処理を含む完全な pytest テストスイートを生成"
codex "OpenAPI ドキュメントとヘルスチェックエンドポイントを追加"
```

## 相互参照

- → [s01 - Agent Loop](/ja/s01): 完全な開発フローを駆動する Agent Loop
- → [s02 - Tool System](/ja/s02): 本番環境でのツールシステムの応用
- → [s12 - Advanced Features](/ja/s12): スレッドストレージとメモリシステム
