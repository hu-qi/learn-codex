# s10 - App Server アーキテクチャ

> スケーラビリティのためのクライアント・サーバーアーキテクチャ。

## 問題

単一プロセスアーキテクチャはスケーリングが困難であり、リモートアクセス、マルチクライアント、サービスデプロイのサポートが必要です。

## 解決策

クライアント・サーバーアーキテクチャ：

```text
+-------------+     +----------------+     +-------------+
|   Client    | --> |   App Server   | --> |   OpenAI    |
|  (TUI/CLI)  |     |  (Daemon)      |     |    API      |
+-------------+     +----------------+     +-------------+
       ^                   |
       |                   v
       +--------- Events --+
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/app-server/`

### Codex の実際の実装

```rust
// codex-rs/app-server/src/lib.rs (簡略化)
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

### API プロトコル (Codex)

| エンドポイント | メソッド | 説明 |
|--------------|---------|------|
| `/thread/new` | POST | セッション作成 |
| `/thread/{id}` | GET | セッション取得 |
| `/thread/{id}/turn` | POST | ターン実行 |
| `/config` | GET/PUT | 設定管理 |

### 主要モジュール (Codex)

| モジュール | ファイル | 説明 |
|-----------|---------|------|
| Server | `app-server/src/server.rs` | サーバー |
| Protocol | `app-server-protocol/` | プロトコル定義 |
| Client | `app-server-client/` | クライアントライブラリ |
| Daemon | `app-server-daemon/` | デーモンプロセス |

### プロトコル型

```rust
// v2 プロトコル
pub enum ServerMessage {
    ThreadCreated(ThreadCreatedNotification),
    TurnStarted(TurnStartedNotification),
    TurnCompleted(TurnCompletedNotification),
    ToolCallProgress(ToolCallProgressNotification),
    Error(ErrorNotification),
}
```

### 実装の違い

| 側面 | 教学例 | Codex 実際 |
|------|--------|-----------|
| 転送 | HTTP | WebSocket/SSE |
| プロトコル | JSON | 型付きプロトコル |
| デプロイ | 単一プロセス | デーモン |
| スケーリング | なし | マルチクライアント |

### 参考資料

- `codex/codex-rs/app-server/src/lib.rs` - サーバー実装
- `codex/codex-rs/app-server-protocol/src/protocol/v2/mod.rs` - V2 プロトコル
- `codex/codex-rs/app-server/README.md` - アーキテクチャドキュメント

## 主要概念

1. **関心の分離**: クライアントとサーバーは独立
2. **イベント駆動**: イベントで状態変化を通知
3. **スケーラブル**: マルチクライアント接続をサポート
4. **デプロイ可能**: サービスとして実行

## 変更内容

| コンポーネント | s09 | s10 |
|--------------|-----|-----|
| アーキテクチャ | 単一プロセス | クライアント・サーバー |
| 通信 | 関数呼び出し | ネットワークプロトコル |
| デプロイ | 組み込み | 独立サービス |
