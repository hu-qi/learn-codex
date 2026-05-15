# s05 - スキル読み込み

> Don't put everything in the system prompt. Load on demand.

## 問題

システムプロンプトの容量は限られています。知識を入れすぎるとコンテキストが肥大化し、コストが増え、応答が遅くなります。

## 解決策

システムプロンプトの肥大化を避ける2層スキル注入：

```text
Layer 1 (cheap): system prompt内のスキル名 (~100 tokens/skill)
Layer 2 (on demand): tool_result内の完全なスキル本体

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

## 主要概念

1. **Frontmatter メタデータ**: SKILL.md YAML frontmatterにname、descriptionを含む
2. **オンデマンドロード**: モデルがload_skillを呼び出した時だけ完全な内容を注入
3. **tool_result 注入**: スキル内容はツール戻り値として注入、システムプロンプトには含めない
4. **ディレクトリ構造**: `skills/<skill-name>/SKILL.md`

## SKILL.md 形式

```markdown
---
name: pdf
description: PDFファイルを処理してテキストを抽出
tags: document, extraction
---

# PDF Processing Skill

Step 1: PyPDF2をインストール
Step 2: PDFファイルを開く
...
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/core/src/skills.rs`

### Codex 実装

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


## 変更内容

| コンポーネント | s04 | s05 |
|---------------|-----|-----|
| ツール | 6つ | 7つ (+load_skill) |
| スキル | なし | オンデマンドロード |
| システムプロンプト | 基本 | +スキルリスト |
