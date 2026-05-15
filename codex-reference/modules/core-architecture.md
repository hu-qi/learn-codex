# Core Module Architecture

> Source: `codex/codex-rs/core/`

## Overview

The core module is the heart of Codex, containing the Agent Loop, skill system, context compression, configuration, and all shared types.

## Module Structure

```
codex-rs/core/src/
├── client.rs              # Agent Loop - Responses API client
├── codex_thread.rs        # Thread management
├── codex_delegate.rs      # LLM delegation
├── compact.rs             # Context compression (local)
├── compact_remote.rs      # Context compression (remote)
├── skills.rs              # Skill system
├── config/
│   ├── config.rs          # Configuration types
│   └── config_layer.rs    # Config layer merging
├── tools/
│   └── mod.rs             # Tool execution framework
├── guardian/
│   └── mod.rs             # Approval system
├── lib.rs                 # Module exports
└── ...
```

## Key Components

### 1. Agent Loop (`client.rs`)

The central execution loop that drives all agent behavior:

```rust
// Simplified flow
pub async fn submit(&mut self, input: UserInput) -> Result<()> {
    loop {
        // 1. Build ResponsesRequest
        let request = self.build_request(&input);
        
        // 2. Send to OpenAI via SSE
        let stream = self.client.stream(request).await?;
        
        // 3. Process events
        for event in stream {
            match event {
                ResponseEvent::FunctionCall(call) => {
                    // 4. Execute tool
                    let result = self.execute_tool(call).await;
                    // 5. Return tool result
                    self.send_tool_output(result).await;
                }
                ResponseEvent::Completed => break,
                _ => {}
            }
        }
    }
}
```

**Key Types**:
- `ResponsesRequest` - Request structure
- `ResponseEvent` - SSE event types
- `FunctionCall` - Tool invocation

### 2. Thread Management (`codex_thread.rs`)

Manages the lifecycle of a conversation thread:

```rust
pub struct CodexThread {
    id: ThreadId,
    messages: Vec<Message>,
    state: ThreadState,
    config: Config,
}
```

### 3. Skill System (`skills.rs`)

Dynamic skill loading with two-layer injection:

```rust
pub struct SkillsManager {
    skills_dir: PathBuf,
    loaded: HashMap<String, Skill>,
}

impl SkillsManager {
    // Layer 1: Inject skill list into system prompt
    fn inject_skill_list(&self) -> String;
    
    // Layer 2: Load full skill content on demand
    async fn load_skill(&mut self, name: &str) -> Result<Skill>;
}
```

### 4. Context Compression (`compact.rs`)

Three-layer compression strategy:

```rust
pub struct CompactResult {
    summary: String,
    removed_count: usize,
    tokens_saved: usize,
}

// Micro-compact: silent, every turn
fn micro_compact(messages: &mut Vec<Message>);

// Auto-compact: triggered by threshold
async fn auto_compact(messages: &mut Vec<Message>) -> Result<CompactResult>;

// Compact tool: model-triggered
async fn compact_tool(messages: &mut Vec<Message>) -> Result<CompactResult>;
```

### 5. Guardian (`guardian/`)

Approval system for sensitive operations:

```rust
pub struct Guardian {
    policy: ExecutionPolicy,
}

impl Guardian {
    fn check(&self, action: &Action) -> GuardianResult;
    async fn request_approval(&self, action: &Action) -> Result<bool>;
}
```

## Module Dependencies

```
client.rs
    ├── codex_thread.rs
    │       └── config/
    ├── codex_delegate.rs
    │       └── tools/
    ├── skills.rs
    ├── compact.rs
    │       └── compact_remote.rs
    └── guardian/
```

## Course Mapping

| Course | Core File | Concept |
|--------|-----------|---------|
| s01 | `client.rs` | Agent Loop |
| s02 | `tools/mod.rs` | Tool execution |
| s03 | `skills.rs` | Skill loading |
| s04 | `compact.rs` | Context compression |
| s08 | `config/` | Configuration |
| s11 | `guardian/` | Approval system |
