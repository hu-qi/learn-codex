# s12 - 高度な機能

> スレッドストレージ、メモリ、および高度な機能。

## 問題

本番環境では、永続ストレージ、メモリ管理、クロスセッション状態保持などの高度な機能が必要です。

## 解決策

完全なスレッドストレージとメモリシステム：

```text
+------------------+
|   Thread Store   |
+------------------+
| - SQLite DB      |
| - Message History|
| - Thread State   |
| - Memories       |
+------------------+
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/thread-store/`

### Codex の実際の実装

```rust
// codex-rs/thread-store/src/lib.rs (簡略化)
pub struct ThreadStore {
    db: SqliteConnection,
}

impl ThreadStore {
    pub async fn save_thread(&self, thread: &Thread) -> Result<()> {
        sqlx::query!(
            "INSERT INTO threads (id, messages, state) VALUES (?, ?, ?)",
            thread.id, thread.messages, thread.state
        )
        .execute(&self.db)
        .await?;
        Ok(())
    }
    
    pub async fn load_thread(&self, id: &str) -> Result<Thread> {
        let row = sqlx::query!(
            "SELECT * FROM threads WHERE id = ?",
            id
        )
        .fetch_one(&self.db)
        .await?;
        
        Ok(Thread::from_row(row))
    }
}
```

### 主要モジュール (Codex)

| モジュール | ファイル | 説明 |
|-----------|---------|------|
| ThreadStore | `thread-store/src/lib.rs` | スレッドストレージ |
| Memories | `memories/src/` | メモリシステム |
| State | `state/src/` | 状態管理 |
| Analytics | `analytics/src/` | 使用分析 |

### メモリシステム (Codex)

```rust
// codex-rs/memories/read/src/lib.rs (簡略化)
pub struct MemoryStore {
    embeddings: EmbeddingClient,
    store: VectorStore,
}

impl MemoryStore {
    pub async fn add_memory(&self, content: &str) -> Result<()> {
        let embedding = self.embeddings.embed(content).await?;
        self.store.insert(embedding, content).await?;
        Ok(())
    }
    
    pub async fn search_memories(&self, query: &str) -> Result<Vec<Memory>> {
        let embedding = self.embeddings.embed(query).await?;
        self.store.search(embedding, top_k=5).await
    }
}
```

### データベース Schema (Codex)

```sql
CREATE TABLE threads (
    id TEXT PRIMARY KEY,
    messages TEXT NOT NULL,
    state TEXT NOT NULL,
    created_at INTEGER,
    updated_at INTEGER
);

CREATE TABLE memories (
    id TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    embedding BLOB NOT NULL,
    created_at INTEGER
);
```

### 実装の違い

| 側面 | 教学例 | Codex 実際 |
|------|--------|-----------|
| ストレージ | ファイル | SQLite |
| メモリ | なし | ベクトル検索 |
| 分析 | なし | 使用分析 |
| バックアップ | なし | 自動バックアップ |

### 参考資料

- `codex/codex-rs/thread-store/src/lib.rs` - スレッドストレージ
- `codex/codex-rs/memories/src/` - メモリシステム
- `codex/codex-rs/state/src/` - 状態管理

## 主要概念

1. **永続化**: スレッド状態をデータベースに保存
2. **メモリ管理**: 履歴メモリのセマンティック検索
3. **クロスセッション**: 以前のセッション状態を復元
4. **分析**: 使用状況とパフォーマンスを追跡

## 変更内容

| コンポーネント | s11 | s12 |
|--------------|-----|-----|
| ストレージ | メモリ | データベース |
| メモリ | なし | ベクトル検索 |
| 永続化 | なし | SQLite |
| 分析 | なし | 使用統計 |
