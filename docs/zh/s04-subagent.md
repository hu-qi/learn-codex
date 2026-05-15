# s04 - Subagent

> Process isolation gives context isolation for free.

## 问题

复杂任务需要探索或执行子任务，但直接在主对话中执行会污染上下文，导致主任务焦点模糊。

## 解决方案

派生子Agent，使用独立的消息列表完成任务，只返回摘要给父Agent：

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

## 核心概念

1. **消息隔离**: 子Agent从空消息列表开始，不继承父对话历史
2. **工具共享**: 子Agent可访问所有工具（文件系统、bash等）
3. **摘要返回**: 子Agent只返回最终文本结果，不暴露执行细节
4. **深度限制**: 防止递归派生（子Agent不能再派生）

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/core/src/compact.rs`

### Codex 实际实现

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

### 关键类型 (Codex)

| 类型 | 文件 | 说明 |
|------|------|------|
| `ContextCompactor` | `compact.rs` | 压缩器 |
| `CompactRemote` | `compact_remote.rs` | 远程压缩服务 |
| `Message` | `protocol/src/message.rs` | 消息结构 |

### 实现差异

| 方面 | 教学示例 (Subagent) | Codex 实际 (Compact) |
|------|-------------------|---------------------|
| 隔离方式 | 独立消息列表 | 消息压缩 |
| 内存使用 | 新上下文 | 原地压缩 |
| 结果返回 | 摘要文本 | 保留关键信息 |
| 持久化 | 无 | 可保存到文件 |

### 深入阅读

- `codex/codex-rs/core/src/compact.rs` - 压缩核心逻辑
- `codex/codex-rs/core/src/compact_remote.rs` - 远程压缩服务
- `codex/codex-rs/core/src/compact_remote_v2.rs` - V2 压缩协议

## 使用场景

- 探索代码库查找特定文件
- 执行独立的子任务
- 测试或验证某个功能
- 收集信息而不污染主对话

## 变更内容

| 组件 | s03 | s04 |
|------|-----|-----|
| 工具 | 5个 | 6个 (+task) |
| 隔离 | 无 | 子Agent消息隔离 |
| 递归 | 不适用 | 禁止子Agent派生 |
