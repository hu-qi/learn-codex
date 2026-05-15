"""
Tests for s03_todo_write.
"""

import pytest
from pathlib import Path


def test_s03_file_exists():
    """Test that s03_todo_write.py exists."""
    assert Path("agents/s03_todo_write.py").exists()


def test_todo_write_handler():
    """Test that todo_write handler is defined."""
    content = Path("agents/s03_todo_write.py").read_text()
    assert "def run_todo_write" in content
    assert '"todo_write"' in content or "'todo_write'" in content


def test_todo_list_variable():
    """Test that TODO_LIST variable exists."""
    content = Path("agents/s03_todo_write.py").read_text()
    assert "TODO_LIST" in content


def test_task_format():
    """Test that task format is correct."""
    content = Path("agents/s03_todo_write.py").read_text()
    assert '"content"' in content or "'content'" in content
    assert '"completed"' in content or "'completed'" in content


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
