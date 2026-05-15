"""
Tests for s04_subagent.
"""

import pytest
from pathlib import Path


def test_s04_file_exists():
    """Test that s04_subagent.py exists."""
    assert Path("agents/s04_subagent.py").exists()


def test_subagent_function_exists():
    """Test that run_subagent function exists."""
    content = Path("agents/s04_subagent.py").read_text()
    assert "def run_subagent" in content


def test_task_tool_defined():
    """Test that task tool is defined."""
    content = Path("agents/s04_subagent.py").read_text()
    assert '"task"' in content or "'task'" in content


def test_parent_tools_separate():
    """Test that parent and child tools are separate."""
    content = Path("agents/s04_subagent.py").read_text()
    assert "PARENT_TOOLS" in content
    assert "CHILD_TOOLS" in content


def test_fresh_context():
    """Test that subagent starts with fresh context."""
    content = Path("agents/s04_subagent.py").read_text()
    assert 'messages=[]' in content or 'messages = []' in content


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
