# s06 - Context Compact

> The agent can forget strategically and keep working forever.

## 问题

长对话会耗尽上下文窗口，导致无法继续工作或丢失早期重要信息。

## 解决方案

三层压缩策略，让Agent可以无限工作：

```text
Every turn:
+------------------+
| Tool call result |
+------------------+
        |
        v
[Layer 1: micro_compact]        (silent, every turn)
  Replace non-read_file tool_result content older than last 3
  with "[Previous: used {tool_name}]"
        |
        v
[Check: tokens > 50000?]
   |               |
   no              yes
   |               |
   v               v
continue    [Layer 2: auto_compact]
              Save full transcript to .transcripts/
              Ask LLM to summarize conversation.
              Replace all messages with [summary].
```


## 压缩流程

Codex 使用三层压缩策略处理上下文溢出：

```text
┌─────────────────────────────────────────┐
│  Layer 1: micro-compact (单轮压缩)       │
│  - 移除工具结果的冗余输出                 │
│  - 截断过长的文件内容                     │
│  - 保留关键结构信息                       │
├─────────────────────────────────────────┤
│  Layer 2: auto-compact (自动压缩)        │
│  - 当 token 接近阈值时自动触发            │
│  - 将完整对话摘要为关键要点               │
│  - 保留最近 N 轮对话完整                 │
├─────────────────────────────────────────┤
│  Layer 3: archival (归档)               │
│  - 将早期对话移至 archival 存储           │
│  - 可通过 memory 工具检索                 │
│  - 支持跨会话知识保留                     │
└─────────────────────────────────────────┘
```

**配置项**：
| 参数 | 默认值 | 说明 |
|------|--------|------|
| compact_threshold | 0.8 | 触发压缩的上下文使用率 |
| keep_recent_turns | 5 | 压缩时保留的最近对话轮数 |
| max_archival | 100 | 最大归档条目数 |

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/core/src/compact.rs`

### Codex 实际实现

```rust
// codex-rs/core/src/compact.rs (简化)
pub struct CompactOptions {
    pub preserve_recent: usize,
    pub preserve_types: HashSet<MessageType>,
    pub max_tokens: usize,
}

pub fn compact_messages(
    messages: Vec<Message>,
    options: CompactOptions,
) -> Vec<Message> {
    let mut result = Vec::new();
    
    for (i, msg) in messages.iter().enumerate() {
        if should_preserve(msg, &options) {
            result.push(msg.clone());
        } else if is_recent(i, messages.len(), options.preserve_recent) {
            result.push(msg.clone());
        } else {
            result.push(compact_single(msg));
        }
    }
    
    result
}

fn should_preserve(msg: &Message, options: &CompactOptions) -> bool {
    // 保留 read_file 结果（参考材料）
    // 保留用户消息
    // 保留重要系统消息
}
```

### Codex 压缩实现

| 文件 | 功能 |
|------|------|
| `compact.rs` | 本地压缩逻辑 |
| `compact_remote.rs` | 远程压缩服务 V1 |
| `compact_remote_v2.rs` | 远程压缩服务 V2 |

### 关键类型 (Codex)

| 类型 | 说明 |
|------|------|
| `CompactOptions` | 压缩选项 |
| `MessageRole` | 消息角色 |
| `ContentType` | 内容类型 |

### Codex 压缩策略细节

```rust
// 保留策略
const PRESERVE_TYPES: &[MessageType] = &[
    MessageType::UserInput,      // 用户输入
    MessageType::SystemPrompt,   // 系统提示
    MessageType::Reference,      // 参考材料 (read_file)
];

// Micro Compact
fn micro_compact(msg: &mut Message) {
    if msg.is_tool_result() && msg.content.len() > 100 {
        msg.content = format!("[Previous: used {}]", msg.tool_name);
    }
}

// Auto Compact
async fn auto_compact(messages: Vec<Message>) -> Vec<Message> {
    // 1. 保存完整记录到文件
    save_transcript(&messages).await?;
    
    // 2. 调用远程压缩服务
    let summary = compact_remote::summarize(&messages).await?;
    
    // 3. 返回压缩后的消息
    vec![Message::summary(summary)]
}
```

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 压缩服务 | 本地 LLM | 远程压缩服务 |
| 保存格式 | JSONL | 结构化存储 |
| 保留策略 | 硬编码 | 可配置 |
| 触发方式 | Token 阈值 | 多条件判断 |

### 深入阅读

- `codex/codex-rs/core/src/compact.rs` - 本地压缩
- `codex/codex-rs/core/src/compact_remote.rs` - 远程压缩
- `codex/codex-rs/core/src/compact_remote_v2.rs` - V2 协议

## 核心概念

1. **micro_compact**: 每轮静默压缩，保留最近3个工具结果
2. **auto_compact**: 超过阈值自动压缩，保存完整记录到文件
3. **compact tool**: 模型手动触发压缩
4. **保留策略**: read_file 结果不压缩（参考材料需要保留）

## 变更内容

| 组件 | s05 | s06 |
|------|-----|-----|
| 工具 | 7个 | 8个 (+compact) |
| 压缩 | 无 | 三层策略 |
| 持久化 | 无 | .transcripts/ |
