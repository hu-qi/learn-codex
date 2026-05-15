"""
Tests for s05_skill_loading.
"""

import pytest
from pathlib import Path


def test_s05_file_exists():
    """Test that s05_skill_loading.py exists."""
    assert Path("agents/s05_skill_loading.py").exists()


def test_skill_loader_class():
    """Test that SkillLoader class exists."""
    content = Path("agents/s05_skill_loading.py").read_text()
    assert "class SkillLoader" in content


def test_load_skill_handler():
    """Test that load_skill handler is defined."""
    content = Path("agents/s05_skill_loading.py").read_text()
    assert '"load_skill"' in content or "'load_skill'" in content


def test_frontmatter_parsing():
    """Test that frontmatter parsing exists."""
    content = Path("agents/s05_skill_loading.py").read_text()
    assert "parse_frontmatter" in content or "frontmatter" in content


def test_skills_directory():
    """Test that skills directory reference exists."""
    content = Path("agents/s05_skill_loading.py").read_text()
    assert "SKILLS_DIR" in content or "skills" in content


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
