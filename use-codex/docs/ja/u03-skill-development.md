# u03 - Skill 開発

> SKILL.md を作成し、反復的なコーディングタスクを自動化する。

## 問題

反復的なコーディングタスクを Codex Skill としてカプセル化し、ワントリガーで自動実行するには？

## 解決策

SKILL.md を使用してスキルを定義します。YAML frontmatter（メタデータ）と Markdown 本文（実行手順）で構成されます。Codex は二段階注入メカニズムでスキルを読み込みます。

### SKILL.md フォーマット

```markdown
---
name: skill-name
description: One-line description
trigger: "keyword1|keyword2"
tools: [read, bash, write]
---

# Skill Instructions

When this skill is triggered, do the following:
1. Step one
2. Step two
```

## 実践手順

### ステップ 1: Skill ディレクトリの作成

```bash
mkdir -p .codex/skills
```

### ステップ 2: コードレビュー Skill の作成

```markdown
---
name: code-review
description: Review code for quality and security issues
trigger: "review|audit|代码审查"
tools: [read, bash, write]
---

# Code Review Skill

When reviewing code, follow this checklist:

## Security
- Check for SQL injection vulnerabilities
- Verify input validation on all endpoints
- Ensure no hardcoded secrets or API keys

## Quality
- Verify error handling is comprehensive
- Check for proper type annotations
- Ensure functions follow single responsibility

## Output Format
Provide a structured review with:
- Severity level (critical/warning/info)
- File and line number
- Recommended fix
```

### ステップ 3: テスト生成 Skill の作成

```markdown
---
name: test-gen
description: Generate unit tests for specified code
trigger: "生成测试|test generation|write tests"
tools: [read, bash, write]
---

# Test Generation Skill

When generating tests:

1. Read the target source file
2. Identify all public functions and classes
3. For each function, generate test cases covering:
   - Happy path with valid inputs
   - Edge cases (empty, None, boundary values)
   - Error cases with invalid inputs
4. Use pytest fixtures for shared setup
5. Add descriptive test names following `test_<function>_<scenario>` pattern
```

### ステップ 4: Skill トリガーのテスト

```bash
# code-review Skill のトリガー
codex "review this code for security issues"

# test-gen Skill のトリガー
codex "生成测试 for src/calculator.py"
```

### ステップ 5: トリガーされない Skill のデバッグ

一般的な原因：
- Skill ファイルが `.codex/skills/` ディレクトリにない
- `trigger` キーワードがユーザー入力と一致しない
- YAML frontmatter のフォーマットエラー

### ベストプラクティス

1. **Skill は単一責任に集中** - 1つの Skill は1つのことを行う
2. **明確なトリガーキーワードを提供** - 一般的な動詞と名詞を使用
3. **出力フォーマットの仕様を含める** - 結果を予測可能にする
4. **段階的に指示を洗練** - まずシンプルな版を作成し、その後反復的に強化
5. **アンチパターンの警告を追加** - Agent にやってはいけないことを伝える

### アンチパターンの例

❌ **過度に汎用的**: trigger: ".*" (すべての入力にマッチし、通常の対話を妨害)
❌ **長すぎる手順**: Skill 本文が2000語を超える（コンテキストを過剰に消費）
❌ **外部状態への依存**: 特定のファイルの存在を仮定（ツールで確認すべき）

## 相互参照

- → [s03 - TodoWrite](/ja/s03): TodoWrite は組み込み Skill の実装例
- → [s05 - Skill Loading](/ja/s05): 二段階注入メカニズムの原理詳解
