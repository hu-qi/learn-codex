# s01 - Agent ループ

> One loop & Bash is all you need.

## 問題

言語モデルは現実世界と直接やり取りできません。テキストを生成することしかできず、コマンドを実行したり、ファイルを読み取ったり、コードを変更したりすることはできません。

## 解決策

モデルが停止を決定するまでツールを継続的に呼び出すループを使用します：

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

コアコード：

```python
while True:
    response = LLM(messages, tools)
    messages.append(response)
    
    if response.stop_reason != "tool_calls":
        return  # モデルが停止を決定
    
    # ツールを実行し、結果を収集
    results = execute_tools(response.tool_calls)
    messages.append(results)
```

## 主要概念

1. **メッセージリスト**: 会話履歴を保存し、各ツール実行後に結果を追加
2. **ツール呼び出し**: モデルが特定の操作の実行を要求
3. **停止条件**: モデルがタスク完了またはユーザー入力が必要と判断

## 例

```python
# ユーザー: "hello.txt ファイルを作成"
# モデル: tool_call(bash, "touch hello.txt")
# 実行: (ファイルを作成)
# モデル: "ファイルが作成されました"
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/core/src/client.rs`

### Codex 実装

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

### 主要な型 (Codex) (Codex)

| 型 | ファイル | 説明 |
|------|------|------|
| `ResponsesRequest` | `codex-api/src/types.rs` | API 请求结构 |
| `ResponseEvent` | `codex-api/src/types.rs` | SSE 事件类型 |
| `FunctionCall` | `codex-api/src/types.rs` | 工具调用结构 |
| `CodexThread` | `codex-rs/core/src/codex_thread.rs` | 线程管理 |

### 実装の違い

| 側面 | チュートリアル | Codex 実装 |
|------|---------|-----------|
| API | Chat Completions API | Responses API |
| 响应方式 | 同步 | SSE 流式 |
| 事件类型 | `tool_calls` 数组 | `ResponseEvent` 枚举 |
| 线程管理 | 简单消息列表 | `CodexThread` 结构 |

### さらなる読み

- `codex/codex-rs/core/src/client.rs` - 客户端实现
- `codex/codex-rs/core/src/codex_thread.rs` - 线程管理
- `codex/codex-rs/codex-api/src/common.rs` - API 类型定义


## 変更内容

| コンポーネント | 前 | 後 |
|---------------|-----|-----|
| ツール | なし | bash |
| ループ | なし | while tool_calls |
