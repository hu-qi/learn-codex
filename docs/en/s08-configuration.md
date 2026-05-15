# s08 - Configuration System

> Flexible configuration for different environments.

## Problem

Different environments require different configurations (development, testing, production). Hardcoded configuration is not flexible enough.

## Solution

Multi-layer configuration system with environment overrides:

```text
Configuration priority (highest to lowest):
1. Command-line arguments
2. Environment variables
3. User config file (~/.codex/config.toml)
4. Project config file (.codex/config.toml)
5. Default values
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/config/`

### Codex Actual Implementation

```rust
// codex-rs/config/src/lib.rs (simplified)
pub struct Config {
    pub model: ModelConfig,
    pub tools: ToolsConfig,
    pub sandbox: SandboxConfig,
    pub mcp: McpConfig,
}

pub struct ConfigLoader {
    paths: Vec<PathBuf>,
}

impl ConfigLoader {
    pub fn load(&self) -> Result<Config> {
        let mut config = Config::default();
        
        // Load by priority
        for path in &self.paths {
            if path.exists() {
                let layer = ConfigLayer::from_file(path)?;
                config.merge(layer);
            }
        }
        
        // Environment variable override
        config.apply_env_vars();
        
        Ok(config)
    }
}
```

### Config File Format (Codex)

```toml
# ~/.codex/config.toml
[model]
provider = "openai"
model_id = "gpt-4-turbo"
max_tokens = 8000

[tools]
enabled = ["shell", "read_file", "write_file"]

[sandbox]
enabled = true
timeout = 120

[mcp.servers.memory]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-memory"]
```

### Key Types (Codex)

| Type | Description |
|------|-------------|
| `Config` | Main config structure |
| `ConfigLayer` | Configuration layer |
| `ConfigLoader` | Config loader |

### Config Schema

Codex auto-generates configuration schema:

```bash
# Generate schema
just write-config-schema
# Output: codex-rs/core/config.schema.json
```

### Implementation Differences

| Aspect | Teaching Example | Codex Actual |
|--------|-----------------|--------------|
| Format | .env | TOML |
| Layers | Single | Multi-layer override |
| Schema | None | JSON Schema |
| Validation | None | Type validation |

### Further Reading

- `codex/codex-rs/config/src/lib.rs` - Configuration core
- `codex/codex-rs/core/src/config/` - Config module
- `codex/codex-rs/core/config.schema.json` - Schema definition

## Key Concepts

1. **Layered configuration**: Multiple config sources merged by priority
2. **Type safety**: Configuration items have explicit type definitions
3. **Environment isolation**: Different environments use different configs
4. **Hot reload**: Configuration changes without restart

## Changes

| Component | s07 | s08 |
|-----------|-----|-----|
| Config | Hardcoded | Multi-layer |
| Format | Code | TOML |
| Environment | None | Multi-environment support |
