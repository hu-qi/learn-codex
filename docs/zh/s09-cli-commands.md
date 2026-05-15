# s09 - CLI Commands

> Command-line interface for all operations.

## 问题

需要通过命令行执行各种操作，如启动会话、管理配置、执行任务等。

## 解决方案

CLI 子命令架构：

```bash
codex thread new          # 创建新会话
codex thread resume <id>  # 恢复会话
codex config list         # 列出配置
codex skill scan          # 扫描技能
codex exec <command>      # 执行命令
```

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/cli/`

### Codex 实际实现

```rust
// codex-rs/cli/src/main.rs (简化)
#[derive(Parser)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    Thread(ThreadCommands),
    Config(ConfigCommands),
    Skill(SkillCommands),
    Exec(ExecCommand),
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    
    match cli.command {
        Commands::Thread(cmd) => handle_thread(cmd).await,
        Commands::Config(cmd) => handle_config(cmd).await,
        Commands::Skill(cmd) => handle_skill(cmd).await,
        Commands::Exec(cmd) => handle_exec(cmd).await,
    }
}
```

### 主要命令 (Codex)

| 命令 | 说明 |
|------|------|
| `codex thread` | 会话管理 |
| `codex config` | 配置管理 |
| `codex skill` | 技能管理 |
| `codex exec` | 执行命令 |
| `codex mcp` | MCP 管理 |

### 关键模块 (Codex)

| 模块 | 说明 |
|------|------|
| `cli/src/main.rs` | 入口 |
| `cli/src/commands/` | 命令实现 |
| `cli/src/args.rs` | 参数解析 |

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 库 | argparse | clap |
| 结构 | 简单函数 | 子命令枚举 |
| 异步 | 同步 | async/await |
| 输出 | print | rich output |

### 深入阅读

- `codex/codex-rs/cli/src/main.rs` - CLI 入口
- `codex/codex-rs/cli/src/app_cmd.rs` - 命令实现

## 核心概念

1. **子命令**: 按功能分组命令
2. **参数解析**: 类型安全的参数处理
3. **进度显示**: 长操作显示进度
4. **错误处理**: 友好的错误信息

## 变更内容

| 组件 | s08 | s09 |
|------|-----|-----|
| 入口 | 库 | CLI |
| 命令 | 函数 | 子命令 |
| 交互 | API | CLI |
