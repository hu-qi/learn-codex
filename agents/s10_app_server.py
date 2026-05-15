#!/usr/bin/env python3
"""
s10_app_server.py - App Server Architecture

Client-server architecture for scalability:
- Remote access
- Multiple clients
- Service deployment
- Event notifications

Codex Reference: codex/codex-rs/app-server/
- app-server/src/server.rs: Server implementation
- app-server-protocol/src/protocol/v2.rs: Protocol definition
- app-server-client/: Client library
"""

import json
import asyncio
import uuid
from dataclasses import dataclass, field
from typing import Optional, Callable, Any
from enum import Enum
from datetime import datetime


class MessageType(Enum):
    THREAD_CREATED = "thread_created"
    THREAD_DELETED = "thread_deleted"
    TURN_STARTED = "turn_started"
    TURN_COMPLETED = "turn_completed"
    TOOL_CALL_PROGRESS = "tool_call_progress"
    ERROR = "error"


@dataclass
class ServerMessage:
    type: MessageType
    data: dict[str, Any]
    timestamp: str = field(default_factory=lambda: datetime.now().isoformat())
    
    def to_json(self) -> str:
        return json.dumps({
            "type": self.type.value,
            "data": self.data,
            "timestamp": self.timestamp
        })


@dataclass
class ClientHandle:
    id: str
    stream: Any = None
    connected: bool = True


class ThreadStore:
    def __init__(self):
        self.threads: dict[str, dict] = {}
    
    def create_thread(self) -> str:
        thread_id = str(uuid.uuid4())[:8]
        self.threads[thread_id] = {
            "id": thread_id,
            "messages": [],
            "state": "active",
            "created_at": datetime.now().isoformat()
        }
        return thread_id
    
    def get_thread(self, thread_id: str) -> Optional[dict]:
        return self.threads.get(thread_id)
    
    def add_message(self, thread_id: str, role: str, content: str):
        if thread_id in self.threads:
            self.threads[thread_id]["messages"].append({
                "role": role,
                "content": content,
                "timestamp": datetime.now().isoformat()
            })
    
    def delete_thread(self, thread_id: str):
        if thread_id in self.threads:
            del self.threads[thread_id]


class AppServer:
    def __init__(self, host: str = "localhost", port: int = 8080):
        self.host = host
        self.port = port
        self.clients: dict[str, ClientHandle] = {}
        self.thread_store = ThreadStore()
        self._handlers: dict[str, Callable] = {}
        self._running = False
    
    def register_handler(self, endpoint: str, handler: Callable):
        self._handlers[endpoint] = handler
    
    async def handle_client(self, client_id: str, reader: asyncio.StreamReader, writer: asyncio.StreamWriter):
        self.clients[client_id] = ClientHandle(id=client_id, stream=writer)
        print(f"Client connected: {client_id}")
        
        try:
            while self._running:
                data = await reader.readline()
                if not data:
                    break
                
                try:
                    request = json.loads(data.decode().strip())
                    response = await self.route_request(request)
                    writer.write((response + "\n").encode())
                    await writer.drain()
                except json.JSONDecodeError:
                    error = ServerMessage(MessageType.ERROR, {"message": "Invalid JSON"})
                    writer.write((error.to_json() + "\n").encode())
                    await writer.drain()
        except asyncio.CancelledError:
            pass
        finally:
            writer.close()
            await writer.wait_closed()
            if client_id in self.clients:
                del self.clients[client_id]
            print(f"Client disconnected: {client_id}")
    
    async def route_request(self, request: dict) -> str:
        action = request.get("action")
        
        if action == "thread/new":
            thread_id = self.thread_store.create_thread()
            msg = ServerMessage(MessageType.THREAD_CREATED, {"thread_id": thread_id})
            await self.broadcast(msg)
            return msg.to_json()
        
        elif action == "thread/get":
            thread_id = request.get("thread_id")
            thread = self.thread_store.get_thread(thread_id)
            if thread:
                return json.dumps(thread)
            return ServerMessage(MessageType.ERROR, {"message": "Thread not found"}).to_json()
        
        elif action == "thread/turn":
            thread_id = request.get("thread_id")
            content = request.get("content")
            
            msg = ServerMessage(MessageType.TURN_STARTED, {"thread_id": thread_id})
            await self.broadcast(msg)
            
            self.thread_store.add_message(thread_id, "user", content)
            
            if "turn" in self._handlers:
                result = await self._handlers["turn"](content)
                self.thread_store.add_message(thread_id, "assistant", result)
            else:
                result = f"Echo: {content}"
                self.thread_store.add_message(thread_id, "assistant", result)
            
            msg = ServerMessage(MessageType.TURN_COMPLETED, {"thread_id": thread_id, "result": result})
            await self.broadcast(msg)
            return msg.to_json()
        
        elif action == "thread/delete":
            thread_id = request.get("thread_id")
            self.thread_store.delete_thread(thread_id)
            msg = ServerMessage(MessageType.THREAD_DELETED, {"thread_id": thread_id})
            await self.broadcast(msg)
            return msg.to_json()
        
        elif action == "config/get":
            return json.dumps({"model": "gpt-4", "timeout": 120})
        
        elif action in self._handlers:
            result = await self._handlers[action](request)
            return json.dumps(result)
        
        return ServerMessage(MessageType.ERROR, {"message": f"Unknown action: {action}"}).to_json()
    
    async def broadcast(self, message: ServerMessage):
        msg_str = message.to_json() + "\n"
        for client in self.clients.values():
            if client.connected and client.stream:
                try:
                    client.stream.write(msg_str.encode())
                    await client.stream.drain()
                except:
                    client.connected = False
    
    async def run(self):
        self._running = True
        server = await asyncio.start_server(
            lambda r, w: self.handle_client(str(uuid.uuid4())[:8], r, w),
            self.host, self.port
        )
        
        print(f"App Server running on {self.host}:{self.port}")
        
        async with server:
            await server.serve_forever()
    
    def stop(self):
        self._running = False


