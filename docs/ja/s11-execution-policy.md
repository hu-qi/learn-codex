# s11 - 実行ポリシー

> エージェントができることのきめ細かい制御。

## 問題

異なるシナリオでは異なる実行ポリシーが必要です。危険なコマンドの制限、リソース使用の制御、権限の管理などです。

## 解決策

実行ポリシーは許可される操作と制限を定義します：

```yaml
execution_policy:
  allowed_tools:
    - read_file
    - write_file
    - edit_file
  denied_commands:
    - "rm -rf /"
    - "sudo *"
  resource_limits:
    max_memory: 512MB
    timeout: 120s
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/execpolicy/`

### Codex の実際の実装

```rust
// codex-rs/execpolicy/src/lib.rs (簡略化)
pub struct ExecutionPolicy {
    pub allowed_tools: HashSet<String>,
    pub denied_patterns: Vec<Regex>,
    pub resource_limits: ResourceLimits,
    pub approval_required: HashSet<String>,
}

impl ExecutionPolicy {
    pub fn check_command(&self, cmd: &str) -> PolicyResult {
        for pattern in &self.denied_patterns {
            if pattern.is_match(cmd) {
                return PolicyResult::Denied;
            }
        }
        PolicyResult::Allowed
    }
    
    pub fn check_tool(&self, tool: &str) -> PolicyResult {
        if self.allowed_tools.contains(tool) {
            PolicyResult::Allowed
        } else {
            PolicyResult::Denied
        }
    }
}
```

### 主要型 (Codex)

| 型 | 説明 |
|----|------|
| `ExecutionPolicy` | 実行ポリシー |
| `PolicyResult` | チェック結果 |
| `ResourceLimits` | リソース制限 |
| `ApprovalConfig` | 承認設定 |

### Codex セキュリティ機能

| 機能 | 説明 |
|------|------|
| コマンドフィルタリング | 正規表現で危険なコマンドを拒否 |
| ツールホワイトリスト | 指定されたツールのみ許可 |
| リソース制限 | メモリ、CPU、時間の制限 |
| 承認メカニズム | 機密操作にはユーザー確認が必要 |

### サンドボックス統合

Codex 実行ポリシーはサンドボックスシステムと統合されています：

```text
Execution Policy
       |
       v
Sandbox Manager
       |
       +-- Linux: Landlock
       +-- macOS: Seatbelt
       +-- Windows: Windows Sandbox
```

### 実装の違い

| 側面 | 教学例 | Codex 実際 |
|------|--------|-----------|
| フィルタリング | 文字列マッチング | 正規表現パターン |
| サンドボックス | なし | マルチプラットフォーム対応 |
| 承認 | なし | Guardian システム |
| 設定 | コード | 設定ファイル |

### 参考資料

- `codex/codex-rs/execpolicy/src/lib.rs` - 実行ポリシー
- `codex/codex-rs/sandboxing/` - サンドボックス実装
- `codex/codex-rs/core/src/guardian/` - 承認システム

## 主要概念

1. **ポリシー定義**: 操作を明示的に許可・拒否
2. **リソース制御**: メモリ、CPU、時間を制限
3. **承認フロー**: 機密操作には確認が必要
4. **サンドボックス分離**: OS レベルの分離

## 変更内容

| コンポーネント | s10 | s11 |
|--------------|-----|-----|
| セキュリティ | 基本 | 実行ポリシー |
| 制御 | なし | リソース制限 |
| 承認 | なし | Guardian |
