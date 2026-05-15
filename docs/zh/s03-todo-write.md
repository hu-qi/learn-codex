# s03 - Todo Write

> Tasks live in context. The model sees and manages them.

## 问题

复杂任务需要多个步骤，模型容易遗漏或重复某些步骤。需要跟踪任务进度。

## 解决方案

添加 todo_write 工具，让模型在上下文中维护任务列表：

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

任务格式：

```markdown
- [ ] 待处理的任务
- [x] 已完成的任务
```

## 核心概念

1. **任务在上下文中**: 不依赖外部存储，任务列表作为对话的一部分
2. **模型驱动**: 模型自主决定何时创建、更新任务
3. **进度可见**: 每次循环都能看到当前任务状态

## 示例对话

```text
用户: 创建一个简单的 HTTP 服务器

模型: 让我创建任务列表
todo_write([
  {content: "创建 server.py", completed: false},
  {content: "添加路由处理", completed: false},
  {content: "测试运行", completed: false}
])

模型: 创建 server.py
write_file("server.py", "...")
todo_write([更新第一个任务为完成])

...以此类推
```

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/core/src/skills.rs`

### Codex 实际实现

Codex 没有内置的 todo_write 工具，而是使用 **Skill System** 来实现类似功能：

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

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 存储位置 | 上下文变量 | 文件系统 `.codex/skills/` |
| 加载方式 | 直接调用 | 按需注入 |
| 格式 | Python dict | Markdown + YAML frontmatter |
| 持久化 | 无 | 文件持久化 |

### 深入阅读

- `codex/codex-rs/core/src/skills.rs` - 技能管理器
- `codex/.codex/skills/` - 内置技能示例
- `codex/codex-rs/core-skills/src/injection.rs` - 注入逻辑

## 变更内容

| 组件 | s02 | s03 |
|------|-----|-----|
| 工具 | 4个 | 5个 (+todo_write) |
| 状态 | 无 | 任务列表 |
| 提示 | 基础 | +任务管理指导 |
