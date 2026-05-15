# s05 - Skill Loading

> Don't put everything in the system prompt. Load on demand.

## Problem

System prompt capacity is limited. Adding too much knowledge bloats context, increases cost, and slows response.

## Solution

Two-layer skill injection that avoids bloating the system prompt:

```text
Layer 1 (cheap): skill names in system prompt (~100 tokens/skill)
Layer 2 (on demand): full skill body in tool_result

skills/
  pdf/
    SKILL.md          <-- frontmatter (name, description) + body
  code-review/
    SKILL.md

System prompt:
+--------------------------------------+
| You are a coding agent.              |
| Skills available:                    |
|   - pdf: Process PDF files...        |  <-- Layer 1: metadata only
|   - code-review: Review code...      |
+--------------------------------------+

When model calls load_skill("pdf"):
+--------------------------------------+
| tool_result:                         |
| <skill>                              |
|   Full PDF processing instructions   |  <-- Layer 2: full body
|   Step 1: ...                        |
|   Step 2: ...                        |
| </skill>                             |
+--------------------------------------+
```

## Key Concepts

1. **Frontmatter Metadata**: SKILL.md YAML frontmatter contains name, description
2. **On-Demand Loading**: Full content injected only when model calls load_skill
3. **tool_result Injection**: Skill content injected as tool return value, not system prompt
4. **Directory Structure**: `skills/<skill-name>/SKILL.md`

## SKILL.md Format

```markdown
---
name: pdf
description: Process PDF files and extract text
tags: document, extraction
---

# PDF Processing Skill

Step 1: Install PyPDF2
Step 2: Open the PDF file
...
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/core/src/skills.rs`

### Codex Implementation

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


## Changes

| Component | s04 | s05 |
|-----------|-----|-----|
| Tools | 6 | 7 (+load_skill) |
| Skills | None | On-demand loading |
| System Prompt | Basic | +Skill list |
