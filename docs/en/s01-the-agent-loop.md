# s01 - The Agent Loop

> One loop & Bash is all you need.

## Problem

Language models cannot directly interact with the real world. They can only generate text, but cannot execute commands, read files, or modify code.

## Solution

Use a loop to continuously call tools until the model decides to stop:

```text
+----------+      +-------+      +---------+
|   User   | ---> |  LLM  | ---> |  Tool   |
|  prompt  |      |       |      | execute |
+----------+      +---+---+      +----+----+
                      ^               |
                      |   tool_result |
                      +---------------+
                      (loop continues)
```

Core code:

```python
while True:
    response = LLM(messages, tools)
    messages.append(response)
    
    if response.stop_reason != "tool_calls":
        return  # Model decides to stop
    
    # Execute tools, collect results
    results = execute_tools(response.tool_calls)
    messages.append(results)
```

## Key Concepts

1. **Message List**: Stores conversation history, appends results after each tool execution
2. **Tool Calls**: Model requests to execute specific operations
3. **Stop Condition**: Model decides task is complete or needs user input

## Example

```python
# User: "Create hello.txt file"
# Model: tool_call(bash, "touch hello.txt")
# Execute: (creates file)
# Model: "File created"
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/core/src/client.rs`

### Codex Implementation

Codex uses the **Responses API** for the Agent Loop:

```rust
// codex-rs/core/src/client.rs (简化)
pub async fn stream_responses(
    request: ResponsesRequest,
) -> impl Stream<Item = Result<ResponseEvent>> {
    // 发送 SSE 请求到 OpenAI Responses API
    let stream = client.post("/responses")
        .json(&request)
        .send()
        .await?;
    
    // 处理 SSE 事件流
    while let Some(event) = stream.next().await {
        match event {
            ResponseEvent::FunctionCall(call) => {
                // 执行工具
                let result = execute_tool(call).await;
                // 通过 function_call_output 返回结果
                yield result;
            }
            ResponseEvent::Completed => break,
            _ => {}
        }
    }
}
```

### Key Types (Codex) (Codex)

| Type | File | Description |
|------|------|------|
| `ResponsesRequest` | `codex-api/src/types.rs` | API 请求结构 |
| `ResponseEvent` | `codex-api/src/types.rs` | SSE 事件类型 |
| `FunctionCall` | `codex-api/src/types.rs` | 工具调用结构 |
| `CodexThread` | `codex-rs/core/src/codex_thread.rs` | 线程管理 |

### Implementation Differences

| Aspect | Tutorial | Codex |
|------|---------|-----------|
| API | Chat Completions API | Responses API |
| 响应方式 | 同步 | SSE 流式 |
| 事件类型 | `tool_calls` 数组 | `ResponseEvent` 枚举 |
| 线程管理 | 简单消息列表 | `CodexThread` 结构 |

### Further Reading

- `codex/codex-rs/core/src/client.rs` - 客户端实现
- `codex/codex-rs/core/src/codex_thread.rs` - 线程管理
- `codex/codex-rs/codex-api/src/common.rs` - API 类型定义


## Changes

| Component | Before | After |
|-----------|--------|-------|
| Tools | None | bash |
| Loop | None | while tool_calls |
