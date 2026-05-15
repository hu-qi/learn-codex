# u06 - 协作与团队

> 多会话管理和团队工作流配置。

## 问题

如何在团队中高效使用 Codex 进行协作开发？

## 解决方案

多会话管理 + AGENTS.md 团队规范 + 代码审查工作流。

## 实操步骤

### 步骤 1: 会话管理

```bash
# Codex 自动保存会话到 ~/.codex/threads/
# 查看历史会话
ls ~/.codex/threads/

# 恢复之前的会话
codex --resume <thread-id>
```

### 步骤 2: 编写团队 AGENTS.md

```markdown
# Team Development Standards

## Code Review Process
- All PRs must be reviewed by at least one team member
- AI-generated code must be explicitly marked
- Security-sensitive changes require lead approval

## Coding Conventions
- Follow Google Style Guide for Python
- Use conventional commits (feat/fix/refactor/docs)
- Maximum function length: 50 lines

## Testing
- Every PR must include tests
- Integration tests for API endpoints
- Minimum 80% code coverage
```

### 步骤 3: 使用 Codex 进行 PR 审查

```bash
# 审查 Pull Request 的代码变更
codex "审查这个 PR 的代码变更，检查: 1) 安全漏洞 2) 性能问题 3) 代码风格"

# 生成变更摘要
codex "为这些变更生成 PR 描述，遵循 conventional commits 格式"
```

### 步骤 4: 团队协作最佳实践

- 在项目根目录放置统一的 AGENTS.md
- 使用版本控制管理 .codex/ 配置
- 定期更新 Skill 库，分享团队 Skill

## 交叉引用

- → [s06 - Context Compact](/zh/s06): 长会话的上下文压缩策略
- → [s10 - App Server](/zh/s10): 多客户端架构支持团队协作
