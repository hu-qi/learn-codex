"""
Tests for s11_exec_policy.
"""

import sys
import pytest
from pathlib import Path


def test_s11_file_exists():
    assert Path("agents/s11_exec_policy.py").exists()


def test_policy_structure():
    content = Path("agents/s11_exec_policy.py").read_text()
    assert "class ExecutionPolicy" in content
    assert "class Guardian" in content
    assert "class PolicyBuilder" in content
    assert "PolicyResult" in content
    assert "ResourceLimits" in content


def test_policy_result_enum():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import PolicyResult
    
    assert PolicyResult.ALLOWED.value == "allowed"
    assert PolicyResult.DENIED.value == "denied"
    assert PolicyResult.NEEDS_APPROVAL.value == "needs_approval"


def test_check_command_allowed():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import ExecutionPolicy, PolicyResult
    
    policy = ExecutionPolicy()
    assert policy.check_command("ls -la") == PolicyResult.ALLOWED
    assert policy.check_command("cat file.txt") == PolicyResult.ALLOWED
    assert policy.check_command("npm install") == PolicyResult.ALLOWED


def test_check_command_denied():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import ExecutionPolicy, PolicyResult
    
    policy = ExecutionPolicy()
    assert policy.check_command("rm -rf /") == PolicyResult.DENIED
    assert policy.check_command("sudo rm something") == PolicyResult.DENIED


def test_check_command_needs_approval():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import ExecutionPolicy, PolicyResult
    
    policy = ExecutionPolicy()
    result = policy.check_command("sudo apt update")
    assert result == PolicyResult.NEEDS_APPROVAL


def test_check_tool():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import ExecutionPolicy, PolicyResult
    
    policy = ExecutionPolicy()
    assert policy.check_tool("bash") == PolicyResult.ALLOWED
    assert policy.check_tool("read") == PolicyResult.ALLOWED
    assert policy.check_tool("http") == PolicyResult.DENIED


def test_validate_file_path():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import ExecutionPolicy, PolicyResult
    
    policy = ExecutionPolicy()
    assert policy.validate_file_path("/etc/passwd") == PolicyResult.DENIED
    assert policy.validate_file_path("/boot/config") == PolicyResult.DENIED


def test_policy_builder():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import PolicyBuilder, PolicyResult
    
    policy = PolicyBuilder() \
        .allow_tools("read", "write") \
        .deny_commands("rm -rf /") \
        .max_memory(256) \
        .timeout(60) \
        .build()
    
    assert policy.check_tool("read") == PolicyResult.ALLOWED
    assert policy.check_tool("bash") == PolicyResult.DENIED
    assert policy.resource_limits.max_memory_mb == 256
    assert policy.resource_limits.timeout_seconds == 60


def test_create_default_policy():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import create_default_policy, PolicyResult
    
    policy = create_default_policy()
    assert policy.check_command("ls") == PolicyResult.ALLOWED
    assert policy.check_command("rm -rf /") == PolicyResult.DENIED


def test_create_strict_policy():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import create_strict_policy, PolicyResult
    
    policy = create_strict_policy()
    assert policy.check_tool("read") == PolicyResult.ALLOWED
    assert policy.check_tool("bash") == PolicyResult.DENIED


def test_create_permissive_policy():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import create_permissive_policy, PolicyResult
    
    policy = create_permissive_policy()
    assert policy.check_tool("bash") == PolicyResult.ALLOWED
    assert policy.check_tool("http") == PolicyResult.ALLOWED


def test_resource_limits():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s11_exec_policy import ExecutionPolicy
    
    policy = ExecutionPolicy()
    assert policy.resource_limits.max_memory_mb == 512
    assert policy.resource_limits.timeout_seconds == 120
    assert policy.resource_limits.max_processes == 10


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
