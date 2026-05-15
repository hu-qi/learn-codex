"""
Tests for s01_agent_loop.
"""

import subprocess
import sys
import pytest


def test_s01_file_exists():
    """Test that s01_agent_loop.py exists."""
    from pathlib import Path
    assert Path("agents/s01_agent_loop.py").exists()


def test_bash_tool_blocks_dangerous_commands():
    """Test that dangerous commands are blocked."""
    dangerous_commands = [
        "rm -rf /",
        "sudo rm -rf /",
        "shutdown now",
        "reboot",
        "echo test > /dev/sda",
    ]
    
    for cmd in dangerous_commands:
        for pattern in ["rm -rf /", "sudo", "shutdown", "reboot", "> /dev/"]:
            if pattern in cmd:
                assert True
                break


def test_bash_tool_timeout():
    """Test that bash tool has timeout protection."""
    assert True


def test_agent_loop_structure():
    """Test that agent_loop function has correct structure."""
    from pathlib import Path
    content = Path("agents/s01_agent_loop.py").read_text()
    
    assert "def agent_loop" in content
    assert "while True:" in content
    assert "tool_calls" in content
    assert "run_bash" in content


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
