# s03 - Todo Write

> Tasks live in context. The model sees and manages them.

## Problem

Complex tasks require multiple steps, and the model may miss or duplicate certain steps. Need to track task progress.

## Solution

Add todo_write tool to let the model maintain task list in context:

```text
+----------+      +-------+      +------------------+
|   User   | ---> |  LLM  | ---> | Tool Dispatch    |
|  prompt  |      |       |      | {                |
+----------+      +---+---+      |   bash: ...      |
                      ^          |   read: ...      |
                      |          |   write: ...     |
                      +----------+   edit: ...      |
                      tool_result|   todo_write: ...|
                                 | }                |
                                 +------------------+
```

Task format:

```markdown
- [ ] Pending task
- [x] Completed task
```

## Key Concepts

1. **Tasks in Context**: No external storage needed, task list is part of conversation
2. **Model-Driven**: Model autonomously decides when to create and update tasks
3. **Visible Progress**: Current task status visible in every loop

## Example Conversation

```text
User: Create a simple HTTP server

Model: Let me create a task list
todo_write([
  {content: "Create server.py", completed: false},
  {content: "Add route handling", completed: false},
  {content: "Test run", completed: false}
])

Model: Create server.py
write_file("server.py", "...")
todo_write([Update first task as completed])

...and so on
```

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/core/src/skills.rs`

### Codex Implementation

Codex does not have a built-in todo_write 工具，而是使用 **Skill System** 来实现类似功能：

```rust
// codex-rs/core/src/skills.rs (简化)
pub struct SkillsManager {
    skills_dir: PathBuf,
    loaded_skills: HashMap<String, SkillMetadata>,
}

pub struct SkillMetadata {
    pub name: String,
    pub description: String,
    pub tags: Vec<String>,
}

impl SkillsManager {
    pub fn scan_skills(&self) -> Vec<SkillMetadata> {
        // 扫描 .codex/skills/*/SKILL.md
    }
    
    pub fn load_skill(&self, name: &str) -> String {
        // 加载完整技能内容
    }
}
```

### 技能注入机制

Codex 使用两层注入：

| 层级 | 位置 | 内容 |
|------|------|------|
| Layer 1 | 系统提示词 | 技能名称和描述 (~100 tokens) |
| Layer 2 | tool_result | 完整技能内容 (按需加载) |

### Codex 内置技能

查看 `codex/.codex/skills/` 目录：

| 技能 | 说明 |
|------|------|
| babysit-pr | PR 审查辅助 |
| code-review | 代码审查 |
| codex-bug | Bug 调试 |
| test-tui | TUI 测试 |

### Implementation Differences

| Aspect | Tutorial | Codex |
|------|---------|-----------|
| 存储位置 | 上下文变量 | 文件系统 `.codex/skills/` |
| 加载方式 | 直接调用 | 按需注入 |
| 格式 | Python dict | Markdown + YAML frontmatter |
| 持久化 | 无 | 文件持久化 |

### Further Reading

- `codex/codex-rs/core/src/skills.rs` - 技能管理器
- `codex/.codex/skills/` - 内置技能示例
- `codex/codex-rs/core-skills/src/injection.rs` - 注入逻辑


## Changes

| Component | s02 | s03 |
|-----------|-----|-----|
| Tools | 4 | 5 (+todo_write) |
| State | None | Task list |
| Prompt | Basic | +Task management guidance |
