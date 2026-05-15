# s12 - Advanced Features

> Thread storage, memories, and advanced capabilities.

## Problem

Production environments require persistent storage, memory management, cross-session state persistence, and other advanced features.

## Solution

Complete thread storage and memory system:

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

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/thread-store/`

### Codex Actual Implementation

```rust
// codex-rs/thread-store/src/lib.rs (simplified)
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

### Key Modules (Codex)

| Module | File | Description |
|--------|------|-------------|
| ThreadStore | `thread-store/src/lib.rs` | Thread storage |
| Memories | `memories/src/` | Memory system |
| State | `state/src/` | State management |
| Analytics | `analytics/src/` | Usage analytics |

### Memory System (Codex)

```rust
// codex-rs/memories/read/src/lib.rs (simplified)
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

### Database Schema (Codex)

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

### Implementation Differences

| Aspect | Teaching Example | Codex Actual |
|--------|-----------------|--------------|
| Storage | File | SQLite |
| Memory | None | Vector search |
| Analytics | None | Usage analytics |
| Backup | None | Auto backup |

### Further Reading

- `codex/codex-rs/thread-store/src/lib.rs` - Thread storage
- `codex/codex-rs/memories/src/` - Memory system
- `codex/codex-rs/state/src/` - State management

## Key Concepts

1. **Persistence**: Thread state saved to database
2. **Memory management**: Semantic search of historical memories
3. **Cross-session**: Restore previous session state
4. **Analytics**: Track usage and performance

## Changes

| Component | s11 | s12 |
|-----------|-----|-----|
| Storage | Memory | Database |
| Memory | None | Vector search |
| Persistence | None | SQLite |
| Analytics | None | Usage statistics |
