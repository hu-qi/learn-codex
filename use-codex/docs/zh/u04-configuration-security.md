# u04 - 配置与安全

> 安全配置 Codex 的执行策略和沙箱机制。

## 问题

如何安全地配置 Codex 的执行策略，在效率和安全之间取得平衡？

## 解决方案

三种执行策略 + 沙箱机制 + 安全最佳实践：

| 策略 | 自动批准 | 需确认 | 适用场景 |
|------|---------|--------|---------|
| `suggest` | 无 | 所有操作 | 首次使用、敏感项目 |
| `auto-edit` | 文件编辑 | 命令执行 | 日常开发 |
| `full-auto` | 所有操作 | 无 | ⚠️ 仅限受信任环境 |

## 实操步骤

### 步骤 1: 配置执行策略

```bash
# 编辑用户级配置
vim ~/.codex/config.toml
```

```toml
# suggest 模式（默认，最安全）
[model]
name = "o3-mini"

[approval]
mode = "suggest"
```

### 步骤 2: 配置沙箱

Codex 使用操作系统级沙箱隔离：
- **macOS**: Seatbelt (sandbox-exec)
- **Linux**: Landlock (文件系统隔离)

```toml
# 启用沙箱（推荐）
[sandbox]
enabled = true
```

> ⚠️ 禁用沙箱会使 Codex 能够执行任意命令，仅在完全受信任的环境下考虑。

### 步骤 3: 编写项目 AGENTS.md

```markdown
# Project: My App

## Coding Standards
- Use TypeScript strict mode
- Follow ESLint configuration
- All functions must have type annotations

## Testing
- Write unit tests for all new functions
- Maintain > 80% test coverage
- Use pytest for Python, vitest for TypeScript

## Security
- Never commit API keys or secrets
- Use environment variables for configuration
- Review all generated code before accepting
```

### 步骤 4: 配置优先级

```
命令行参数 (最高)
    ↓
环境变量
    ↓
项目配置 (.codex/config.toml)
    ↓
用户配置 (~/.codex/config.toml)
    ↓
默认值 (最低)
```

### 安全最佳实践

1. **API Key 管理**: 使用环境变量，不提交到 Git
2. **执行策略选择**: 默认使用 `suggest`，熟悉后切换到 `auto-edit`
3. **敏感文件防护**: 在 AGENTS.md 中明确禁止访问
4. **沙箱保持启用**: 除非在 CI 环境中，否则不要禁用

## 交叉引用

- → [s08 - Configuration](/zh/s08): 多层配置系统的实现原理
- → [s11 - Execution Policy](/zh/s11): 执行策略和 Guardian 的架构设计
