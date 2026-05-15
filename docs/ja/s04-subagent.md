# s04 - サブエージェント

> Process isolation gives context isolation for free.

## 問題

複雑なタスクには探索やサブタスクの実行が必要ですが、メインの会話で直接実行するとコンテキストが汚染され、焦点がぼやけます。

## 解決策

独立したメッセージリストを持つ子Agentを生成してタスクを完了し、親には要約のみを返します：

```text
Parent agent                     Subagent
+------------------+             +------------------+
| messages=[...]   |             | messages=[]      |  <-- fresh
|                  |  dispatch   |                  |
| tool: task       | ---------->| while tool_calls:|
|   prompt="..."   |            |   call tools     |
|   description="" |            |   append results |
|                  |  summary   |                  |
|   result = "..." | <--------- | return last text |
+------------------+             +------------------+
          |
Parent context stays clean.
Subagent context is discarded.
```

## 主要概念

1. **メッセージ隔離**: 子Agentは空のメッセージリストから開始、親の履歴を継承しない
2. **ツール共有**: 子Agentはすべてのツールにアクセス可能
3. **要約返却**: 子Agentは最終テキスト結果のみを返す、実行詳細は非公開
4. **深さ制限**: 再帰生成を防止（子Agentはさらに生成できない）

## 使用例

- コードベースを探索して特定のファイルを検索
- 独立したサブタスクを実行
- 機能をテストまたは検証
- メインの会話を汚さずに情報を収集

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/core/src/compact.rs`

### Codex 実装

Codex 使用 **Context Compaction** 而非 Subagent 模式来管理上下文：

```rust
// codex-rs/core/src/compact.rs (简化)
pub struct ContextCompactor {
    threshold: usize,
    preserve_recent: usize,
}

impl ContextCompactor {
    pub fn compact(&self, messages: Vec<Message>) -> Vec<Message> {
        // 1. 保留最近的 N 条消息
        // 2. 对旧消息进行压缩或摘要
        // 3. 保留重要的参考材料
    }
}
```

### Codex 压缩策略

| 层级 | 触发条件 | 操作 |
|------|---------|------|
| Micro Compact | 每轮 | 替换旧工具结果为占位符 |
| Remote Compact | 超过阈值 | 调用压缩服务生成摘要 |
| Manual Compact | 用户触发 | 立即执行完整压缩 |

### 主要な型 (Codex) (Codex)

| 型 | ファイル | 説明 |
|------|------|------|
| `ContextCompactor` | `compact.rs` | 压缩器 |
| `CompactRemote` | `compact_remote.rs` | 远程压缩服务 |
| `Message` | `protocol/src/message.rs` | 消息结构 |

### 実装の違い

| 方面 | 教学示例 (Subagent) | Codex 实际 (Compact) |
|------|-------------------|---------------------|
| 隔离方式 | 独立消息列表 | 消息压缩 |
| 内存使用 | 新上下文 | 原地压缩 |
| 结果返回 | 摘要文本 | 保留关键信息 |
| 持久化 | 无 | 可保存到文件 |

### さらなる読み

- `codex/codex-rs/core/src/compact.rs` - 压缩核心逻辑
- `codex/codex-rs/core/src/compact_remote.rs` - 远程压缩服务
- `codex/codex-rs/core/src/compact_remote_v2.rs` - V2 压缩协议


## 変更内容

| コンポーネント | s03 | s04 |
|---------------|-----|-----|
| ツール | 5つ | 6つ (+task) |
| 隔離 | なし | 子Agentメッセージ隔離 |
| 再帰 | 該当なし | 子Agent生成無効 |
