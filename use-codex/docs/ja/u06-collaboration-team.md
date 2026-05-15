# u06 - 協力とチーム

> マルチセッション管理とチームワークフロー設定。

## 問題

チームで Codex を使って協力開発を効率的に行うには？

## 解決策

マルチセッション管理 + AGENTS.md チーム規約 + コードレビューワークフロー。

## 実践手順

### 手順 1: セッション管理

```bash
# Codex は自動的にセッションを ~/.codex/threads/ に保存します
# 過去のセッションを表示
ls ~/.codex/threads/

# 以前のセッションを再開
codex --resume <thread-id>
```

### 手順 2: チーム AGENTS.md の作成

```markdown
# Team Development Standards

## Code Review Process
- All PRs must be reviewed by at least one team member
- AI-generated code must be explicitly marked
- Security-sensitive changes require lead approval

## Coding Conventions
- Follow Google Style Guide for Python
- Use conventional commits (feat/fix/refactor/docs)
- Maximum function length: 50 lines

## Testing
- Every PR must include tests
- Integration tests for API endpoints
- Minimum 80% code coverage
```

### 手順 3: Codex で PR レビュー

```bash
# Pull Request のコード変更をレビュー
codex "この PR のコード変更をレビュー: 1) セキュリティ脆弱性 2) パフォーマンス問題 3) コードスタイル"

# 変更サマリーを生成
codex "これらの変更の PR 説明を生成、conventional commits 形式に従う"
```

### 手順 4: チーム協力のベストプラクティス

- プロジェクトルートに統一された AGENTS.md を配置
- バージョン管理で .codex/ 設定を管理
- 定期的に Skill ライブラリを更新し、チーム Skill を共有

## 相互参照

- → [s06 - Context Compact](/ja/s06): 長セッションのコンテキスト圧縮戦略
- → [s10 - App Server](/ja/s10): マルチクライアントアーキテクチャによるチーム協力サポート
