"""
Tests for s12_advanced_features.
"""

import sys
import pytest
from pathlib import Path


def test_s12_file_exists():
    assert Path("agents/s12_advanced_features.py").exists()


def test_advanced_structure():
    content = Path("agents/s12_advanced_features.py").read_text()
    assert "class ThreadStore" in content
    assert "class MemoryStore" in content
    assert "class StateManager" in content
    assert "class Analytics" in content
    assert "class Thread" in content
    assert "class Message" in content


def test_thread_model():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import Thread, Message
    
    thread = Thread(id="test_001")
    assert thread.id == "test_001"
    assert thread.messages == []
    assert thread.state == "active"
    
    thread.messages.append(Message(role="user", content="Hello"))
    assert len(thread.messages) == 1
    
    d = thread.to_dict()
    assert d["id"] == "test_001"
    assert len(d["messages"]) == 1


def test_thread_from_dict():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import Thread
    
    data = {
        "id": "test_002",
        "messages": [{"role": "user", "content": "Hi", "timestamp": "2024-01-01T00:00:00"}],
        "state": "active",
        "created_at": "2024-01-01T00:00:00",
        "updated_at": "2024-01-01T00:00:00",
        "metadata": {},
    }
    
    thread = Thread.from_dict(data)
    assert thread.id == "test_002"
    assert len(thread.messages) == 1
    assert thread.messages[0].content == "Hi"


def test_thread_store(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, Thread, Message
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    
    thread = Thread(id="test_001")
    thread.messages.append(Message(role="user", content="Hello"))
    store.save_thread(thread)
    
    loaded = store.load_thread("test_001")
    assert loaded is not None
    assert loaded.id == "test_001"
    assert len(loaded.messages) == 1


def test_thread_store_list(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, Thread
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    
    for i in range(3):
        thread = Thread(id=f"test_{i:03d}")
        store.save_thread(thread)
    
    threads = store.list_threads()
    assert len(threads) == 3


def test_thread_store_delete(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, Thread
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    
    thread = Thread(id="del_001")
    store.save_thread(thread)
    assert store.load_thread("del_001") is not None
    
    result = store.delete_thread("del_001")
    assert result is True
    assert store.load_thread("del_001") is None


def test_memory_store(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, MemoryStore
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    memory_store = MemoryStore(store)
    
    memory_id = memory_store.add_memory("User prefers Python")
    assert memory_id is not None
    
    memories = memory_store.get_all_memories()
    assert len(memories) == 1
    assert memories[0].content == "User prefers Python"


def test_memory_search(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, MemoryStore
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    memory_store = MemoryStore(store)
    
    memory_store.add_memory("User prefers Python for coding")
    memory_store.add_memory("Project uses React for frontend")
    
    results = memory_store.search_memories("Python")
    assert len(results) == 1
    assert "Python" in results[0].content


def test_analytics(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, Analytics, Thread, Message
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    analytics = Analytics(store)
    
    thread = Thread(id="analytics_001")
    thread.messages.append(Message(role="user", content="Hello"))
    store.save_thread(thread)
    
    stats = analytics.get_stats()
    assert stats["total_threads"] == 1
    assert stats["total_messages"] == 1


def test_state_manager(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, StateManager
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    state = StateManager(store)
    
    thread = state.get_or_create_thread("state_001")
    assert thread.id == "state_001"
    
    state.add_message("state_001", "user", "Hello")
    state.add_message("state_001", "assistant", "Hi!")
    
    loaded = store.load_thread("state_001")
    assert loaded is not None
    assert len(loaded.messages) == 2


def test_export_thread(tmp_path):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s12_advanced_features import ThreadStore, StateManager
    
    store = ThreadStore(db_path=tmp_path / "test.db")
    state = StateManager(store)
    
    state.add_message("export_001", "user", "Hello")
    
    json_export = state.export_thread("export_001", "json")
    assert "export_001" in json_export
    
    md_export = state.export_thread("export_001", "markdown")
    assert "export_001" in md_export
    assert "Hello" in md_export


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
