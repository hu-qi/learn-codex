"""
Tests for s02_tool_use.
"""

import pytest
from pathlib import Path


def test_s02_file_exists():
    """Test that s02_tool_use.py exists."""
    assert Path("agents/s02_tool_use.py").exists()


def test_tool_handlers_defined():
    """Test that all tool handlers are defined."""
    content = Path("agents/s02_tool_use.py").read_text()
    
    required_handlers = ["bash", "read_file", "write_file", "edit_file"]
    for handler in required_handlers:
        assert f'"{handler}"' in content or f"'{handler}'" in content


def test_safe_path_check():
    """Test that safe_path function exists."""
    content = Path("agents/s02_tool_use.py").read_text()
    assert "def safe_path" in content


def test_tools_list():
    """Test that TOOLS list is defined."""
    content = Path("agents/s02_tool_use.py").read_text()
    assert "TOOLS = [" in content


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
