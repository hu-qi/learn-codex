# Skills System Architecture

> Source: `codex/codex-rs/core/src/skills.rs` + `codex/.codex/skills/`

## Overview

The skills system provides dynamic loading of instruction sets (SKILL.md files) that shape agent behavior. Skills are injected into the conversation in two layers.

## Module Structure

```
codex-rs/core/src/
└── skills.rs              # Skill loading and injection

codex/.codex/skills/       # Built-in skill files
├── code-review/SKILL.md
├── test-gen/SKILL.md
└── ...
```

## Key Components

### 1. Skill Metadata (`skills.rs`)

Each skill is described by metadata extracted from SKILL.md YAML frontmatter:

```rust
pub struct SkillMetadata {
    name: String,
    description: String,
    trigger: Option<String>,    // Auto-trigger condition
    priority: i32,
    layers: SkillLayers,
}

pub struct SkillLayers {
    system_prompt: Option<String>,   // Layer 1: injected into system
    on_demand: String,               // Layer 2: loaded when called
}
```

### 2. Skills Manager

```rust
pub struct SkillsManager {
    skills_dir: PathBuf,
    registry: HashMap<String, SkillMetadata>,
    loaded: HashSet<String>,
}

impl SkillsManager {
    /// Scan .codex/skills/ directory
    pub fn scan(&mut self) -> Result<Vec<SkillMetadata>>;
    
    /// Layer 1: Generate skill list for system prompt
    pub fn inject_skill_list(&self) -> String;
    
    /// Layer 2: Load full skill content on demand
    pub async fn load_skill(&mut self, name: &str) -> Result<String>;
    
    /// Check if skill should auto-trigger
    pub fn should_trigger(&self, input: &str) -> Option<String>;
}
```

### 3. SKILL.md Format

```markdown
---
name: code-review
description: Review code for quality issues
trigger: "review|audit"
priority: 10
---

# Code Review Skill

When reviewing code, check for:
- Security vulnerabilities
- Performance issues
- ...
```

## Two-Layer Injection

```
System Prompt Construction:
    Base instructions
        |
        v
    + Layer 1: Skill List (always present)
    |   "Available skills: code-review, test-gen, ..."
    |   "Use load_skill(name) to load a skill."
        |
        v
    User message triggers load_skill
        |
        v
    + Layer 2: Full Skill Content (on demand)
    |   Inject complete SKILL.md content
    |   into conversation as tool_result
        |
        v
    Model follows skill instructions
```

## Built-in Skills (Codex)

| Skill | Trigger | Description |
|-------|---------|-------------|
| `code-review` | "review", "audit" | Code quality review |
| `test-gen` | "test", "spec" | Test generation |
| `refactor` | "refactor", "clean" | Code refactoring |
| `debug` | "debug", "fix" | Debugging assistance |

## Course Mapping

| Course | Skill Concept | Source |
|--------|-------------|--------|
| s03 | Skill loading | `skills.rs` |
| s03 | SKILL.md format | `.codex/skills/` |
| s03 | Two-layer injection | `SkillsManager` |

## Implementation Differences

| Aspect | Codex (Rust) | Teaching (Python) |
|--------|-------------|-------------------|
| Parsing | YAML frontmatter | Markdown splitting |
| Injection | System prompt | Message append |
| Trigger | Regex matching | Keyword matching |
| Cache | In-memory HashMap | Dict cache |
