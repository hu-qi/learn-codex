# Tools System Architecture

> Source: `codex/codex-rs/tools/`

## Overview

The tools module defines all built-in tools available to the agent, including shell execution, file operations, and tool specification framework.

## Module Structure

```
codex-rs/tools/src/
├── lib.rs                 # Module exports
├── tool_definition.rs     # Tool definitions
├── tool_spec.rs           # Tool specifications
├── responses_api.rs       # Responses API adapter
├── shell_tool.rs          # Shell command tool
├── read_file.rs           # File read tool
├── write_file.rs          # File write tool
├── edit_file.rs           # File edit tool
├── glob_tool.rs           # Glob search tool
├── grep_tool.rs           # Content search tool
└── ...
```

## Key Components

### 1. Tool Definition (`tool_definition.rs`)

Defines the schema and metadata for each tool:

```rust
pub struct ToolDefinition {
    name: String,
    description: String,
    parameters: JsonSchema,
    required: Vec<String>,
}
```

### 2. Tool Specification (`tool_spec.rs`)

Runtime specification for tool execution:

```rust
pub struct ToolSpec {
    definition: ToolDefinition,
    executor: Box<dyn ToolExecutor>,
}

pub trait ToolExecutor {
    async fn execute(&self, args: Value) -> Result<ToolOutput>;
}
```

### 3. Built-in Tools

| Tool | File | Description |
|------|------|-------------|
| `shell` | `shell_tool.rs` | Execute shell commands |
| `read_file` | `read_file.rs` | Read file contents |
| `write_file` | `write_file.rs` | Write to files |
| `edit_file` | `edit_file.rs` | Edit file with diff |
| `glob` | `glob_tool.rs` | Search files by pattern |
| `grep` | `grep_tool.rs` | Search file contents |
| `compact` | (in core) | Compress context |
| `load_skill` | (in core) | Load skill on demand |

### 4. Responses API Adapter (`responses_api.rs`)

Converts between Codex tool definitions and OpenAI Responses API format:

```rust
impl ResponsesApi {
    fn to_function_tool(&self, spec: &ToolSpec) -> FunctionTool;
    fn from_function_call(&self, call: FunctionCall) -> ToolInvocation;
}
```

## Tool Execution Flow

```
LLM Response (function_call)
        |
        v
ResponsesApi::from_function_call()
        |
        v
ToolSpec::execute()
        |
        +-- shell_tool: subprocess with sandbox
        +-- read_file: fs::read with path validation
        +-- write_file: fs::write with diff generation
        +-- edit_file: apply edit operations
        +-- glob: walkdir pattern match
        +-- grep: ripgrep search
        |
        v
ToolOutput (content + metadata)
        |
        v
ResponsesApi::to_function_output()
```

## Course Mapping

| Course | Tool Concept | Source File |
|--------|-------------|-------------|
| s01 | Tool call loop | `responses_api.rs` |
| s02 | Tool definitions | `tool_definition.rs` |
| s02 | Shell tool | `shell_tool.rs` |
| s02 | File tools | `read_file.rs`, `write_file.rs` |

## Implementation Differences

| Aspect | Codex (Rust) | Teaching (Python) |
|--------|-------------|-------------------|
| Type system | Compile-time traits | Runtime duck typing |
| Execution | Async with tokio | Async with asyncio |
| Sandbox | OS-level | Pattern filtering |
| Diff | Efficient delta | String replacement |
