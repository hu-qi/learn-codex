#!/usr/bin/env python3
"""
s11_exec_policy.py - Execution Policy

Fine-grained control over what agents can do:
- Command filtering
- Tool whitelisting
- Resource limits
- Approval mechanism

Codex Reference: codex/codex-rs/execpolicy/
- execpolicy/src/lib.rs: Execution policy
- sandboxing/: Sandbox implementation
- core/src/guardian/: Approval system
"""

import re
import os
import subprocess
from dataclasses import dataclass, field
from typing import Optional
from enum import Enum
import resource


class PolicyResult(Enum):
    ALLOWED = "allowed"
    DENIED = "denied"
    NEEDS_APPROVAL = "needs_approval"


@dataclass
class ResourceLimits:
    max_memory_mb: int = 512
    timeout_seconds: int = 120
    max_file_size_mb: int = 100
    max_processes: int = 10


@dataclass
class ApprovalConfig:
    required_for: list[str] = field(default_factory=lambda: [
        "rm -rf",
        "sudo",
        "chmod",
        "chown",
        "> /etc/",
        "mkfs",
    ])
    auto_approve: bool = False
    timeout_seconds: int = 300


class ExecutionPolicy:
    DANGEROUS_PATTERNS = [
        r"rm\s+-rf\s+/",
        r"rm\s+-rf\s+~",
        r"sudo\s+rm",
        r">\s*/dev/sd",
        r"mkfs\.",
        r"dd\s+if=.*of=/dev/",
        r":()\s*{\s*:\|:&\s*}\s*;:",  # Fork bomb
        r"chmod\s+777\s+/",
        r"wget.*\|\s*bash",
        r"curl.*\|\s*bash",
    ]
    
    def __init__(
        self,
        allowed_tools: Optional[list[str]] = None,
        denied_commands: Optional[list[str]] = None,
        resource_limits: Optional[ResourceLimits] = None,
        approval_config: Optional[ApprovalConfig] = None,
    ):
        self.allowed_tools = allowed_tools or ["bash", "read", "write", "edit", "glob", "grep"]
        self.denied_commands = denied_commands or []
        self.resource_limits = resource_limits or ResourceLimits()
        self.approval_config = approval_config or ApprovalConfig()
        
        self._compiled_patterns = [re.compile(p) for p in self.DANGEROUS_PATTERNS]
    
    def check_command(self, command: str) -> PolicyResult:
        for pattern in self._compiled_patterns:
            if pattern.search(command):
                return PolicyResult.DENIED
        
        for denied in self.denied_commands:
            if denied in command:
                return PolicyResult.DENIED
        
        for pattern in self.approval_config.required_for:
            if pattern in command:
                if self.approval_config.auto_approve:
                    return PolicyResult.ALLOWED
                return PolicyResult.NEEDS_APPROVAL
        
        return PolicyResult.ALLOWED
    
    def check_tool(self, tool_name: str) -> PolicyResult:
        if tool_name in self.allowed_tools:
            return PolicyResult.ALLOWED
        return PolicyResult.DENIED
    
    def validate_file_path(self, path: str) -> PolicyResult:
        abs_path = os.path.abspath(path)
        cwd = os.getcwd()
        
        dangerous_paths = ["/etc", "/root", "/boot", "/dev", "/proc", "/sys"]
        for dangerous in dangerous_paths:
            if abs_path.startswith(dangerous):
                return PolicyResult.DENIED
        
        if not abs_path.startswith(cwd):
            return PolicyResult.NEEDS_APPROVAL
        
        return PolicyResult.ALLOWED
    
    def apply_resource_limits(self):
        try:
            max_memory = self.resource_limits.max_memory_mb * 1024 * 1024
            resource.setrlimit(resource.RLIMIT_AS, (max_memory, max_memory))
            
            max_procs = self.resource_limits.max_processes
            resource.setrlimit(resource.RLIMIT_NPROC, (max_procs, max_procs))
        except (ValueError, resource.error):
            pass


