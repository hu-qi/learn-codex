# MCP Integration Architecture

> Source: `codex/codex-rs/codex-mcp/` + `codex/codex-rs/rmcp-client/`

## Overview

The MCP (Model Context Protocol) integration allows Codex to connect to external tool servers, expanding capabilities beyond built-in tools.

## Module Structure

```
codex-rs/codex-mcp/src/
├── lib.rs                     # Module exports
├── mcp_connection_manager.rs  # Connection lifecycle
├── mcp_tool_adapter.rs        # Tool protocol adapter
└── ...

codex-rs/rmcp-client/src/
├── lib.rs                     # MCP client library
├── client.rs                  # Client implementation
├── protocol.rs                # Protocol types
└── ...
```

## Key Components

### 1. Connection Manager (`mcp_connection_manager.rs`)

Manages lifecycle of MCP server connections:

```rust
pub struct McpConnectionManager {
    connections: HashMap<String, McpConnection>,
    config: McpConfig,
}

impl McpConnectionManager {
    /// Start MCP server from config
    pub async fn start_server(&mut self, name: &str, config: &ServerConfig) -> Result<()>;
    
    /// Discover available tools from server
    pub async fn discover_tools(&self, server: &str) -> Result<Vec<ToolDefinition>>;
    
    /// Execute tool via MCP protocol
    pub async fn execute_tool(&self, server: &str, tool: &str, args: Value) -> Result<Value>;
    
    /// Shutdown server
    pub async fn shutdown(&mut self, name: &str) -> Result<()>;
}
```

### 2. MCP Tool Adapter (`mcp_tool_adapter.rs`)

Bridges MCP tools to Codex's internal tool system:

```rust
pub struct McpToolAdapter;

impl McpToolAdapter {
    /// Convert MCP tool to Codex ToolSpec
    pub fn to_tool_spec(mcp_tool: &McpTool) -> ToolSpec;
    
    /// Convert Codex tool result to MCP response
    pub fn from_tool_output(output: ToolOutput) -> McpResponse;
}
```

### 3. MCP Client (`rmcp-client/`)

Lightweight MCP protocol client:

```rust
pub struct McpClient {
    transport: Box<dyn Transport>,
}

impl McpClient {
    pub async fn initialize(&mut self) -> Result<ServerInfo>;
    pub async fn list_tools(&self) -> Result<Vec<McpTool>>;
    pub async fn call_tool(&self, name: &str, args: Value) -> Result<Value>;
}
```

## MCP Protocol Flow

```
Codex Agent
    |
    v
McpConnectionManager
    |
    +-- Start server process (stdio/SSE)
    |
    v
McpClient (rmcp-client)
    |
    +-- initialize()  →  ServerInfo
    +-- list_tools()  →  [McpTool]
    +-- call_tool()   →  Result
    |
    v
MCP Server (external process)
    |
    +-- Memory server
    +-- Filesystem server
    +-- Custom servers
```

## Configuration

```toml
# .codex/config.toml
[mcp.servers.memory]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-memory"]

[mcp.servers.filesystem]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "/path"]
```

## Course Mapping

| Course | MCP Concept | Source File |
|--------|------------|-------------|
| s05 | Connection management | `mcp_connection_manager.rs` |
| s05 | Tool discovery | `mcp_connection_manager.rs` |
| s05 | Protocol communication | `rmcp-client/` |

## Implementation Differences

| Aspect | Codex (Rust) | Teaching (Python) |
|--------|-------------|-------------------|
| Transport | stdio/SSE | stdio |
| Protocol | Type-safe | JSON-RPC dict |
| Process mgmt | tokio::process | subprocess |
| Discovery | Automatic | Manual config |
