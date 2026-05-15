"""
Tests for s10_app_server.
"""

import sys
import pytest
from pathlib import Path


def test_s10_file_exists():
    assert Path("agents/s10_app_server.py").exists()


def test_server_structure():
    content = Path("agents/s10_app_server.py").read_text()
    assert "class AppServer" in content
    assert "class AppClient" in content
    assert "class ThreadStore" in content
    assert "class ServerMessage" in content
    assert "MessageType" in content


def test_message_type_enum():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s10_app_server import MessageType
    
    assert MessageType.THREAD_CREATED.value == "thread_created"
    assert MessageType.TURN_STARTED.value == "turn_started"
    assert MessageType.TURN_COMPLETED.value == "turn_completed"
    assert MessageType.ERROR.value == "error"


def test_server_message():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s10_app_server import ServerMessage, MessageType
    
    msg = ServerMessage(MessageType.THREAD_CREATED, {"thread_id": "123"})
    assert msg.type == MessageType.THREAD_CREATED
    assert msg.data["thread_id"] == "123"
    
    json_str = msg.to_json()
    assert "thread_created" in json_str
    assert "123" in json_str


def test_thread_store():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s10_app_server import ThreadStore
    
    store = ThreadStore()
    thread_id = store.create_thread()
    assert thread_id is not None
    
    thread = store.get_thread(thread_id)
    assert thread is not None
    assert thread["id"] == thread_id
    assert thread["state"] == "active"
    
    store.add_message(thread_id, "user", "Hello")
    thread = store.get_thread(thread_id)
    assert len(thread["messages"]) == 1
    assert thread["messages"][0]["role"] == "user"


def test_thread_store_delete():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s10_app_server import ThreadStore
    
    store = ThreadStore()
    thread_id = store.create_thread()
    assert store.get_thread(thread_id) is not None
    
    store.delete_thread(thread_id)
    assert store.get_thread(thread_id) is None


def test_app_server_init():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s10_app_server import AppServer
    
    server = AppServer(host="localhost", port=9999)
    assert server.host == "localhost"
    assert server.port == 9999
    assert server._running is False


def test_app_server_register_handler():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s10_app_server import AppServer
    
    server = AppServer()
    
    async def custom_handler(data):
        return {"result": "ok"}
    
    server.register_handler("custom", custom_handler)
    assert "custom" in server._handlers


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
