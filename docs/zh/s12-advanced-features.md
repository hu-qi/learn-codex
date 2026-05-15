# s12 - Advanced Features

> Thread storage, memories, and advanced capabilities.

## 问题

生产环境需要持久化存储、记忆管理、跨会话状态保持等高级特性。

## 解决方案

完整的线程存储和记忆系统：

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

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/thread-store/`

### Codex 实际实现

```rust
// codex-rs/thread-store/src/lib.rs (简化)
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

### 关键模块 (Codex)

| 模块 | 文件 | 说明 |
|------|------|------|
| ThreadStore | `thread-store/src/lib.rs` | 线程存储 |
| Memories | `memories/src/` | 记忆系统 |
| State | `state/src/` | 状态管理 |
| Analytics | `analytics/src/` | 使用分析 |

### 记忆系统 (Codex)

```rust
// codex-rs/memories/read/src/lib.rs (简化)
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

### 数据库 Schema (Codex)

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

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 存储 | 文件 | SQLite |
| 记忆 | 无 | 向量搜索 |
| 分析 | 无 | 使用分析 |
| 备份 | 无 | 自动备份 |

### 深入阅读

- `codex/codex-rs/thread-store/src/lib.rs` - 线程存储
- `codex/codex-rs/memories/src/` - 记忆系统
- `codex/codex-rs/state/src/` - 状态管理

## 核心概念

1. **持久化**: 线程状态保存到数据库
2. **记忆管理**: 语义搜索历史记忆
3. **跨会话**: 恢复之前的会话状态
4. **分析**: 追踪使用情况和性能

## 变更内容

| 组件 | s11 | s12 |
|------|-----|-----|
| 存储 | 内存 | 数据库 |
| 记忆 | 无 | 向量搜索 |
| 持久化 | 无 | SQLite |
| 分析 | 无 | 使用统计 |