class AppClient:
    def __init__(self, host: str = "localhost", port: int = 8080):
        self.host = host
        self.port = port
        self.reader: Optional[asyncio.StreamReader] = None
        self.writer: Optional[asyncio.StreamWriter] = None
    
    async def connect(self):
        self.reader, self.writer = await asyncio.open_connection(self.host, self.port)
        print(f"Connected to server at {self.host}:{self.port}")
    
    async def disconnect(self):
        if self.writer:
            self.writer.close()
            await self.writer.wait_closed()
    
    async def send(self, action: str, **kwargs) -> dict:
        if not self.writer:
            raise RuntimeError("Not connected")
        
        request = {"action": action, **kwargs}
        self.writer.write((json.dumps(request) + "\n").encode())
        await self.writer.drain()
        
        response = await self.reader.readline()
        return json.loads(response.decode().strip())
    
    async def create_thread(self) -> str:
        response = await self.send("thread/new")
        return response.get("data", {}).get("thread_id", "")
    
    async def send_turn(self, thread_id: str, content: str) -> str:
        response = await self.send("thread/turn", thread_id=thread_id, content=content)
        return response.get("data", {}).get("result", "")


async def demo_server():
    server = AppServer()
    
    async def handle_turn(content: str) -> str:
        return f"Processed: {content}"
    
    server.register_handler("turn", handle_turn)
    
    await server.run()


async def demo_client():
    await asyncio.sleep(1)
    
    client = AppClient()
    await client.connect()
    
    thread_id = await client.create_thread()
    print(f"Created thread: {thread_id}")
    
    result = await client.send_turn(thread_id, "Hello, server!")
    print(f"Result: {result}")
    
    await client.disconnect()


if __name__ == "__main__":
    import sys
    
    if len(sys.argv) > 1 and sys.argv[1] == "client":
        asyncio.run(demo_client())
    else:
        print("s10 App Server Architecture")
        print("-" * 40)
        print("Usage:")
        print("  python s10_app_server.py        # Start server")
        print("  python s10_app_server.py client # Run client")
        print()
        print("API Endpoints:")
        print("  thread/new     - Create new thread")
        print("  thread/get     - Get thread by ID")
        print("  thread/turn    - Execute turn")
        print("  thread/delete  - Delete thread")
        print("  config/get     - Get configuration")
