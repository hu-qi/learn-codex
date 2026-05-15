#!/usr/bin/env python3
"""
s12_advanced_features.py - Advanced Features

Thread storage, memories, and advanced capabilities:
- Thread persistence
- Memory management
- Cross-session state
- Usage analytics

Codex Reference: codex/codex-rs/thread-store/
- thread-store/src/lib.rs: Thread storage
- memories/src/: Memory system
- state/src/: State management
"""

import json
import sqlite3
import hashlib
from pathlib import Path
from dataclasses import dataclass, field, asdict
from typing import Optional, Any
from datetime import datetime
from contextlib import contextmanager


@dataclass
class Message:
    role: str
    content: str
    timestamp: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class Thread:
    id: str
    messages: list[Message] = field(default_factory=list)
    state: str = "active"
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    updated_at: str = field(default_factory=lambda: datetime.now().isoformat())
    metadata: dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "messages": [m.to_dict() for m in self.messages],
            "state": self.state,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "metadata": self.metadata,
        }
    
    @classmethod
    def from_dict(cls, data: dict) -> "Thread":
        messages = [Message(**m) for m in data.get("messages", [])]
        return cls(
            id=data["id"],
            messages=messages,
            state=data.get("state", "active"),
            created_at=data.get("created_at", ""),
            updated_at=data.get("updated_at", ""),
            metadata=data.get("metadata", {}),
        )


