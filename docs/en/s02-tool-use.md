# s02 - Tool Use

> The loop didn't change at all. I just added tools.

## Problem

Only bash tool is not enough. We need multiple operation capabilities: read files, write files, edit code, etc.

## Solution

Keep the loop unchanged, just add tools to the array and use a dispatch map to route calls:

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

Core code:

```python
TOOL_HANDLERS = {
    "bash": run_bash,
    "read_file": run_read,
    "write_file": run_write,
    "edit_file": run_edit,
}

# In the loop
for tool_call in response.tool_calls:
    handler = TOOL_HANDLERS[tool_call.name]
    output = handler(**tool_call.input)
    results.append(output)
```

## Tool List

| Tool | Function |
|------|----------|
| bash | Execute shell commands |
| read_file | Read file contents |
| write_file | Write file contents |
| edit_file | Replace text in file |

## Safety Checks

- Path escape check: Ensure file operations are restricted to working directory
- Dangerous command filter: Block `rm -rf /`, `sudo`, etc.

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/tools/`

### Codex Implementation

Codex uses a structured tool definition system:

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

### Key Types (Codex) (Codex)

| Type | File | Description |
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

### Implementation Differences

| Aspect | Tutorial | Codex |
|------|---------|-----------|
| 工具定义 | 字典 + 函数 | `ToolDefinition` 结构 |
| Schema | 手写 JSON | `JsonSchema` 生成 |
| 执行 | 同步函数 | async trait |
| 安全 | 简单字符串匹配 | 完整沙箱系统 |

### Further Reading

- `codex/codex-rs/tools/src/tool_definition.rs` - 工具定义
- `codex/codex-rs/tools/src/responses_api.rs` - API 适配
- `codex/codex-rs/core/src/safety.rs` - 安全检查


## Changes

| Component | s01 | s02 |
|-----------|-----|-----|
| Tools | bash | bash + read + write + edit |
| Dispatch | Direct call | TOOL_HANDLERS map |
| Safety | None | Path check + Command filter |
