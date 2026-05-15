# s05 - Skill Loading

> Don't put everything in the system prompt. Load on demand.

## 问题

系统提示词承载能力有限，放入太多知识会使上下文膨胀，增加成本并降低响应速度。

## 解决方案

两层技能注入，避免系统提示词膨胀：

```text
Layer 1 (cheap): skill names in system prompt (~100 tokens/skill)
Layer 2 (on demand): full skill body in tool_result

skills/
  pdf/
    SKILL.md          <-- frontmatter (name, description) + body
  code-review/
    SKILL.md
```

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/core/src/skills.rs`

### Codex 实际实现

```rust
// codex-rs/core/src/skills.rs (简化)
pub struct SkillsManager {
    skills_dir: PathBuf,
    skills: HashMap<String, SkillMetadata>,
}

pub struct SkillMetadata {
    pub name: String,
    pub description: String,
    pub tags: Vec<String>,
    pub dependencies: Vec<String>,
}

impl SkillsManager {
    pub fn scan(&mut self) {
        // 扫描 .codex/skills/*/SKILL.md
        for skill_dir in self.skills_dir.read_dir()? {
            let skill_file = skill_dir.join("SKILL.md");
            let (meta, body) = parse_skill_file(&skill_file)?;
            self.skills.insert(meta.name.clone(), meta);
        }
    }
    
    pub fn build_injections(&self) -> SkillInjections {
        // Layer 1: 注入到系统提示词
        let descriptions = self.get_descriptions();
        // Layer 2: 按需加载完整内容
        SkillInjections { descriptions, .. }
    }
}
```

### SKILL.md 格式 (Codex)

```markdown
---
name: code-review
description: Review code for best practices
tags: review, quality
dependencies: ["git", "shell"]
---

# Code Review Skill

## Step 1: Analyze changes
Use git diff to understand what changed...

## Step 2: Check patterns
Look for common anti-patterns...
```

### 关键类型 (Codex)

| 类型 | 说明 |
|------|------|
| `SkillsManager` | 技能管理器 |
| `SkillMetadata` | 技能元数据 |
| `SkillInjections` | 注入内容 |
| `SkillLoadOutcome` | 加载结果 |

### Codex 内置技能

| 技能 | 路径 | 说明 |
|------|------|------|
| babysit-pr | `.codex/skills/babysit-pr/` | PR 审查辅助 |
| code-review | `.codex/skills/code-review*/` | 代码审查 |
| codex-bug | `.codex/skills/codex-bug/` | Bug 调试 |
| test-tui | `.codex/skills/test-tui/` | TUI 测试 |

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 解析方式 | 简单正则 | 完整 YAML 解析 |
| 依赖管理 | 无 | `dependencies` 字段 |
| 注入位置 | 系统提示词 + tool_result | 多层注入策略 |
| 环境变量 | 无 | `collect_env_var_dependencies` |

### 深入阅读

- `codex/codex-rs/core/src/skills.rs` - 技能管理核心
- `codex/codex-rs/core-skills/src/manager.rs` - 管理器实现
- `codex/codex-rs/core-skills/src/injection.rs` - 注入逻辑
- `codex/.codex/skills/` - 内置技能示例

## 核心概念

1. **前置元数据**: SKILL.md 的 YAML frontmatter 包含 name、description
2. **按需加载**: 只在模型调用 load_skill 时注入完整内容
3. **tool_result 注入**: 技能内容作为工具返回值注入
4. **目录结构**: `skills/<skill-name>/SKILL.md`

## 变更内容

| 组件 | s04 | s05 |
|------|-----|-----|
| 工具 | 6个 | 7个 (+load_skill) |
| 技能 | 无 | 按需加载 |
| 系统提示词 | 基础 | +技能列表 |
