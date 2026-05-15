# s11 - Execution Policy

> Fine-grained control over what agents can do.

## 问题

不同场景需要不同的执行策略，如限制危险命令、控制资源使用、管理权限。

## 解决方案

执行策略定义允许的操作和限制：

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

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/execpolicy/`

### Codex 实际实现

```rust
// codex-rs/execpolicy/src/lib.rs (简化)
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

### 关键类型 (Codex)

| 类型 | 说明 |
|------|------|
| `ExecutionPolicy` | 执行策略 |
| `PolicyResult` | 检查结果 |
| `ResourceLimits` | 资源限制 |
| `ApprovalConfig` | 审批配置 |

### Codex 安全特性

| 特性 | 说明 |
|------|------|
| 命令过滤 | 正则匹配拒绝危险命令 |
| 工具白名单 | 只允许指定工具 |
| 资源限制 | 内存、CPU、时间限制 |
| 审批机制 | 敏感操作需要用户确认 |

### 沙箱集成

Codex 执行策略与沙箱系统集成：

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

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 过滤 | 字符串匹配 | 正则表达式 |
| 沙箱 | 无 | 多平台支持 |
| 审批 | 无 | Guardian 系统 |
| 配置 | 代码 | 配置文件 |

### 深入阅读

- `codex/codex-rs/execpolicy/src/lib.rs` - 执行策略
- `codex/codex-rs/sandboxing/` - 沙箱实现
- `codex/codex-rs/core/src/guardian/` - 审批系统

## 核心概念

1. **策略定义**: 明确允许和拒绝的操作
2. **资源控制**: 限制内存、CPU、时间
3. **审批流程**: 敏感操作需要确认
4. **沙箱隔离**: 操作系统级别的隔离

## 变更内容

| 组件 | s10 | s11 |
|------|-----|-----|
| 安全 | 基础 | 执行策略 |
| 控制 | 无 | 资源限制 |
| 审批 | 无 | Guardian |
