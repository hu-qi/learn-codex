# s09 - CLI Commands

> Command-line interface for all operations.

## Problem

Need to execute various operations through the command line, such as starting sessions, managing configurations, executing tasks, etc.

## Solution

CLI subcommand architecture:

```bash
codex thread new          # Create new session
codex thread resume <id>  # Resume session
codex config list         # List configuration
codex skill scan          # Scan skills
codex exec <command>      # Execute command
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/cli/`

### Codex Actual Implementation

```rust
// codex-rs/cli/src/main.rs (simplified)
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

### Main Commands (Codex)

| Command | Description |
|---------|-------------|
| `codex thread` | Session management |
| `codex config` | Configuration management |
| `codex skill` | Skill management |
| `codex exec` | Execute command |
| `codex mcp` | MCP management |

### Key Modules (Codex)

| Module | Description |
|--------|-------------|
| `cli/src/main.rs` | Entry point |
| `cli/src/commands/` | Command implementations |
| `cli/src/args.rs` | Argument parsing |

### Implementation Differences

| Aspect | Teaching Example | Codex Actual |
|--------|-----------------|--------------|
| Library | argparse | clap |
| Structure | Simple functions | Subcommand enum |
| Async | Sync | async/await |
| Output | print | rich output |

### Further Reading

- `codex/codex-rs/cli/src/main.rs` - CLI entry point
- `codex/codex-rs/cli/src/app_cmd.rs` - Command implementations

## Key Concepts

1. **Subcommands**: Commands grouped by functionality
2. **Argument parsing**: Type-safe argument handling
3. **Progress display**: Long operations show progress
4. **Error handling**: Friendly error messages

## Changes

| Component | s08 | s09 |
|-----------|-----|-----|
| Entry | Library | CLI |
| Commands | Functions | Subcommands |
| Interaction | API | CLI |
