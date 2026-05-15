"""
Tests for s09_cli_commands.
"""

import sys
import pytest
from pathlib import Path


def test_s09_file_exists():
    assert Path("agents/s09_cli_commands.py").exists()


def test_cli_structure():
    content = Path("agents/s09_cli_commands.py").read_text()
    assert "class CLI" in content
    assert "class ThreadCommands" in content
    assert "class ConfigCommands" in content
    assert "class SkillCommands" in content
    assert "class ExecCommands" in content
    assert "class McpCommands" in content


def test_command_type_enum():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s09_cli_commands import CommandType
    
    assert CommandType.THREAD.value == "thread"
    assert CommandType.CONFIG.value == "config"
    assert CommandType.SKILL.value == "skill"
    assert CommandType.EXEC.value == "exec"
    assert CommandType.MCP.value == "mcp"


def test_thread_commands(capsys):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s09_cli_commands import ThreadCommands
    
    cmds = ThreadCommands()
    result = cmds.new(None)
    assert result == "thread_001"
    
    cmds.list(None)
    captured = capsys.readouterr()
    assert "thread_001" in captured.out


def test_config_commands(capsys):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s09_cli_commands import ConfigCommands
    
    cmds = ConfigCommands()
    cmds.list(None)
    captured = capsys.readouterr()
    assert "model.provider" in captured.out


def test_skill_commands(capsys):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s09_cli_commands import SkillCommands
    
    cmds = SkillCommands()
    cmds.scan(None)
    captured = capsys.readouterr()
    assert "code-review" in captured.out


def test_mcp_commands(capsys):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s09_cli_commands import McpCommands
    
    cmds = McpCommands()
    cmds.list(None)
    captured = capsys.readouterr()
    assert "memory" in captured.out


def test_cli_run_no_args(capsys):
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s09_cli_commands import CLI
    
    cli = CLI()
    cli.run([])
    captured = capsys.readouterr()
    assert "codex" in captured.out.lower() or "usage" in captured.out.lower() or captured.out


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
