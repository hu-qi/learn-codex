"""
Tests for s07_tui_interface.
"""

import sys
import pytest
from pathlib import Path


def test_s07_file_exists():
    assert Path("agents/s07_tui_interface.py").exists()


def test_app_structure():
    content = Path("agents/s07_tui_interface.py").read_text()
    assert "class App" in content
    assert "class ChatWidget" in content
    assert "class Footer" in content
    assert "class InputBox" in content
    assert "should_quit" in content
    assert "handle_input" in content


def test_tui_component_base():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s07_tui_interface import TUIComponent, EventType
    
    assert hasattr(TUIComponent, 'render')
    assert EventType.KEY_PRESS.value == "key_press"
    assert EventType.QUIT.value == "quit"


def test_chat_widget():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s07_tui_interface import ChatWidget
    
    widget = ChatWidget()
    assert widget.messages == []
    
    widget.add_message("user", "Hello")
    assert len(widget.messages) == 1
    assert widget.messages[0].role == "user"
    assert widget.messages[0].content == "Hello"


def test_footer_shortcuts():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s07_tui_interface import Footer
    
    footer = Footer()
    assert "S" in Footer.SHORTCUTS
    assert "Q" in Footer.SHORTCUTS
    assert Footer.SHORTCUTS["S"] == "Send"
    assert Footer.SHORTCUTS["Q"] == "Quit"


def test_input_box():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s07_tui_interface import InputBox
    
    box = InputBox()
    assert box.buffer == ""
    
    result = box.handle_key("a")
    assert result is None
    assert box.buffer == "a"
    
    result = box.handle_key("b")
    assert result is None
    assert box.buffer == "ab"
    
    result = box.handle_key("\r")
    assert result == "ab"
    assert box.buffer == ""


def test_app_handle_input():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s07_tui_interface import App
    
    app = App()
    result = app.handle_input("q")
    assert app.should_quit is True


def test_show_code():
    sys.path.insert(0, str(Path(__file__).parent.parent / "agents"))
    from s07_tui_interface import App
    
    app = App()
    app.show_code('print("hello")', "python")


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
