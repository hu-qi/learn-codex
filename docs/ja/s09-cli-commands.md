# s09 - CLI コマンド

> すべての操作のためのコマンドラインインターフェース。

## 問題

コマンドラインから各種操作（セッション開始、設定管理、タスク実行など）を実行する必要があります。

## 解決策

CLI サブコマンドアーキテクチャ：

```bash
codex thread new          # 新規セッション作成
codex thread resume <id>  # セッション再開
codex config list         # 設定一覧
codex skill scan          # スキルスキャン
codex exec <command>      # コマンド実行
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/cli/`

### Codex の実際の実装

```rust
// codex-rs/cli/src/main.rs (簡略化)
#[derive(Parser)]
struct Cli {
    #[command(subcommand)]
    command: Commands,
}

#[derive(Subcommand)]
enum Commands {
    Thread(ThreadCommands),
    Config(ConfigCommands),
    Skill(SkillCommands),
    Exec(ExecCommand),
}

#[tokio::main]
async fn main() -> Result<()> {
    let cli = Cli::parse();
    
    match cli.command {
        Commands::Thread(cmd) => handle_thread(cmd).await,
        Commands::Config(cmd) => handle_config(cmd).await,
        Commands::Skill(cmd) => handle_skill(cmd).await,
        Commands::Exec(cmd) => handle_exec(cmd).await,
    }
}
```

### 主要コマンド (Codex)

| コマンド | 説明 |
|---------|------|
| `codex thread` | セッション管理 |
| `codex config` | 設定管理 |
| `codex skill` | スキル管理 |
| `codex exec` | コマンド実行 |
| `codex mcp` | MCP 管理 |

### 主要モジュール (Codex)

| モジュール | 説明 |
|-----------|------|
| `cli/src/main.rs` | エントリーポイント |
| `cli/src/commands/` | コマンド実装 |
| `cli/src/args.rs` | 引数解析 |

### 実装の違い

| 側面 | 教学例 | Codex 実際 |
|------|--------|-----------|
| ライブラリ | argparse | clap |
| 構造 | 単純関数 | サブコマンド列挙 |
| 非同期 | 同期 | async/await |
| 出力 | print | リッチ出力 |

### 参考資料

- `codex/codex-rs/cli/src/main.rs` - CLI エントリーポイント
- `codex/codex-rs/cli/src/app_cmd.rs` - コマンド実装

## 主要概念

1. **サブコマンド**: 機能別にコマンドをグループ化
2. **引数解析**: 型安全な引数処理
3. **進捗表示**: 長時間操作の進捗表示
4. **エラー処理**: 分かりやすいエラーメッセージ

## 変更内容

| コンポーネント | s08 | s09 |
|--------------|-----|-----|
| エントリー | ライブラリ | CLI |
| コマンド | 関数 | サブコマンド |
| インタラクション | API | CLI |
