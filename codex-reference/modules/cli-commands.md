# CLI Commands Architecture

> Source: `codex/codex-rs/cli/` + `codex/codex-rs/arg0/`

## Overview

The CLI module provides the command-line interface for Codex, using the clap library for argument parsing with a subcommand architecture.

## Module Structure

```
codex-rs/cli/src/
├── main.rs                  # Entry point
├── args.rs                  # Argument definitions
├── commands/
│   ├── thread.rs            # Thread management commands
│   ├── config.rs            # Configuration commands
│   ├── skill.rs             # Skill management commands
│   └── ...
└── lib.rs

codex-rs/arg0/src/
├── lib.rs                   # Binary name handling
└── ...
```

## Key Components

### 1. Main Entry (`main.rs`)

```rust
#[derive(Parser)]
#[command(name = "codex", about = "AI coding agent")]
struct Cli {
    #[command(subcommand)]
    command: Commands,
    
    #[arg(long, global = true)]
    config: Option<PathBuf>,
}

#[derive(Subcommand)]
enum Commands {
    /// Start interactive session
    Thread(ThreadCommands),
    
    /// Manage configuration
    Config(ConfigCommands),
    
    /// Manage skills
    Skill(SkillCommands),
    
    /// Execute a command
    Exec(ExecCommand),
    
    /// Manage MCP servers
    Mcp(McpCommands),
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    
    match cli.command {
        Commands::Thread(cmd) => handle_thread(cmd).await,
        Commands::Config(cmd) => handle_config(cmd).await,
        Commands::Skill(cmd) => handle_skill(cmd).await,
        Commands::Exec(cmd) => handle_exec(cmd).await,
        Commands::Mcp(cmd) => handle_mcp(cmd).await,
    }
}
```

### 2. Thread Commands (`commands/thread.rs`)

```rust
#[derive(Subcommand)]
enum ThreadCommands {
    /// Create a new thread
    New {
        #[arg(short, long)]
        model: Option<String>,
    },
    
    /// Resume an existing thread
    Resume {
        /// Thread ID to resume
        id: String,
    },
    
    /// List all threads
    List,
    
    /// Delete a thread
    Delete {
        id: String,
    },
}
```

### 3. Configuration Commands (`commands/config.rs`)

```rust
#[derive(Subcommand)]
enum ConfigCommands {
    /// List all configuration
    List,
    
    /// Get a specific value
    Get { key: String },
    
    /// Set a configuration value
    Set { key: String, value: String },
    
    /// Validate configuration
    Validate,
}
```

## Command Flow

```
User: codex thread new --model gpt-4
        |
        v
clap::parse()
        |
        v
Commands::Thread(ThreadCommands::New { model: Some("gpt-4") })
        |
        v
handle_thread(cmd)
        |
        v
ThreadManager::create(model)
        |
        v
AppServer::thread_new()
        |
        v
Start interactive session
```

## Course Mapping

| Course | CLI Concept | Source File |
|--------|------------|-------------|
| s09 | Entry point | `main.rs` |
| s09 | Subcommands | `args.rs` |
| s09 | Thread commands | `commands/thread.rs` |
| s09 | Config commands | `commands/config.rs` |

## Implementation Differences

| Aspect | Codex (Rust) | Teaching (Python) |
|--------|-------------|-------------------|
| Parser | clap | argparse |
| Async | tokio | asyncio |
| Output | ratatui rich | rich/print |
| Error | anyhow | try/except |
| Commands | Enum dispatch | if/elif |
