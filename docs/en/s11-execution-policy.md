# s11 - Execution Policy

> Fine-grained control over what agents can do.

## Problem

Different scenarios require different execution policies, such as restricting dangerous commands, controlling resource usage, and managing permissions.

## Solution

Execution policy defines allowed operations and restrictions:

```yaml
execution_policy:
  allowed_tools:
    - read_file
    - write_file
    - edit_file
  denied_commands:
    - "rm -rf /"
    - "sudo *"
  resource_limits:
    max_memory: 512MB
    timeout: 120s
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/execpolicy/`

### Codex Actual Implementation

```rust
// codex-rs/execpolicy/src/lib.rs (simplified)
pub struct ExecutionPolicy {
    pub allowed_tools: HashSet<String>,
    pub denied_patterns: Vec<Regex>,
    pub resource_limits: ResourceLimits,
    pub approval_required: HashSet<String>,
}

impl ExecutionPolicy {
    pub fn check_command(&self, cmd: &str) -> PolicyResult {
        for pattern in &self.denied_patterns {
            if pattern.is_match(cmd) {
                return PolicyResult::Denied;
            }
        }
        PolicyResult::Allowed
    }
    
    pub fn check_tool(&self, tool: &str) -> PolicyResult {
        if self.allowed_tools.contains(tool) {
            PolicyResult::Allowed
        } else {
            PolicyResult::Denied
        }
    }
}
```

### Key Types (Codex)

| Type | Description |
|------|-------------|
| `ExecutionPolicy` | Execution policy |
| `PolicyResult` | Check result |
| `ResourceLimits` | Resource limits |
| `ApprovalConfig` | Approval configuration |

### Codex Security Features

| Feature | Description |
|---------|-------------|
| Command filtering | Regex matching to deny dangerous commands |
| Tool whitelist | Only allow specified tools |
| Resource limits | Memory, CPU, time limits |
| Approval mechanism | Sensitive operations require user confirmation |

### Sandbox Integration

Codex execution policy integrates with the sandbox system:

```text
Execution Policy
       |
       v
Sandbox Manager
       |
       +-- Linux: Landlock
       +-- macOS: Seatbelt
       +-- Windows: Windows Sandbox
```

### Implementation Differences

| Aspect | Teaching Example | Codex Actual |
|--------|-----------------|--------------|
| Filtering | String matching | Regex patterns |
| Sandbox | None | Multi-platform support |
| Approval | None | Guardian system |
| Configuration | Code | Config file |

### Further Reading

- `codex/codex-rs/execpolicy/src/lib.rs` - Execution policy
- `codex/codex-rs/sandboxing/` - Sandbox implementation
- `codex/codex-rs/core/src/guardian/` - Approval system

## Key Concepts

1. **Policy definition**: Explicitly allow and deny operations
2. **Resource control**: Limit memory, CPU, time
3. **Approval flow**: Sensitive operations require confirmation
4. **Sandbox isolation**: OS-level isolation

## Changes

| Component | s10 | s11 |
|-----------|-----|-----|
| Security | Basic | Execution policy |
| Control | None | Resource limits |
| Approval | None | Guardian |
