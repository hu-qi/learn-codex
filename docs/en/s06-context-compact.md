# s06 - Context Compact

> The agent can forget strategically and keep working forever.

## Problem

Long conversations exhaust context window, making it impossible to continue work or losing early important information.

## Solution

Three-layer compression strategy that lets the agent work forever:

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
                    |
                    v
            [Layer 3: compact tool]
              Model calls compact -> immediate summarization.
              Same as auto, triggered manually.
```

## Key Concepts

1. **micro_compact**: Silent compression every turn, keeps last 3 tool results
2. **auto_compact**: Automatic compression when threshold exceeded, saves full transcript to file
3. **compact tool**: Manual compression triggered by model
4. **Preservation Policy**: read_file results not compressed (reference material to keep)

## Compression Flow

```text
Original conversation → micro_compact → check tokens
                                        ↓ exceeds threshold
                                  auto_compact
                                  - save to .transcripts/
                                  - LLM summarize
                                  - replace message list
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/core/src/compact.rs`

### Codex Implementation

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

### Key Types (Codex) (Codex)

| Type | Description |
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

### Implementation Differences

| Aspect | Tutorial | Codex |
|------|---------|-----------|
| 压缩服务 | 本地 LLM | 远程压缩服务 |
| 保存格式 | JSONL | 结构化存储 |
| 保留策略 | 硬编码 | 可配置 |
| 触发方式 | Token 阈值 | 多条件判断 |

### Further Reading

- `codex/codex-rs/core/src/compact.rs` - 本地压缩
- `codex/codex-rs/core/src/compact_remote.rs` - 远程压缩
- `codex/codex-rs/core/src/compact_remote_v2.rs` - V2 协议


## Changes

| Component | s05 | s06 |
|-----------|-----|-----|
| Tools | 7 | 8 (+compact) |
| Compression | None | Three-layer strategy |
| Persistence | None | .transcripts/ |
