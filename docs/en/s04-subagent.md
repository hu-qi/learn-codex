# s04 - Subagent

> Process isolation gives context isolation for free.

## Problem

Complex tasks require exploration or subtask execution, but doing this directly in the main conversation pollutes context and blurs focus.

## Solution

Spawn a child agent with an independent message list to complete tasks, returning only a summary to the parent:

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

## Key Concepts

1. **Message Isolation**: Subagent starts with empty message list, no inheritance from parent
2. **Tool Sharing**: Subagent can access all tools (filesystem, bash, etc.)
3. **Summary Return**: Subagent returns only final text result, no execution details
4. **Depth Limit**: Prevents recursive spawning (subagent cannot spawn more subagents)

## Use Cases

- Explore codebase to find specific files
- Execute independent subtasks
- Test or validate functionality
- Gather information without polluting main conversation

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/core/src/compact.rs`

### Codex Implementation

Codex uses **Context Compaction** 而非 Subagent 模式来管理上下文：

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

### Key Types (Codex) (Codex)

| Type | File | Description |
|------|------|------|
| `ContextCompactor` | `compact.rs` | 压缩器 |
| `CompactRemote` | `compact_remote.rs` | 远程压缩服务 |
| `Message` | `protocol/src/message.rs` | 消息结构 |

### Implementation Differences

| 方面 | 教学示例 (Subagent) | Codex 实际 (Compact) |
|------|-------------------|---------------------|
| 隔离方式 | 独立消息列表 | 消息压缩 |
| 内存使用 | 新上下文 | 原地压缩 |
| 结果返回 | 摘要文本 | 保留关键信息 |
| 持久化 | 无 | 可保存到文件 |

### Further Reading

- `codex/codex-rs/core/src/compact.rs` - 压缩核心逻辑
- `codex/codex-rs/core/src/compact_remote.rs` - 远程压缩服务
- `codex/codex-rs/core/src/compact_remote_v2.rs` - V2 压缩协议


## Changes

| Component | s03 | s04 |
|-----------|-----|-----|
| Tools | 5 | 6 (+task) |
| Isolation | None | Subagent message isolation |
| Recursion | N/A | Subagent spawning disabled |
