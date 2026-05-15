# u03 - Skill 开发

> 编写 SKILL.md，自动化重复性编码任务。

## 问题

如何将重复性编码任务封装为 Codex Skill，实现一键触发自动执行？

## 解决方案

使用 SKILL.md 定义技能，包含 YAML frontmatter（元数据）和 Markdown 正文（执行指令）。Codex 通过两阶段注入机制加载技能。

### SKILL.md 格式

```markdown
---
name: skill-name
description: One-line description
trigger: "keyword1|keyword2"
tools: [read, bash, write]
---

# Skill Instructions

When this skill is triggered, do the following:
1. Step one
2. Step two
```

## 实操步骤

### 步骤 1: 创建 Skill 目录

```bash
mkdir -p .codex/skills
```

### 步骤 2: 编写代码审查 Skill

```markdown
---
name: code-review
description: Review code for quality and security issues
trigger: "review|audit|代码审查"
tools: [read, bash, write]
---

# Code Review Skill

When reviewing code, follow this checklist:

## Security
- Check for SQL injection vulnerabilities
- Verify input validation on all endpoints
- Ensure no hardcoded secrets or API keys

## Quality
- Verify error handling is comprehensive
- Check for proper type annotations
- Ensure functions follow single responsibility

## Output Format
Provide a structured review with:
- Severity level (critical/warning/info)
- File and line number
- Recommended fix
```

### 步骤 3: 编写测试生成 Skill

```markdown
---
name: test-gen
description: Generate unit tests for specified code
trigger: "生成测试|test generation|write tests"
tools: [read, bash, write]
---

# Test Generation Skill

When generating tests:

1. Read the target source file
2. Identify all public functions and classes
3. For each function, generate test cases covering:
   - Happy path with valid inputs
   - Edge cases (empty, None, boundary values)
   - Error cases with invalid inputs
4. Use pytest fixtures for shared setup
5. Add descriptive test names following `test_<function>_<scenario>` pattern
```

### 步骤 4: 测试 Skill 触发

```bash
# 触发 code-review Skill
codex "review this code for security issues"

# 触发 test-gen Skill
codex "生成测试 for src/calculator.py"
```

### 步骤 5: 调试未触发的 Skill

常见原因：
- Skill 文件不在 `.codex/skills/` 目录下
- `trigger` 关键词不匹配用户输入
- YAML frontmatter 格式错误

### 最佳实践

1. **保持 Skill 聚焦单一职责** - 一个 Skill 做一件事
2. **提供清晰的触发关键词** - 使用常见的动词和名词
3. **包含输出格式说明** - 让结果可预测
4. **逐步细化指令** - 先写简单版本，再迭代增强
5. **添加反模式警示** - 告诉 Agent 什么不要做

### 反模式示例

❌ **过度通用**: trigger: ".*" (匹配所有输入，干扰正常对话)
❌ **过长指令**: Skill 正文超过 2000 字 (消耗过多上下文)
❌ **依赖外部状态**: 假设特定文件存在 (应使用工具检查)

## 交叉引用

- → [s03 - TodoWrite](/zh/s03): TodoWrite 是内置 Skill 的实现范例
- → [s05 - Skill Loading](/zh/s05): 两阶段注入机制的原理详解
