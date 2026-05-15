# s08 - Configuration System

> Flexible configuration for different environments.

## 问题

不同环境需要不同配置（开发、测试、生产），硬编码配置不够灵活。

## 解决方案

多层配置系统，支持环境覆盖：

```text
配置优先级（从高到低）:
1. 命令行参数
2. 环境变量
3. 用户配置文件 (~/.codex/config.toml)
4. 项目配置文件 (.codex/config.toml)
5. 默认值
```

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/config/`

### Codex 实际实现

```rust
// codex-rs/config/src/lib.rs (简化)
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
        
        // 按优先级加载
        for path in &self.paths {
            if path.exists() {
                let layer = ConfigLayer::from_file(path)?;
                config.merge(layer);
            }
        }
        
        // 环境变量覆盖
        config.apply_env_vars();
        
        Ok(config)
    }
}
```

### 配置文件格式 (Codex)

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

### 关键类型 (Codex)

| 类型 | 说明 |
|------|------|
| `Config` | 主配置结构 |
| `ConfigLayer` | 配置层 |
| `ConfigLoader` | 配置加载器 |

### 配置 Schema

Codex 自动生成配置 schema：

```bash
# 生成 schema
just write-config-schema
# 输出: codex-rs/core/config.schema.json
```

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 格式 | .env | TOML |
| 层级 | 单层 | 多层覆盖 |
| Schema | 无 | JSON Schema |
| 验证 | 无 | 类型验证 |

### 深入阅读

- `codex/codex-rs/config/src/lib.rs` - 配置核心
- `codex/codex-rs/core/src/config/` - 配置模块
- `codex/codex-rs/core/config.schema.json` - Schema 定义

## 核心概念

1. **分层配置**: 多个配置源按优先级合并
2. **类型安全**: 配置项有明确的类型定义
3. **环境隔离**: 不同环境使用不同配置
4. **热重载**: 配置变更无需重启

## 变更内容

| 组件 | s07 | s08 |
|------|-----|-----|
| 配置 | 硬编码 | 多层配置 |
| 格式 | 代码 | TOML |
| 环境 | 无 | 多环境支持 |
