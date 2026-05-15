# u07 - 高度な使い方

> AGENTS.md の深いカスタマイズ、プロンプトエンジニアリング、パフォーマンスチューニング。

## 問題

Codex の動作を深くカスタマイズし、プロンプト品質と実行パフォーマンスを最適化するには？

## 解決策

高度な AGENTS.md 記述 + プロンプトエンジニアリング手法 + パフォーマンスチューニング設定。

## 実践手順

### 手順 1: システムプロンプトのカスタマイズ

AGENTS.md で Agent の動作をカスタマイズ：

```markdown
# Project: Data Pipeline

## System Instructions
- Always use type hints for all Python functions
- Prefer functional style over OOP for data transformations
- Use polars instead of pandas for DataFrame operations
- Log all external API calls with timing information

## Forbidden Actions
- Do not use eval() or exec()
- Do not modify files outside src/ directory
- Do not create __pycache__ directories
```

### 手順 2: コンテキスト管理の最適化

```bash
# .codexignore を作成して不要なファイルを除外
cat > .codexignore << 'EOF'
*.log
*.pyc
node_modules/
dist/
.git/
EOF
```

```toml
# コンテキスト圧縮しきい値を設定
[context]
compact_threshold = 50000
```

### 手順 3: モデル選択の設定

```toml
# タスクに応じて異なるモデルを使用
[model]
name = "o3-mini"

[model.reasoning]
effort = "high"  # high/medium/low
```

### 手順 4: 並列タスクワークフロー

```bash
# 複数ディレクトリで Codex を並列実行
codex --cwd src/api "OpenAPI ドキュメントを追加" &
codex --cwd src/models "Pydantic v2 モデルを追加" &
codex --cwd tests "統合テストを更新" &
wait
```

### プロンプトエンジニアリングのコツ

1. **コンテキストアンカリング**: "src/auth/handlers.py のスタイルに従って書き直す"
2. **段階的実行**: "まずインターフェースを定義、次に実装、最後にテストを書く"
3. **例駆動**: "existing_pattern.ts のパターンに従って新コンポーネントを作成"
4. **明確な制約**: "auth モジュールのみ変更、他のファイルは触らない"

## 相互参照

- → [s11 - Execution Policy](/ja/s11): 実行ポリシーのきめ細かい制御
- → [s08 - Configuration](/ja/s08): 設定システムのパフォーマンスチューニングパラメータ
- → [s06 - Context Compact](/ja/s06): 長対話のコンテキスト圧縮最適化
