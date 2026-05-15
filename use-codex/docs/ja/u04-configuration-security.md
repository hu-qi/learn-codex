# u04 - 設定とセキュリティ

> Codex の実行ポリシーとサンドボックス機構を安全に設定する。

## 問題

Codex の実行ポリシーを安全に設定し、効率とセキュリティのバランスをどう取るか？

## 解決策

3つの実行ポリシー + サンドボックス機構 + セキュリティベストプラクティス：

| ポリシー | 自動承認 | 確認が必要 | 使用場面 |
|----------|---------|-----------|---------|
| `suggest` | なし | 全操作 | 初回使用、機密プロジェクト |
| `auto-edit` | ファイル編集 | コマンド実行 | 日常開発 |
| `full-auto` | 全操作 | なし | ⚠️ 信頼できる環境のみ |

## 実践手順

### 手順 1: 実行ポリシーの設定

```bash
# ユーザーレベル設定を編集
vim ~/.codex/config.toml
```

```toml
# suggest モード（デフォルト、最も安全）
[model]
name = "o3-mini"

[approval]
mode = "suggest"
```

### 手順 2: サンドボックスの設定

Codex はOSレベルのサンドボックス分離を使用：
- **macOS**: Seatbelt (sandbox-exec)
- **Linux**: Landlock (ファイルシステム分離)

```toml
# サンドボックスを有効化（推奨）
[sandbox]
enabled = true
```

> ⚠️ サンドボックスを無効にすると、Codex が任意のコマンドを実行できるようになります。完全に信頼できる環境でのみ検討してください。

### 手順 3: プロジェクト AGENTS.md の作成

```markdown
# Project: My App

## Coding Standards
- Use TypeScript strict mode
- Follow ESLint configuration
- All functions must have type annotations

## Testing
- Write unit tests for all new functions
- Maintain > 80% test coverage
- Use pytest for Python, vitest for TypeScript

## Security
- Never commit API keys or secrets
- Use environment variables for configuration
- Review all generated code before accepting
```

### 手順 4: 設定の優先順位

```
コマンドライン引数（最高）
    ↓
環境変数
    ↓
プロジェクト設定 (.codex/config.toml)
    ↓
ユーザー設定 (~/.codex/config.toml)
    ↓
デフォルト値（最低）
```

### セキュリティベストプラクティス

1. **APIキー管理**: 環境変数を使用し、Gitにコミットしない
2. **ポリシー選択**: デフォルトは `suggest`、慣れたら `auto-edit` に切り替え
3. **機密ファイル保護**: AGENTS.md でアクセスを明示的に禁止
4. **サンドボックスを有効に維持**: CI環境以外では無効にしない

## 相互参照

- → [s08 - Configuration](/ja/s08): 多層設定システムの実装原理
- → [s11 - Execution Policy](/ja/s11): 実行ポリシーと Guardian のアーキテクチャ設計
