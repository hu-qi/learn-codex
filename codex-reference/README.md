# Codex Source Reference

本目录记录 Codex 官方项目 (`codex/codex-rs/`) 的核心模块映射关系，用于教程内容生成。

## 模块映射表

| 教程课程 | Codex 源码模块 | 核心文件 | 说明 |
|---------|---------------|---------|------|
| s01 - Agent Loop | `codex-rs/core/` | `client.rs`, `codex_thread.rs` | Responses API 调用循环 |
| s02 - Tool System | `codex-rs/tools/` | `tool_definition.rs`, `responses_api.rs` | 工具定义和执行 |
| s03 - Skill System | `codex-rs/core/` | `skills.rs` | 技能动态加载 |
| s04 - Context Compact | `codex-rs/core/` | `compact.rs`, `compact_remote.rs` | 上下文压缩 |
| s05 - MCP Integration | `codex-rs/codex-mcp/` | `mcp_connection_manager.rs` | MCP 协议集成 |
| s06 - Sandbox | `codex-rs/sandboxing/` | 多平台沙箱实现 | 安全沙箱 |
| s07 - TUI Interface | `codex-rs/tui/` | `app.rs`, `chatwidget.rs` | 终端界面 |
| s08 - Configuration | `codex-rs/config/` | 配置系统 | 配置管理 |
| s09 - CLI | `codex-rs/cli/` | 命令行工具 | CLI 命令 |
| s10 - App Server | `codex-rs/app-server/` | 客户端-服务器架构 | API 服务 |
| s11 - Exec Policy | `codex-rs/execpolicy/` | 执行策略 | 权限控制 |
| s12 - Advanced | `codex-rs/thread-store/` | 线程存储 | 高级特性 |

## 核心概念提取

### Agent Loop (s01)

**Codex 实现**: `codex-rs/core/src/client.rs`

核心循环逻辑：
1. 构建 `ResponsesRequest` 发送到 OpenAI API
2. 接收 SSE 流式响应
3. 处理 `function_call` 事件，执行工具
4. 将工具结果通过 `function_call_output` 返回
5. 继续循环直到收到 `completed` 事件

**关键类型**:
- `ResponsesRequest` - 请求结构
- `ResponseEvent` - SSE 事件
- `FunctionCall` - 工具调用

### Tool System (s02)

**Codex 实现**: `codex-rs/tools/src/`

核心组件：
- `ToolDefinition` - 工具定义（name, description, parameters）
- `ToolSpec` - 工具规格
- `ResponsesApi` - Responses API 工具适配

**工具类型**:
- `shell` - Shell 命令执行
- `read_file` - 文件读取
- `write_file` - 文件写入
- `edit_file` - 文件编辑

### Skill System (s03)

**Codex 实现**: `codex-rs/core/src/skills.rs`

核心机制：
1. 扫描 `.codex/skills/` 目录下的 SKILL.md
2. 解析 YAML frontmatter 提取元数据
3. 在系统提示词中注入技能列表（Layer 1）
4. 当模型调用 `load_skill` 时注入完整内容（Layer 2）

**关键类型**:
- `SkillMetadata` - 技能元数据
- `SkillInjections` - 技能注入内容
- `SkillsManager` - 技能管理器

### Context Compact (s04)

**Codex 实现**: `codex-rs/core/src/compact.rs`

压缩策略：
1. 微压缩 (micro_compact) - 每轮静默处理
2. 远程压缩 (compact_remote) - 调用压缩服务
3. 保留重要消息（参考材料等）

## 代码转换规则

### Rust → Python

| Rust | Python |
|------|--------|
| `struct` | `class` (Pydantic) |
| `enum` | `Enum` |
| `Result<T, E>` | `try/except` |
| `Option<T>` | `Optional[T]` |
| `Vec<T>` | `list[T]` |
| `HashMap<K, V>` | `dict[K, V]` |
| `async fn` | `async def` |
| `impl Future` | `await` |

### Rust → TypeScript

| Rust | TypeScript |
|------|------------|
| `struct` | `interface` |
| `enum` | `enum` |
| `Result<T, E>` | `try/catch` |
| `Option<T>` | `T \| undefined` |
| `Vec<T>` | `T[]` |
| `HashMap<K, V>` | `Record<K, V>` |
| `async fn` | `async function` |
| `impl Future` | `await` |

## 参考路径

- Codex 源码: `codex/codex-rs/`
- Codex 文档: `codex/AGENTS.md`
- Codex 配置: `codex/codex-rs/core/src/config/`
