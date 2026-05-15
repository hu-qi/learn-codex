#!/usr/bin/env python3
"""
s08_configuration.py - Configuration System

Multi-layer configuration with priority:
1. Command-line args (highest)
2. Environment variables
3. User config (~/.codex/config.toml)
4. Project config (.codex/config.toml)
5. Default values (lowest)

Codex Reference: codex/codex-rs/config/
- config/src/lib.rs: Config loader
- core/src/config/config.rs: Config types
- core/config.schema.json: JSON Schema
"""

import os
import json
from pathlib import Path
from dataclasses import dataclass, field
from typing import Optional, Any
try:
    import tomllib
except ImportError:
    import tomli as tomllib


@dataclass
class ModelConfig:
    provider: str = "openai"
    model_id: str = "gpt-4-turbo"
    max_tokens: int = 4096
    temperature: float = 0.7
    base_url: Optional[str] = None


@dataclass
class ToolsConfig:
    enabled: list[str] = field(default_factory=lambda: ["bash", "read", "write", "edit"])
    timeout: int = 120


@dataclass
class SandboxConfig:
    enabled: bool = True
    timeout: int = 120
    max_memory: int = 512


@dataclass
class McpServerConfig:
    command: str
    args: list[str] = field(default_factory=list)
    env: dict[str, str] = field(default_factory=dict)


@dataclass
class Config:
    model: ModelConfig = field(default_factory=ModelConfig)
    tools: ToolsConfig = field(default_factory=ToolsConfig)
    sandbox: SandboxConfig = field(default_factory=SandboxConfig)
    mcp_servers: dict[str, McpServerConfig] = field(default_factory=dict)
    
    @classmethod
    def default(cls) -> "Config":
        return cls()


class ConfigLayer:
    def __init__(self, source: str, data: dict[str, Any]):
        self.source = source
        self.data = data
    
    @classmethod
    def from_file(cls, path: Path) -> "ConfigLayer":
        if not path.exists():
            return cls(str(path), {})
        
        content = path.read_text()
        if path.suffix == ".toml":
            data = tomllib.loads(content)
        elif path.suffix == ".json":
            data = json.loads(content)
        else:
            data = {}
        
        return cls(str(path), data)
    
    @classmethod
    def from_env(cls) -> "ConfigLayer":
        env_mapping = {
            "OPENAI_API_KEY": ("model", "api_key"),
            "OPENAI_BASE_URL": ("model", "base_url"),
            "MODEL_ID": ("model", "model_id"),
            "MAX_TOKENS": ("model", "max_tokens"),
            "SANDBOX_TIMEOUT": ("sandbox", "timeout"),
            "SANDBOX_MEMORY": ("sandbox", "max_memory"),
        }
        
        data: dict[str, Any] = {}
        for env_key, (section, field_name) in env_mapping.items():
            value = os.getenv(env_key)
            if value:
                if section not in data:
                    data[section] = {}
                data[section][field_name] = value
        
        return cls("environment", data)


class ConfigLoader:
    DEFAULT_PATHS = [
        Path.home() / ".codex" / "config.toml",
        Path.cwd() / ".codex" / "config.toml",
    ]
    
    def __init__(self, paths: Optional[list[Path]] = None):
        self.paths = paths or self.DEFAULT_PATHS
    
    def load(self) -> Config:
        config = Config.default()
        
        for path in reversed(self.paths):
            layer = ConfigLayer.from_file(path)
            config = self._merge(config, layer)
        
        env_layer = ConfigLayer.from_env()
        config = self._merge(config, env_layer)
        
        return config
    
    def _merge(self, config: Config, layer: ConfigLayer) -> Config:
        if "model" in layer.data:
            model_data = layer.data["model"]
            if "provider" in model_data:
                config.model.provider = model_data["provider"]
            if "model_id" in model_data:
                config.model.model_id = model_data["model_id"]
            if "max_tokens" in model_data:
                config.model.max_tokens = int(model_data["max_tokens"])
            if "temperature" in model_data:
                config.model.temperature = float(model_data["temperature"])
            if "base_url" in model_data:
                config.model.base_url = model_data["base_url"]
        
        if "tools" in layer.data:
            tools_data = layer.data["tools"]
            if "enabled" in tools_data:
                config.tools.enabled = tools_data["enabled"]
            if "timeout" in tools_data:
                config.tools.timeout = int(tools_data["timeout"])
        
        if "sandbox" in layer.data:
            sandbox_data = layer.data["sandbox"]
            if "enabled" in sandbox_data:
                config.sandbox.enabled = bool(sandbox_data["enabled"])
            if "timeout" in sandbox_data:
                config.sandbox.timeout = int(sandbox_data["timeout"])
            if "max_memory" in sandbox_data:
                config.sandbox.max_memory = int(sandbox_data["max_memory"])
        
        if "mcp" in layer.data and "servers" in layer.data["mcp"]:
            for name, server_data in layer.data["mcp"]["servers"].items():
                config.mcp_servers[name] = McpServerConfig(
                    command=server_data.get("command", ""),
                    args=server_data.get("args", []),
                    env=server_data.get("env", {})
                )
        
        return config


class ConfigManager:
    def __init__(self, config: Optional[Config] = None):
        self.config = config or ConfigLoader().load()
        self._watchers: list[callable] = []
    
    def get(self, path: str, default: Any = None) -> Any:
        parts = path.split(".")
        obj: Any = self.config
        
        for part in parts:
            if hasattr(obj, part):
                obj = getattr(obj, part)
            elif isinstance(obj, dict) and part in obj:
                obj = obj[part]
            else:
                return default
        
        return obj
    
    def set(self, path: str, value: Any):
        parts = path.split(".")
        obj: Any = self.config
        
        for part in parts[:-1]:
            obj = getattr(obj, part)
        
        setattr(obj, parts[-1], value)
        self._notify_watchers()
    
    def watch(self, callback: callable):
        self._watchers.append(callback)
    
    def _notify_watchers(self):
        for callback in self._watchers:
            callback(self.config)
    
    def to_dict(self) -> dict:
        return {
            "model": {
                "provider": self.config.model.provider,
                "model_id": self.config.model.model_id,
                "max_tokens": self.config.model.max_tokens,
                "temperature": self.config.model.temperature,
                "base_url": self.config.model.base_url,
            },
            "tools": {
                "enabled": self.config.tools.enabled,
                "timeout": self.config.tools.timeout,
            },
            "sandbox": {
                "enabled": self.config.sandbox.enabled,
                "timeout": self.config.sandbox.timeout,
                "max_memory": self.config.sandbox.max_memory,
            },
            "mcp_servers": {
                name: {"command": s.command, "args": s.args, "env": s.env}
                for name, s in self.config.mcp_servers.items()
            }
        }


if __name__ == "__main__":
    loader = ConfigLoader()
    config = loader.load()
    
    print("s08 Configuration System")
    print("-" * 40)
    print(f"Model: {config.model.model_id}")
    print(f"Provider: {config.model.provider}")
    print(f"Max tokens: {config.model.max_tokens}")
    print(f"Tools: {config.tools.enabled}")
    print(f"Sandbox: {config.sandbox.enabled}")
    print(f"Timeout: {config.sandbox.timeout}s")
    
    manager = ConfigManager(config)
    print(f"\nmodel.model_id: {manager.get('model.model_id')}")
    
    manager.set("model.max_tokens", 8192)
    print(f"Updated max_tokens: {config.model.max_tokens}")
