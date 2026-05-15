# s10 - App Server Architecture

> Client-server architecture for scalability.

## Problem

Single-process architecture is difficult to scale. Need to support remote access, multiple clients, and service deployment.

## Solution

Client-server architecture:

```text
+-------------+     +----------------+     +-------------+
|   Client    | --> |   App Server   | --> |   OpenAI    |
|  (TUI/CLI)  |     |  (Daemon)      |     |    API      |
+-------------+     +----------------+     +-------------+
       ^                   |
       |                   v
       +--------- Events --+
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/app-server/`

### Codex Actual Implementation

```rust
// codex-rs/app-server/src/lib.rs (simplified)
pub struct AppServer {
    config: ServerConfig,
    clients: HashMap<ClientId, ClientHandle>,
}

impl AppServer {
    pub async fn run(&self) -> Result<()> {
        let listener = TcpListener::bind(&self.config.addr).await?;
        
        loop {
            let (stream, _) = listener.accept().await?;
            let client = ClientHandle::new(stream);
            
            tokio::spawn(async move {
                client.handle_requests().await
            });
        }
    }
}
```

### API Protocol (Codex)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/thread/new` | POST | Create session |
| `/thread/{id}` | GET | Get session |
| `/thread/{id}/turn` | POST | Execute turn |
| `/config` | GET/PUT | Config management |

### Key Modules (Codex)

| Module | File | Description |
|--------|------|-------------|
| Server | `app-server/src/server.rs` | Server |
| Protocol | `app-server-protocol/` | Protocol definition |
| Client | `app-server-client/` | Client library |
| Daemon | `app-server-daemon/` | Daemon process |

### Protocol Types

```rust
// v2 protocol
pub enum ServerMessage {
    ThreadCreated(ThreadCreatedNotification),
    TurnStarted(TurnStartedNotification),
    TurnCompleted(TurnCompletedNotification),
    ToolCallProgress(ToolCallProgressNotification),
    Error(ErrorNotification),
}
```

### Implementation Differences

| Aspect | Teaching Example | Codex Actual |
|--------|-----------------|--------------|
| Transport | HTTP | WebSocket/SSE |
| Protocol | JSON | Typed protocol |
| Deployment | Single process | Daemon |
| Scaling | None | Multiple clients |

### Further Reading

- `codex/codex-rs/app-server/src/lib.rs` - Server implementation
- `codex/codex-rs/app-server-protocol/src/protocol/v2/mod.rs` - V2 protocol
- `codex/codex-rs/app-server/README.md` - Architecture docs

## Key Concepts

1. **Separation of concerns**: Client and server are independent
2. **Event-driven**: State changes communicated via events
3. **Scalable**: Supports multiple client connections
4. **Deployable**: Runs as a service

## Changes

| Component | s09 | s10 |
|-----------|-----|-----|
| Architecture | Single process | Client-server |
| Communication | Function calls | Network protocol |
| Deployment | Embedded | Standalone service |
