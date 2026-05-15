# s07 - TUI Interface

> Terminal User Interface for interactive development.

## 问题

命令行交互不够直观，需要更丰富的终端界面来展示代码、diff、进度等信息。

## 解决方案

使用 Terminal User Interface (TUI) 提供丰富的交互体验：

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

## Codex 实现对比

**Codex 源码路径**: `codex/codex-rs/tui/`

### Codex 实际实现

Codex 使用 **ratatui** 库构建 TUI：

```rust
// codex-rs/tui/src/app.rs (简化)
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

### 关键模块 (Codex)

| 模块 | 文件 | 说明 |
|------|------|------|
| App | `app.rs` | 主应用状态 |
| ChatWidget | `chatwidget.rs` | 聊天界面 |
| Footer | `bottom_pane/footer.rs` | 底部栏 |
| ChatComposer | `bottom_pane/chat_composer.rs` | 输入框 |

### Codex TUI 特性

| 特性 | 说明 |
|------|------|
| 语法高亮 | 代码块高亮显示 |
| Diff 视图 | 显示文件变更 |
| 进度指示 | 实时显示执行进度 |
| 多面板 | 分屏显示不同内容 |

### Styling 规范 (from AGENTS.md)

```rust
// 使用 ratatui Stylize trait
let styled = "text".red().bold();
let line = vec!["└ ".into(), "M".red(), " file.rs".dim()];
```

### 实现差异

| 方面 | 教学示例 | Codex 实际 |
|------|---------|-----------|
| 库 | Python rich | Rust ratatui |
| 架构 | 简单循环 | 事件驱动 |
| 布局 | 单一 | 多面板 |
| 性能 | 一般 | 高性能 |

### 深入阅读

- `codex/codex-rs/tui/src/app.rs` - 主应用
- `codex/codex-rs/tui/src/chatwidget.rs` - 聊天组件
- `codex/codex-rs/tui/styles.md` - 样式规范

## 核心概念

1. **组件化**: TUI 由多个可复用组件组成
2. **事件驱动**: 响应键盘和状态变化事件
3. **实时更新**: 增量渲染提高性能
4. **响应式布局**: 根据终端大小自动调整

## 变更内容

| 组件 | s06 | s07 |
|------|-----|-----|
| 界面 | 无 | TUI |
| 交互 | 命令行 | 富终端 |
| 组件 | 无 | 多组件 |
