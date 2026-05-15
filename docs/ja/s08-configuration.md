# s08 - 設定システム

> 異なる環境のための柔軟な設定。

## 問題

異なる環境（開発、テスト、本番）では異なる設定が必要であり、ハードコードされた設定では柔軟性が不足しています。

## 解決策

環境オーバーライドをサポートする多層設定システム：

```text
設定優先度（高から低）:
1. コマンドライン引数
2. 環境変数
3. ユーザー設定ファイル (~/.codex/config.toml)
4. プロジェクト設定ファイル (.codex/config.toml)
5. デフォルト値
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/config/`

### Codex の実際の実装

```rust
// codex-rs/config/src/lib.rs (簡略化)
pub struct Config {
    pub model: ModelConfig,
    pub tools: ToolsConfig,
    pub sandbox: SandboxConfig,
    pub mcp: McpConfig,
}

pub struct ConfigLoader {
    paths: Vec<PathBuf>,
}

impl ConfigLoader {
    pub fn load(&self) -> Result<Config> {
        let mut config = Config::default();
        
        // 優先度順にロード
        for path in &self.paths {
            if path.exists() {
                let layer = ConfigLayer::from_file(path)?;
                config.merge(layer);
            }
        }
        
        // 環境変数によるオーバーライド
        config.apply_env_vars();
        
        Ok(config)
    }
}
```

### 設定ファイル形式 (Codex)

```toml
# ~/.codex/config.toml
[model]
provider = "openai"
model_id = "gpt-4-turbo"
max_tokens = 8000

[tools]
enabled = ["shell", "read_file", "write_file"]

[sandbox]
enabled = true
timeout = 120

[mcp.servers.memory]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-memory"]
```

### 主要型 (Codex)

| 型 | 説明 |
|----|------|
| `Config` | メイン設定構造 |
| `ConfigLayer` | 設定レイヤー |
| `ConfigLoader` | 設定ローダー |

### 設定 Schema

Codexは設定スキーマを自動生成します：

```bash
# スキーマ生成
just write-config-schema
# 出力: codex-rs/core/config.schema.json
```

### 実装の違い

| 側面 | 教学例 | Codex 実際 |
|------|--------|-----------|
| 形式 | .env | TOML |
| 階層 | 単一 | 多層オーバーライド |
| Schema | なし | JSON Schema |
| 検証 | なし | 型検証 |

### 参考資料

- `codex/codex-rs/config/src/lib.rs` - 設定コア
- `codex/codex-rs/core/src/config/` - 設定モジュール
- `codex/codex-rs/core/config.schema.json` - Schema 定義

## 主要概念

1. **階層化設定**: 複数の設定ソースを優先度でマージ
2. **型安全性**: 設定項目に明示的な型定義
3. **環境分離**: 異なる環境で異なる設定を使用
4. **ホットリロード**: 再起動なしで設定変更を反映

## 変更内容

| コンポーネント | s07 | s08 |
|--------------|-----|-----|
| 設定 | ハードコード | 多層設定 |
| 形式 | コード | TOML |
| 環境 | なし | マルチ環境サポート |
