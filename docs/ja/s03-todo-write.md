# s03 - TodoWrite

> Tasks live in context. The model sees and manages them.

## 問題

複雑なタスクには複数のステップが必要であり、モデルが特定のステップを見落としたりの重複したりする可能性があります。タスクの進捗を追跡する必要があります。

## 解決策

todo_write ツールを追加して、モデルがコンテキスト内でタスクリストを維持できるようにします：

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

タスク形式：

```markdown
- [ ] 未処理のタスク
- [x] 完了したタスク
```

## 主要概念

1. **タスクはコンテキスト内**: 外部ストレージに依存せず、タスクリストは会話の一部
2. **モデル駆動**: モデルが自律的にタスクの作成と更新を決定
3. **進捗の可視性**: 各ループで現在のタスク状態が表示

## 例の会話

```text
ユーザー: 簡単な HTTP サーバーを作成

モデル: タスクリストを作成します
todo_write([
  {content: "server.py を作成", completed: false},
  {content: "ルート処理を追加", completed: false},
  {content: "テスト実行", completed: false}
])

モデル: server.py を作成
write_file("server.py", "...")
todo_write([最初のタスクを完了として更新])

...以下同様
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/core/src/skills.rs`

### Codex 実装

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

### 実装の違い

| 側面 | チュートリアル | Codex 実装 |
|------|---------|-----------|
| 存储位置 | 上下文变量 | 文件系统 `.codex/skills/` |
| 加载方式 | 直接调用 | 按需注入 |
| 格式 | Python dict | Markdown + YAML frontmatter |
| 持久化 | 无 | 文件持久化 |

### さらなる読み

- `codex/codex-rs/core/src/skills.rs` - 技能管理器
- `codex/.codex/skills/` - 内置技能示例
- `codex/codex-rs/core-skills/src/injection.rs` - 注入逻辑


## 変更内容

| コンポーネント | s02 | s03 |
|---------------|-----|-----|
| ツール | 4つ | 5つ (+todo_write) |
| 状態 | なし | タスクリスト |
| プロンプト | 基本 | +タスク管理ガイダンス |
