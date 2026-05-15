# s10 - App Server Architecture

> Client-server architecture for scalability.

## 问题

单进程架构难以扩展，需要支持远程访问、多客户端、服务化部署。

## 解决方案

客户端-服务器架构：

```text
+-------------+     +----------------+     +-------------+
|   Client    | --> |   App Server   | --> |   OpenAI    |
|  (TUI/CLI)  |     |  (Daemon)      |     |    API      |
+-------------+     +----------------+     +-------------+
       ^                   |
       |                   v
       +--------- Events --+
```

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/app-server/`

### Codex 实际实现

```rust
// codex-rs/app-server/src/lib.rs (简化)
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

### API 协议 (Codex)

| 端点 | 方法 | 说明 |
|------|------|------|
| `/thread/new` | POST | 创建会话 |
| `/thread/{id}` | GET | 获取会话 |
| `/thread/{id}/turn` | POST | 执行轮次 |
| `/config` | GET/PUT | 配置管理 |

### 关键模块 (Codex)

| 模块 | 文件 | 说明 |
|------|------|------|
| Server | `app-server/src/server.rs` | 服务器 |
| Protocol | `app-server-protocol/` | 协议定义 |
| Client | `app-server-client/` | 客户端库 |
| Daemon | `app-server-daemon/` | 守护进程 |

### 协议类型

```rust
// v2 协议
pub enum ServerMessage {
    ThreadCreated(ThreadCreatedNotification),
    TurnStarted(TurnStartedNotification),
    TurnCompleted(TurnCompletedNotification),
    ToolCallProgress(ToolCallProgressNotification),
    Error(ErrorNotification),
}
```

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 传输 | HTTP | WebSocket/SSE |
| 协议 | JSON | 类型化协议 |
| 部署 | 单进程 | 守护进程 |
| 扩展 | 无 | 多客户端 |

### 深入阅读

- `codex/codex-rs/app-server/src/lib.rs` - 服务器实现
- `codex/codex-rs/app-server-protocol/src/protocol/v2/mod.rs` - V2 协议
- `codex/codex-rs/app-server/README.md` - 架构文档

## 核心概念

1. **分离关注点**: 客户端和服务器独立
2. **事件驱动**: 通过事件通知状态变化
3. **可扩展**: 支持多客户端连接
4. **可部署**: 作为服务运行

## 变更内容

| 组件 | s09 | s10 |
|------|-----|-----|
| 架构 | 单进程 | 客户端-服务器 |
| 通信 | 函数调用 | 网络协议 |
| 部署 | 嵌入 | 独立服务 |
