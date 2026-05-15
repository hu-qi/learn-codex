# TUI Interface Architecture

> Source: `codex/codex-rs/tui/`

## Overview

The TUI module provides a rich terminal user interface built with the ratatui library, featuring syntax highlighting, diff views, and multi-panel layouts.

## Module Structure

```
codex-rs/tui/src/
├── app.rs                     # Main application
├── chatwidget.rs              # Chat display widget
├── bottom_pane/
│   ├── footer.rs              # Footer bar
│   ├── chat_composer.rs       # Input composer
│   └── ...
├── styles.md                  # Styling conventions
├── lib.rs                     # Module exports
└── ...
```

## Key Components

### 1. App (`app.rs`)

Main application state and event loop:

```rust
pub struct App {
    pub chat_widget: ChatWidget,
    pub footer: Footer,
    pub should_quit: bool,
}

impl App {
    pub fn run(&mut self, terminal: &mut Terminal<CrosstermBackend<Stdout>>) -> Result<()> {
        loop {
            // Render UI
            terminal.draw(|f| self.ui(f))?;
            
            // Handle events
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
            .constraints([
                Constraint::Min(1),   // Chat area
                Constraint::Length(3), // Footer
            ])
            .split(f.size());
        
        self.chat_widget.render(f, chunks[0]);
        self.footer.render(f, chunks[1]);
    }
}
```

### 2. ChatWidget (`chatwidget.rs`)

Displays conversation messages with formatting:

```rust
pub struct ChatWidget {
    messages: Vec<ChatMessage>,
    scroll_offset: usize,
}

impl ChatWidget {
    fn render(&self, f: &mut Frame, area: Rect) {
        // Render messages with syntax highlighting
        // Handle scrolling
        // Show tool call results
    }
}
```

### 3. Footer (`bottom_pane/footer.rs`)

Status bar with shortcuts and mode indicators:

```rust
pub struct Footer {
    mode: InputMode,
    shortcuts: Vec<Shortcut>,
}

pub enum InputMode {
    Normal,
    Insert,
    Command,
}
```

### 4. ChatComposer (`bottom_pane/chat_composer.rs`)

Input field with completion and history:

```rust
pub struct ChatComposer {
    buffer: String,
    cursor_pos: usize,
    history: Vec<String>,
    history_index: usize,
}
```

## Rendering Pipeline

```
Event Loop
    |
    +-- terminal.draw()
    |       |
    |       +-- Layout computation
    |       |       |
    |       |       +-- Chat area (flexible)
    |       |       +-- Footer (fixed 3 lines)
    |       |
    |       +-- Component rendering
    |               |
    |               +-- ChatWidget::render()
    |               |       +-- Message formatting
    |               |       +-- Syntax highlighting
    |               |       +-- Diff display
    |               |
    |               +-- Footer::render()
    |                       +-- Shortcuts
    |                       +-- Mode indicator
    |
    +-- Event handling
            |
            +-- Key events
            +-- Resize events
            +-- Custom events
```

## Styling Conventions

From `styles.md`:

```rust
// Use ratatui Stylize trait
let styled = "text".red().bold();
let line = vec!["└ ".into(), "M".red(), " file.rs".dim()];

// Consistent color scheme
// - User input: cyan
// - Assistant: white
// - Tool calls: yellow
// - Errors: red
// - Success: green
```

## Course Mapping

| Course | TUI Concept | Source File |
|--------|------------|-------------|
| s07 | App event loop | `app.rs` |
| s07 | Chat display | `chatwidget.rs` |
| s07 | Layout system | `app.rs` (Layout) |
| s07 | Input handling | `chat_composer.rs` |

## Implementation Differences

| Aspect | Codex (Rust) | Teaching (Python) |
|--------|-------------|-------------------|
| Library | ratatui | rich |
| Backend | crossterm | stdout |
| Rendering | Frame buffer | Print statements |
| Events | tokio mpsc | stdin polling |
| Layout | Constraint-based | Print-based |
