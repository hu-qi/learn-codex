# s07 - TUI インターフェース

> インタラクティブ開発のためのターミナルユーザーインターフェース。

## 問題

コマンドラインの対話は直感的ではなく、コード、diff、進捗などの情報を表示するためのより豊かなターミナルインターフェースが必要です。

## 解決策

ターミナルユーザーインターフェース（TUI）を使用して豊かなインタラクティブ体験を提供します：

```text
+--------------------------------------------------+
|  Codex Agent                            [? help] |
+--------------------------------------------------+
|  > Create a simple HTTP server                   |
|                                                  |
|  ✓ Created server.py                            |
|  ✓ Added route handling                         |
|  • Testing...                                   |
|                                                  |
+--------------------------------------------------+
|  [S]end  [C]lear  [H]istory  [Q]uit             |
+--------------------------------------------------+
```

## Codex 実装比較

**Codex ソースパス**: `codex/codex-rs/tui/`

### Codex の実際の実装

Codexは**ratatui**ライブラリを使用してTUIを構築しています：

```rust
// codex-rs/tui/src/app.rs (簡略化)
pub struct App {
    pub chat_widget: ChatWidget,
    pub footer: Footer,
    pub should_quit: bool,
}

impl App {
    pub fn run(&mut self, terminal: &mut Terminal) -> Result<()> {
        loop {
            terminal.draw(|f| self.ui(f))?;
            
            if let Event::Key(key) = events::next()? {
                self.handle_input(key)?;
            }
            
            if self.should_quit {
                break;
            }
        }
        Ok(())
    }
    
    fn ui(&self, f: &mut Frame) {
        let chunks = Layout::default()
            .direction(Direction::Vertical)
            .constraints([Constraint::Min(1), Constraint::Length(3)])
            .split(f.size());
        
        self.chat_widget.render(f, chunks[0]);
        self.footer.render(f, chunks[1]);
    }
}
```

### 主要モジュール (Codex)

| モジュール | ファイル | 説明 |
|-----------|---------|------|
| App | `app.rs` | メインアプリケーション状態 |
| ChatWidget | `chatwidget.rs` | チャットインターフェース |
| Footer | `bottom_pane/footer.rs` | フッターバー |
| ChatComposer | `bottom_pane/chat_composer.rs` | 入力ボックス |

### Codex TUI 機能

| 機能 | 説明 |
|------|------|
| シンタックスハイライト | コードブロックのハイライト表示 |
| Diff ビュー | ファイル変更の表示 |
| 進捗インジケーター | リアルタイムの実行進捗 |
| マルチパネル | 分割画面表示 |

### スタイリング規約 (AGENTS.md より)

```rust
// ratatui Stylize trait を使用
let styled = "text".red().bold();
let line = vec!["└ ".into(), "M".red(), " file.rs".dim()];
```

### 実装の違い

| 側面 | 教学例 | Codex 実際 |
|------|--------|-----------|
| ライブラリ | Python rich | Rust ratatui |
| アーキテクチャ | 単純ループ | イベント駆動 |
| レイアウト | 単一 | マルチパネル |
| パフォーマンス | 一般 | 高性能 |

### 参考資料

- `codex/codex-rs/tui/src/app.rs` - メインアプリケーション
- `codex/codex-rs/tui/src/chatwidget.rs` - チャットコンポーネント
- `codex/codex-rs/tui/styles.md` - スタイル規約

## 主要概念

1. **コンポーネントベース**: TUIは複数の再利用可能なコンポーネントで構成
2. **イベント駆動**: キーボードと状態変化イベントに応答
3. **リアルタイム更新**: パフォーマンス向上のための増分レンダリング
4. **レスポンシブレイアウト**: ターミナルサイズに自動調整

## 変更内容

| コンポーネント | s06 | s07 |
|--------------|-----|-----|
| インターフェース | なし | TUI |
| インタラクション | コマンドライン | リッチターミナル |
| コンポーネント | なし | マルチコンポーネント |
