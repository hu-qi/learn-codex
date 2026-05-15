"""
Tests for s06_context_compact.
"""

import pytest
from pathlib import Path


def test_s06_file_exists():
    """Test that s06_context_compact.py exists."""
    assert Path("agents/s06_context_compact.py").exists()


def test_micro_compact_function():
    """Test that micro_compact function exists."""
    content = Path("agents/s06_context_compact.py").read_text()
    assert "def micro_compact" in content


def test_auto_compact_function():
    """Test that auto_compact function exists."""
    content = Path("agents/s06_context_compact.py").read_text()
    assert "def auto_compact" in content


def test_compact_tool():
    """Test that compact tool is defined."""
    content = Path("agents/s06_context_compact.py").read_text()
    assert '"compact"' in content or "'compact'" in content


def test_threshold_defined():
    """Test that threshold is defined."""
    content = Path("agents/s06_context_compact.py").read_text()
    assert "THRESHOLD" in content


def test_transcript_directory():
    """Test that transcript directory is defined."""
    content = Path("agents/s06_context_compact.py").read_text()
    assert "TRANSCRIPT_DIR" in content or ".transcripts" in content


def test_token_estimation():
    """Test that token estimation function exists."""
    content = Path("agents/s06_context_compact.py").read_text()
    assert "estimate_tokens" in content


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
