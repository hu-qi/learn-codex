# s02 - Tool Use

> The loop didn't change at all. I just added tools.

## 问题

只有 bash 工具不够用。我们需要读取文件、写入文件、编辑代码等多种操作能力。

## 解决方案

保持循环不变，只添加工具到数组，并用调度映射路由调用：

```text
+----------+      +-------+      +------------------+
|   User   | ---> |  LLM  | ---> | Tool Dispatch    |
|  prompt  |      |       |      | {                |
+----------+      +---+---+      |   bash: run_bash |
                      ^          |   read: run_read |
                      |          |   write: run_wr  |
                      +----------+   edit: run_edit |
                      tool_result| }                |
                                 +------------------+
```

核心代码：

```python
TOOL_HANDLERS = {
    "bash": run_bash,
    "read_file": run_read,
    "write_file": run_write,
    "edit_file": run_edit,
}

# 在循环中
for tool_call in response.tool_calls:
    handler = TOOL_HANDLERS[tool_call.name]
    output = handler(**tool_call.input)
    results.append(output)
```

## 工具列表

| 工具 | 功能 |
|------|------|
| bash | 执行 shell 命令 |
| read_file | 读取文件内容 |
| write_file | 写入文件内容 |
| edit_file | 替换文件中的文本 |

## 安全检查

- 路径逃逸检查：确保文件操作限制在工作目录内
- 危险命令过滤：阻止 `rm -rf /`、`sudo` 等

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/tools/`

### Codex 实际实现

Codex 使用结构化的工具定义系统：

```rust
// codex-rs/tools/src/tool_definition.rs (简化)
pub struct ToolDefinition {
    pub name: String,
    pub description: String,
    pub parameters: JsonSchema,
}

// codex-rs/tools/src/responses_api.rs
pub struct ResponsesApiTool {
    definition: ToolDefinition,
    handler: Box<dyn ToolHandler>,
}

impl ResponsesApiTool {
    pub async fn execute(&self, input: Value) -> Result<String> {
        self.handler.handle(input).await
    }
}
```

### 关键类型 (Codex)

| 类型 | 文件 | 说明 |
|------|------|------|
| `ToolDefinition` | `tool_definition.rs` | 工具定义结构 |
| `ToolSpec` | `tool_spec.rs` | 工具规格 |
| `ResponsesApi` | `responses_api.rs` | Responses API 适配 |
| `ToolConfig` | `tool_config.rs` | 工具配置 |

### Codex 内置工具

| 工具 | 实现位置 | 说明 |
|------|---------|------|
| shell | `codex-rs/core/src/shell.rs` | Shell 命令执行 |
| read_file | `codex-rs/core/src/exec.rs` | 文件读取 |
| write_file | `codex-rs/core/src/exec.rs` | 文件写入 |
| edit_file | `codex-rs/core/src/apply_patch.rs` | 文件编辑 |

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 工具定义 | 字典 + 函数 | `ToolDefinition` 结构 |
| Schema | 手写 JSON | `JsonSchema` 生成 |
| 执行 | 同步函数 | async trait |
| 安全 | 简单字符串匹配 | 完整沙箱系统 |

### 深入阅读

- `codex/codex-rs/tools/src/tool_definition.rs` - 工具定义
- `codex/codex-rs/tools/src/responses_api.rs` - API 适配
- `codex/codex-rs/core/src/safety.rs` - 安全检查

## 变更内容

| 组件 | s01 | s02 |
|------|-----|-----|
| 工具 | bash | bash + read + write + edit |
| 调度 | 直接调用 | TOOL_HANDLERS 映射 |
| 安全 | 无 | 路径检查 + 命令过滤 |
