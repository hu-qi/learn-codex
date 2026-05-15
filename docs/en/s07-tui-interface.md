# s07 - TUI Interface

> Terminal User Interface for interactive development.

## Problem

Command-line interaction is not intuitive enough. A richer terminal interface is needed to display code, diffs, progress, and other information.

## Solution

Use a Terminal User Interface (TUI) to provide a rich interactive experience:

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

## Codex Implementation Comparison

**Codex Source Path**: `codex/codex-rs/tui/`

### Codex Actual Implementation

Codex uses the **ratatui** library to build TUI:

```rust
// codex-rs/tui/src/app.rs (simplified)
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

### Key Modules (Codex)

| Module | File | Description |
|--------|------|-------------|
| App | `app.rs` | Main application state |
| ChatWidget | `chatwidget.rs` | Chat interface |
| Footer | `bottom_pane/footer.rs` | Footer bar |
| ChatComposer | `bottom_pane/chat_composer.rs` | Input box |

### Codex TUI Features

| Feature | Description |
|---------|-------------|
| Syntax highlighting | Code block highlighting |
| Diff view | Display file changes |
| Progress indicator | Real-time execution progress |
| Multi-panel | Split-screen display |

### Styling Convention (from AGENTS.md)

```rust
// Using ratatui Stylize trait
let styled = "text".red().bold();
let line = vec!["└ ".into(), "M".red(), " file.rs".dim()];
```

### Implementation Differences

| Aspect | Teaching Example | Codex Actual |
|--------|-----------------|--------------|
| Library | Python rich | Rust ratatui |
| Architecture | Simple loop | Event-driven |
| Layout | Single | Multi-panel |
| Performance | General | High performance |

### Further Reading

- `codex/codex-rs/tui/src/app.rs` - Main application
- `codex/codex-rs/tui/src/chatwidget.rs` - Chat component
- `codex/codex-rs/tui/styles.md` - Style conventions

## Key Concepts

1. **Component-based**: TUI consists of multiple reusable components
2. **Event-driven**: Responds to keyboard and state change events
3. **Real-time updates**: Incremental rendering for performance
4. **Responsive layout**: Automatically adjusts to terminal size

## Changes

| Component | s06 | s07 |
|-----------|-----|-----|
| Interface | None | TUI |
| Interaction | Command line | Rich terminal |
| Components | None | Multi-component |
