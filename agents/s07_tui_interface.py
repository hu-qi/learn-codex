#!/usr/bin/env python3
"""
s07_tui_interface.py - Terminal User Interface

Provides rich terminal interaction using the rich library:
- Syntax-highlighted code display
- Diff visualization
- Progress indicators
- Multi-panel layout

Codex Reference: codex/codex-rs/tui/
- app.rs: Main application state
- chatwidget.rs: Chat interface component
- bottom_pane/: Footer and input components
"""

import os
from dataclasses import dataclass
from typing import Optional, Callable
from enum import Enum

try:
    from rich.console import Console
    from rich.panel import Panel
    from rich.layout import Layout
    from rich.live import Live
    from rich.syntax import Syntax
    from rich.progress import Progress, SpinnerColumn, TextColumn
    from rich.table import Table
    RICH_AVAILABLE = True
except ImportError:
    RICH_AVAILABLE = False


class EventType(Enum):
    KEY_PRESS = "key_press"
    MESSAGE = "message"
    TOOL_CALL = "tool_call"
    QUIT = "quit"


@dataclass
class Event:
    type: EventType
    data: Optional[dict] = None


@dataclass
class Message:
    role: str
    content: str
    status: str = "complete"  # pending, complete, error


class TUIComponent:
    def __init__(self):
        self.visible = True
    
    def render(self, console: Console) -> None:
        raise NotImplementedError


class ChatWidget(TUIComponent):
    def __init__(self):
        super().__init__()
        self.messages: list[Message] = []
    
    def add_message(self, role: str, content: str, status: str = "complete"):
        self.messages.append(Message(role, content, status))
    
    def render(self, console: Console) -> None:
        if not RICH_AVAILABLE:
            for msg in self.messages:
                prefix = ">" if msg.role == "user" else "<"
                print(f"{prefix} {msg.content[:100]}")
            return
        
        for msg in self.messages:
            if msg.role == "user":
                console.print(f"[bold cyan]>[/] {msg.content}")
            else:
                status_icon = "✓" if msg.status == "complete" else "•"
                console.print(f"[dim]{status_icon}[/] {msg.content[:200]}")


class Footer(TUIComponent):
    SHORTCUTS = {
        "S": "Send",
        "C": "Clear",
        "H": "History",
        "Q": "Quit"
    }
    
    def render(self, console: Console) -> None:
        if not RICH_AVAILABLE:
            print("[S]end [C]lear [H]istory [Q]uit")
            return
        
        items = [f"[{k}] {v}" for k, v in self.SHORTCUTS.items()]
        console.print(Panel("  ".join(items), style="dim"))


class InputBox(TUIComponent):
    def __init__(self):
        super().__init__()
        self.buffer = ""
        self.cursor_pos = 0
    
    def handle_key(self, key: str) -> Optional[str]:
        if key == "\r":
            result = self.buffer
            self.buffer = ""
            return result
        elif key == "\x7f":
            self.buffer = self.buffer[:-1]
        elif len(key) == 1:
            self.buffer += key
        return None
    
    def render(self, console: Console) -> None:
        prompt = f"\033[36m> \033[0m{self.buffer}"
        print(prompt, end="", flush=True)


class App:
    def __init__(self):
        self.console = Console() if RICH_AVAILABLE else None
        self.chat_widget = ChatWidget()
        self.footer = Footer()
        self.input_box = InputBox()
        self.should_quit = False
        self.status = "ready"
    
    def ui(self):
        if not RICH_AVAILABLE:
            print("\n" + "=" * 50)
            self.chat_widget.render(self.console)
            print("=" * 50)
            self.footer.render(self.console)
            return
        
        layout = Layout()
        layout.split(
            Layout(name="body", ratio=1),
            Layout(name="footer", size=3)
        )
        
        self.console.clear()
        self.chat_widget.render(self.console)
        self.footer.render(self.console)
    
    def handle_input(self, key: str):
        if key.lower() == "q":
            self.should_quit = True
        elif key.lower() == "c":
            self.chat_widget.messages.clear()
        else:
            text = self.input_box.handle_key(key)
            if text:
                self.chat_widget.add_message("user", text)
                return text
        return None
    
    def run(self, on_input: Callable[[str], None] = None):
        print("s07 TUI Interface")
        print("Commands: [S]end [C]lear [H]istory [Q]uit")
        print("-" * 40)
        
        import sys
        import tty
        import termios
        
        fd = sys.stdin.fileno()
        old_settings = termios.tcgetattr(fd)
        
        try:
            tty.setraw(sys.stdin.fileno())
            while not self.should_quit:
                self.ui()
                self.input_box.render(self.console)
                
                ch = sys.stdin.read(1)
                if ch == "\x03":
                    break
                
                text = self.handle_input(ch)
                if text and on_input:
                    result = on_input(text)
                    if result:
                        self.chat_widget.add_message("assistant", result)
        finally:
            termios.tcsetattr(fd, termios.TCSADRAIN, old_settings)
    
    def show_code(self, code: str, language: str = "python"):
        if RICH_AVAILABLE:
            syntax = Syntax(code, language, theme="monokai", line_numbers=True)
            self.console.print(syntax)
        else:
            print(f"\n```{language}")
            print(code)
            print("```\n")
    
    def show_progress(self, description: str, total: int = 100):
        if RICH_AVAILABLE:
            return Progress(
                SpinnerColumn(),
                TextColumn("[progress.description]{task.description}"),
                console=self.console
            )
        return None


if __name__ == "__main__":
    app = App()
    app.chat_widget.add_message("system", "Welcome to Codex TUI")
    
    def handle_input(text: str) -> str:
        if text == "test":
            app.show_code('print("Hello, World!")', "python")
            return "Code shown"
        return f"Echo: {text}"
    
    app.run(on_input=handle_input)