class Guardian:
    def __init__(self, policy: ExecutionPolicy):
        self.policy = policy
        self._approvals: dict[str, bool] = {}
    
    def request_approval(self, action: str, reason: str) -> bool:
        action_key = hash(action)
        
        if action_key in self._approvals:
            return self._approvals[action_key]
        
        print(f"\n{'=' * 50}")
        print(f"Approval Required: {reason}")
        print(f"Action: {action}")
        print(f"{'=' * 50}")
        
        response = input("Allow? [y/N]: ").strip().lower()
        approved = response == "y"
        
        self._approvals[action_key] = approved
        return approved
    
    def execute_with_policy(
        self,
        command: str,
        on_approve: Optional[callable] = None,
        on_deny: Optional[callable] = None,
    ) -> tuple[PolicyResult, Optional[str]]:
        result = self.policy.check_command(command)
        
        if result == PolicyResult.DENIED:
            if on_deny:
                on_deny(command)
            return result, "Command denied by policy"
        
        if result == PolicyResult.NEEDS_APPROVAL:
            approved = self.request_approval(command, "Potentially dangerous command")
            if not approved:
                return PolicyResult.DENIED, "User denied approval"
            result = PolicyResult.ALLOWED
        
        if result == PolicyResult.ALLOWED:
            try:
                self.policy.apply_resource_limits()
                
                proc = subprocess.run(
                    command,
                    shell=True,
                    capture_output=True,
                    text=True,
                    timeout=self.policy.resource_limits.timeout_seconds,
                    cwd=os.getcwd()
                )
                
                output = (proc.stdout + proc.stderr).strip()
                
                if on_approve:
                    on_approve(command, output)
                
                return result, output
            except subprocess.TimeoutExpired:
                return PolicyResult.DENIED, f"Timeout ({self.policy.resource_limits.timeout_seconds}s)"
            except Exception as e:
                return PolicyResult.DENIED, str(e)
        
        return result, None


class PolicyBuilder:
    def __init__(self):
        self._allowed_tools: list[str] = []
        self._denied_commands: list[str] = []
        self._resource_limits = ResourceLimits()
        self._approval_config = ApprovalConfig()
    
    def allow_tools(self, *tools: str) -> "PolicyBuilder":
        self._allowed_tools.extend(tools)
        return self
    
    def deny_commands(self, *commands: str) -> "PolicyBuilder":
        self._denied_commands.extend(commands)
        return self
    
    def max_memory(self, mb: int) -> "PolicyBuilder":
        self._resource_limits.max_memory_mb = mb
        return self
    
    def timeout(self, seconds: int) -> "PolicyBuilder":
        self._resource_limits.timeout_seconds = seconds
        return self
    
    def require_approval_for(self, *patterns: str) -> "PolicyBuilder":
        self._approval_config.required_for.extend(patterns)
        return self
    
    def auto_approve(self, enabled: bool = True) -> "PolicyBuilder":
        self._approval_config.auto_approve = enabled
        return self
    
    def build(self) -> ExecutionPolicy:
        return ExecutionPolicy(
            allowed_tools=self._allowed_tools or None,
            denied_commands=self._denied_commands or None,
            resource_limits=self._resource_limits,
            approval_config=self._approval_config,
        )


def create_default_policy() -> ExecutionPolicy:
    return PolicyBuilder() \
        .allow_tools("bash", "read", "write", "edit", "glob", "grep") \
        .deny_commands("rm -rf /", "sudo rm") \
        .max_memory(512) \
        .timeout(120) \
        .require_approval_for("rm -rf", "sudo") \
        .build()


def create_strict_policy() -> ExecutionPolicy:
    return PolicyBuilder() \
        .allow_tools("read", "glob", "grep") \
        .max_memory(256) \
        .timeout(60) \
        .build()


def create_permissive_policy() -> ExecutionPolicy:
    return PolicyBuilder() \
        .allow_tools("bash", "read", "write", "edit", "glob", "grep", "http") \
        .max_memory(1024) \
        .timeout(300) \
        .auto_approve() \
        .build()


if __name__ == "__main__":
    print("s11 Execution Policy")
    print("-" * 40)
    
    policy = create_default_policy()
    
    test_commands = [
        "ls -la",
        "rm -rf /",
        "sudo apt update",
        "cat file.txt",
        "npm install",
    ]
    
    print("Testing command policy:")
    for cmd in test_commands:
        result = policy.check_command(cmd)
        print(f"  {cmd[:30]:<30} -> {result.value}")
    
    print("\nTesting tool policy:")
    for tool in ["bash", "read", "write", "http"]:
        result = policy.check_tool(tool)
        print(f"  {tool:<10} -> {result.value}")
    
    print("\nTesting file path policy:")
    for path in ["/etc/passwd", "/home/user/file.txt", "./local/file.txt"]:
        result = policy.validate_file_path(path)
        print(f"  {path:<30} -> {result.value}")
    
    print("\nResource limits:")
    print(f"  Max memory: {policy.resource_limits.max_memory_mb} MB")
    print(f"  Timeout: {policy.resource_limits.timeout_seconds} s")
    print(f"  Max processes: {policy.resource_limits.max_processes}")
