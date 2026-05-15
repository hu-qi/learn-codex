"""
Tests for s08_configuration.
"""

import sys
import pytest
from pathlib import Path


def test_s08_file_exists():
    assert Path("agents/s08_configuration.py").exists()


def test_config_structure():
    content = Path("agents/s08_configuration.py").read_text()
    assert "class Config" in content
    assert "class ConfigLoader" in content
    assert "class ConfigLayer" in content
    assert "class ConfigManager" in content
    assert "ModelConfig" in content
    assert "ToolsConfig" in content
    assert "SandboxConfig" in content


def test_default_config():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s08_configuration import Config, ConfigLoader
    
    config = Config.default()
    assert config.model.provider == "openai"
    assert config.model.model_id == "gpt-4-turbo"
    assert config.model.max_tokens == 4096
    assert config.tools.enabled == ["bash", "read", "write", "edit"]
    assert config.sandbox.enabled is True


def test_config_loader():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s08_configuration import ConfigLoader
    
    loader = ConfigLoader(paths=[])
    config = loader.load()
    assert config.model.provider == "openai"


def test_config_manager_get():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s08_configuration import ConfigManager, Config
    
    config = Config.default()
    manager = ConfigManager(config)
    
    assert manager.get("model.model_id") == "gpt-4-turbo"
    assert manager.get("model.provider") == "openai"
    assert manager.get("sandbox.enabled") is True


def test_config_manager_set():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s08_configuration import ConfigManager, Config
    
    config = Config.default()
    manager = ConfigManager(config)
    
    manager.set("model.max_tokens", 8192)
    assert config.model.max_tokens == 8192


def test_config_manager_watch():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s08_configuration import ConfigManager, Config
    
    config = Config.default()
    manager = ConfigManager(config)
    
    changes = []
    manager.watch(lambda c: changes.append(c))
    manager.set("model.max_tokens", 8192)
    assert len(changes) == 1


def test_config_to_dict():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s08_configuration import ConfigManager, Config
    
    config = Config.default()
    manager = ConfigManager(config)
    d = manager.to_dict()
    
    assert "model" in d
    assert "tools" in d
    assert "sandbox" in d


def test_env_layer():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s08_configuration import ConfigLayer
    
    import os
    os.environ["MODEL_ID"] = "test-model"
    layer = ConfigLayer.from_env()
    assert layer.source == "environment"
    del os.environ["MODEL_ID"]


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
