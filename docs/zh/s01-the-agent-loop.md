# s01 - The Agent Loop

> One loop & Bash is all you need.

## 问题

语言模型无法直接操作真实世界。它们只能生成文本，但无法执行命令、读取文件或修改代码。

## 解决方案

使用一个循环持续调用工具，直到模型决定停止：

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

核心代码：

```python
while True:
    response = LLM(messages, tools)
    messages.append(response)
    
    if response.stop_reason != "tool_calls":
        return  # 模型决定停止
    
    # 执行工具，收集结果
    results = execute_tools(response.tool_calls)
    messages.append(results)
```

## 核心概念

1. **消息列表**: 存储对话历史，每次工具执行后追加结果
2. **工具调用**: 模型请求执行特定操作
3. **停止条件**: 模型决定任务完成或需要用户输入

## 示例

```python
# 用户: "创建 hello.txt 文件"
# 模型: tool_call(bash, "touch hello.txt")
# 执行: (创建文件)
# 模型: "文件已创建"
```

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/core/src/client.rs`

### Codex 实际实现

Codex 使用 **Responses API** 进行 Agent Loop：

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

### 关键类型 (Codex)

| 类型 | 文件 | 说明 |
|------|------|------|
| `ResponsesRequest` | `codex-api/src/types.rs` | API 请求结构 |
| `ResponseEvent` | `codex-api/src/types.rs` | SSE 事件类型 |
| `FunctionCall` | `codex-api/src/types.rs` | 工具调用结构 |
| `CodexThread` | `codex-rs/core/src/codex_thread.rs` | 线程管理 |

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| API | Chat Completions API | Responses API |
| 响应方式 | 同步 | SSE 流式 |
| 事件类型 | `tool_calls` 数组 | `ResponseEvent` 枚举 |
| 线程管理 | 简单消息列表 | `CodexThread` 结构 |

### 深入阅读

- `codex/codex-rs/core/src/client.rs` - 客户端实现
- `codex/codex-rs/core/src/codex_thread.rs` - 线程管理
- `codex/codex-rs/codex-api/src/common.rs` - API 类型定义

## 变更内容

| 组件 | 之前 | 之后 |
|------|------|------|
| 工具 | 无 | bash |
| 循环 | 无 | while tool_calls |