class ThreadStore:
    def __init__(self, db_path: Optional[Path] = None):
        self.db_path = db_path or Path.home() / ".codex" / "threads.db"
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._init_db()
    
    @contextmanager
    def _get_conn(self):
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        try:
            yield conn
        finally:
            conn.close()
    
    def _init_db(self):
        with self._get_conn() as conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS threads (
                    id TEXT PRIMARY KEY,
                    messages TEXT NOT NULL,
                    state TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL,
                    metadata TEXT
                )
            """)
            conn.execute("""
                CREATE TABLE IF NOT EXISTS memories (
                    id TEXT PRIMARY KEY,
                    content TEXT NOT NULL,
                    embedding_hash TEXT,
                    created_at TEXT NOT NULL,
                    metadata TEXT
                )
            """)
            conn.execute("""
                CREATE TABLE IF NOT EXISTS analytics (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    event_type TEXT NOT NULL,
                    event_data TEXT,
                    timestamp TEXT NOT NULL
                )
            """)
            conn.commit()
    
    def save_thread(self, thread: Thread) -> None:
        with self._get_conn() as conn:
            conn.execute("""
                INSERT OR REPLACE INTO threads (id, messages, state, created_at, updated_at, metadata)
                VALUES (?, ?, ?, ?, ?, ?)
            """, (
                thread.id,
                json.dumps([m.to_dict() for m in thread.messages]),
                thread.state,
                thread.created_at,
                datetime.now().isoformat(),
                json.dumps(thread.metadata),
            ))
            conn.commit()
    
    def load_thread(self, thread_id: str) -> Optional[Thread]:
        with self._get_conn() as conn:
            row = conn.execute(
                "SELECT * FROM threads WHERE id = ?",
                (thread_id,)
            ).fetchone()
            
            if not row:
                return None
            
            return Thread.from_dict({
                "id": row["id"],
                "messages": json.loads(row["messages"]),
                "state": row["state"],
                "created_at": row["created_at"],
                "updated_at": row["updated_at"],
                "metadata": json.loads(row["metadata"] or "{}"),
            })
    
    def list_threads(self, limit: int = 100) -> list[dict]:
        with self._get_conn() as conn:
            rows = conn.execute("""
                SELECT id, state, created_at, updated_at,
                       json_array_length(messages) as message_count
                FROM threads
                ORDER BY updated_at DESC
                LIMIT ?
            """, (limit,)).fetchall()
            
            return [dict(row) for row in rows]
    
    def delete_thread(self, thread_id: str) -> bool:
        with self._get_conn() as conn:
            cursor = conn.execute("DELETE FROM threads WHERE id = ?", (thread_id,))
            conn.commit()
            return cursor.rowcount > 0


@dataclass
class Memory:
    id: str
    content: str
    embedding_hash: Optional[str] = None
    created_at: str = field(default_factory=lambda: datetime.now().isoformat())
    metadata: dict[str, Any] = field(default_factory=dict)


class MemoryStore:
    def __init__(self, thread_store: ThreadStore):
        self.thread_store = thread_store
    
    def add_memory(self, content: str, metadata: Optional[dict] = None) -> str:
        memory_id = hashlib.md5(content.encode()).hexdigest()[:12]
        embedding_hash = hashlib.sha256(content.encode()).hexdigest()
        
        with self.thread_store._get_conn() as conn:
            conn.execute("""
                INSERT OR REPLACE INTO memories (id, content, embedding_hash, created_at, metadata)
                VALUES (?, ?, ?, ?, ?)
            """, (
                memory_id,
                content,
                embedding_hash,
                datetime.now().isoformat(),
                json.dumps(metadata or {}),
            ))
            conn.commit()
        
        return memory_id
    
    def search_memories(self, query: str, limit: int = 5) -> list[Memory]:
        with self.thread_store._get_conn() as conn:
            rows = conn.execute("""
                SELECT * FROM memories
                WHERE content LIKE ?
                ORDER BY created_at DESC
                LIMIT ?
            """, (f"%{query}%", limit)).fetchall()
            
            return [
                Memory(
                    id=row["id"],
                    content=row["content"],
                    embedding_hash=row["embedding_hash"],
                    created_at=row["created_at"],
                    metadata=json.loads(row["metadata"] or "{}"),
                )
                for row in rows
            ]
    
    def get_all_memories(self) -> list[Memory]:
        with self.thread_store._get_conn() as conn:
            rows = conn.execute("SELECT * FROM memories ORDER BY created_at DESC").fetchall()
            
            return [
                Memory(
                    id=row["id"],
                    content=row["content"],
                    embedding_hash=row["embedding_hash"],
                    created_at=row["created_at"],
                    metadata=json.loads(row["metadata"] or "{}"),
                )
                for row in rows
            ]


class Analytics:
    def __init__(self, thread_store: ThreadStore):
        self.thread_store = thread_store
    
    def track_event(self, event_type: str, event_data: Optional[dict] = None) -> None:
        with self.thread_store._get_conn() as conn:
            conn.execute("""
                INSERT INTO analytics (event_type, event_data, timestamp)
                VALUES (?, ?, ?)
            """, (
                event_type,
                json.dumps(event_data or {}),
                datetime.now().isoformat(),
            ))
            conn.commit()
    
    def get_stats(self, days: int = 7) -> dict:
        with self.thread_store._get_conn() as conn:
            total_threads = conn.execute("SELECT COUNT(*) as count FROM threads").fetchone()["count"]
            total_messages = conn.execute("""
                SELECT SUM(json_array_length(messages)) as count FROM threads
            """).fetchone()["count"] or 0
            total_memories = conn.execute("SELECT COUNT(*) as count FROM memories").fetchone()["count"]
            
            return {
                "total_threads": total_threads,
                "total_messages": total_messages,
                "total_memories": total_memories,
            }


class StateManager:
    def __init__(self, thread_store: ThreadStore):
        self.thread_store = thread_store
        self._cache: dict[str, Thread] = {}
    
    def get_or_create_thread(self, thread_id: str) -> Thread:
        if thread_id in self._cache:
            return self._cache[thread_id]
        
        thread = self.thread_store.load_thread(thread_id)
        if not thread:
            thread = Thread(id=thread_id)
        
        self._cache[thread_id] = thread
        return thread
    
    def add_message(self, thread_id: str, role: str, content: str) -> None:
        thread = self.get_or_create_thread(thread_id)
        thread.messages.append(Message(role=role, content=content))
        thread.updated_at = datetime.now().isoformat()
        self.thread_store.save_thread(thread)
    
    def save_all(self) -> None:
        for thread in self._cache.values():
            self.thread_store.save_thread(thread)
    
    def export_thread(self, thread_id: str, format: str = "json") -> str:
        thread = self.thread_store.load_thread(thread_id)
        if not thread:
            return ""
        
        if format == "json":
            return json.dumps(thread.to_dict(), indent=2)
        elif format == "markdown":
            lines = [f"# Thread: {thread.id}", ""]
            for msg in thread.messages:
                lines.append(f"**{msg.role}**: {msg.content}")
                lines.append("")
            return "\n".join(lines)
        
        return ""


if __name__ == "__main__":
    print("s12 Advanced Features")
    print("-" * 40)
    
    thread_store = ThreadStore()
    memory_store = MemoryStore(thread_store)
    analytics = Analytics(thread_store)
    state_manager = StateManager(thread_store)
    
    thread_id = "demo_001"
    state_manager.add_message(thread_id, "user", "Hello!")
    state_manager.add_message(thread_id, "assistant", "Hi! How can I help?")
    
    thread = thread_store.load_thread(thread_id)
    print(f"Thread: {thread.id}")
    print(f"Messages: {len(thread.messages)}")
    for msg in thread.messages:
        print(f"  [{msg.role}] {msg.content}")
    
    memory_id = memory_store.add_memory("User prefers Python for coding")
    print(f"\nMemory added: {memory_id}")
    
    memories = memory_store.get_all_memories()
    print(f"Total memories: {len(memories)}")
    
    stats = analytics.get_stats()
    print(f"\nAnalytics:")
    print(f"  Threads: {stats['total_threads']}")
    print(f"  Messages: {stats['total_messages']}")
    print(f"  Memories: {stats['total_memories']}")
    
    exported = state_manager.export_thread(thread_id, "markdown")
    print(f"\nExported thread:\n{exported[:200]}...")
