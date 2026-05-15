# s02 - ツールシステム

> The loop didn't change at all. I just added tools.

## 問題

bash ツールだけでは不十分です。ファイルの読み取り、書き込み、コードの編集など、複数の操作能力が必要です。

## 解決策

ループを変更せず、ツールを配列に追加し、ディスパッチマップで呼び出しをルーティングします：

```text
+----------+      +-------+      +------------------+
|   User   | ---> |  LLM  | ---> | Tool Dispatch    |
|  prompt  |      |       |      | {                |
+----------+      +---+---+      |   bash: run_bash |
                      ^          |   read: run_read |
                      |          |   write: run_wr  |
                      +----------+   edit: run_edit |
                      tool_result| }                |
                                 +------------------+
```

コアコード：

```python
TOOL_HANDLERS = {
    "bash": run_bash,
    "read_file": run_read,
    "write_file": run_write,
    "edit_file": run_edit,
}

# ループ内で
for tool_call in response.tool_calls:
    handler = TOOL_HANDLERS[tool_call.name]
    output = handler(**tool_call.input)
    results.append(output)
```

## ツール一覧

| ツール | 機能 |
|--------|------|
| bash | シェルコマンドを実行 |
| read_file | ファイル内容を読み取り |
| write_file | ファイルに内容を書き込み |
| edit_file | ファイル内のテキストを置換 |

## 安全チェック

- パスエスケープチェック：ファイル操作を作業ディレクトリ内に制限
- 危険なコマンドフィルター：`rm -rf /`、`sudo` などをブロック

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/tools/`

### Codex 実装

Codex 使用结构化的工具定义系统：

```rust
// codex-rs/tools/src/tool_definition.rs (简化)
pub struct ToolDefinition {
    pub name: String,
    pub description: String,
    pub parameters: JsonSchema,
}

// codex-rs/tools/src/responses_api.rs
pub struct ResponsesApiTool {
    definition: ToolDefinition,
    handler: Box<dyn ToolHandler>,
}

impl ResponsesApiTool {
    pub async fn execute(&self, input: Value) -> Result<String> {
        self.handler.handle(input).await
    }
}
```

### 主要な型 (Codex) (Codex)

| 型 | ファイル | 説明 |
|------|------|------|
| `ToolDefinition` | `tool_definition.rs` | 工具定义结构 |
| `ToolSpec` | `tool_spec.rs` | 工具规格 |
| `ResponsesApi` | `responses_api.rs` | Responses API 适配 |
| `ToolConfig` | `tool_config.rs` | 工具配置 |

### Codex 内置工具

| 工具 | 实现位置 | 说明 |
|------|---------|------|
| shell | `codex-rs/core/src/shell.rs` | Shell 命令执行 |
| read_file | `codex-rs/core/src/exec.rs` | 文件读取 |
| write_file | `codex-rs/core/src/exec.rs` | 文件写入 |
| edit_file | `codex-rs/core/src/apply_patch.rs` | 文件编辑 |

### 実装の違い

| 側面 | チュートリアル | Codex 実装 |
|------|---------|-----------|
| 工具定义 | 字典 + 函数 | `ToolDefinition` 结构 |
| Schema | 手写 JSON | `JsonSchema` 生成 |
| 执行 | 同步函数 | async trait |
| 安全 | 简单字符串匹配 | 完整沙箱系统 |

### さらなる読み

- `codex/codex-rs/tools/src/tool_definition.rs` - 工具定义
- `codex/codex-rs/tools/src/responses_api.rs` - API 适配
- `codex/codex-rs/core/src/safety.rs` - 安全检查


## 変更内容

| コンポーネント | s01 | s02 |
|---------------|-----|-----|
| ツール | bash | bash + read + write + edit |
| ディスパッチ | 直接呼び出し | TOOL_HANDLERS マップ |
| 安全 | なし | パスチェック + コマンドフィルター |
