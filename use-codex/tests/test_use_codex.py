"""
Tests for use-codex: document structure, cross-references, config examples, and security.
"""

import json
import pytest
from pathlib import Path

USE_CODEX_DIR = Path(__file__).parent.parent
DOCS_DIR = USE_CODEX_DIR / "docs"
EXAMPLES_DIR = USE_CODEX_DIR / "examples"
CROSS_REF_FILE = USE_CODEX_DIR / "cross-ref" / "mappings.json"

COURSES = ["u01", "u02", "u03", "u04", "u05", "u06", "u07", "u08", "u09"]
LOCALES = ["zh", "en", "ja"]
REQUIRED_SECTIONS = {
    "zh": ["## 问题", "## 解决方案", "## 实操步骤", "## 交叉引用"],
    "en": ["## Problem", "## Solution", "## Practical Steps", "## Cross References"],
    "ja": ["## 問題", "## 解決策", "## 実践手順", "## 相互参照"],
}


class TestDocumentStructure:
    def test_all_courses_have_all_locales(self):
        for course in COURSES:
            for locale in LOCALES:
                locale_dir = DOCS_DIR / locale
                files = list(locale_dir.glob(f"{course}-*.md"))
                assert len(files) == 1, f"Missing {locale} doc for {course}"

    def test_four_section_structure(self):
        for course in COURSES:
            for locale in LOCALES:
                locale_dir = DOCS_DIR / locale
                files = list(locale_dir.glob(f"{course}-*.md"))
                content = files[0].read_text()
                for section in REQUIRED_SECTIONS[locale]:
                    assert section in content, f"Missing '{section}' in {files[0].name}"

    def test_commands_in_code_blocks(self):
        zh_dir = DOCS_DIR / "zh"
        for course in COURSES:
            files = list(zh_dir.glob(f"{course}-*.md"))
            content = files[0].read_text()
            has_code_block = "```bash" in content or "```toml" in content or "```" in content
            has_table_or_list = "|" in content or "1." in content or "- " in content
            assert has_code_block or has_table_or_list, f"{files[0].name} has no code blocks, tables, or lists"

    def test_total_document_count(self):
        count = 0
        for locale in LOCALES:
            locale_dir = DOCS_DIR / locale
            count += len(list(locale_dir.glob("u*.md")))
        assert count == len(COURSES) * len(LOCALES), f"Expected {len(COURSES) * len(LOCALES)} docs, got {count}"


class TestCrossReferences:
    def test_mappings_file_exists(self):
        assert CROSS_REF_FILE.exists()

    def test_mappings_cover_all_courses(self):
        data = json.loads(CROSS_REF_FILE.read_text())
        for course in COURSES:
            assert course in data["mappings"], f"Missing mapping for {course}"

    def test_refs_point_to_valid_learn_courses(self):
        learn_courses = [f"s{i:02d}" for i in range(1, 13)]
        data = json.loads(CROSS_REF_FILE.read_text())
        for course_id, mapping in data["mappings"].items():
            for ref in mapping["refs"]:
                assert ref["learn_course"] in learn_courses, \
                    f"Invalid learn_course {ref['learn_course']} in {course_id}"


class TestConfigExamples:
    def test_u01_config_exists(self):
        assert (EXAMPLES_DIR / "u01" / "config.toml").exists()

    def test_u04_configs_exist(self):
        for name in ["config-suggest.toml", "config-auto-edit.toml", "config-full-auto.toml", "AGENTS.md"]:
            assert (EXAMPLES_DIR / "u04" / name).exists(), f"Missing {name}"

    def test_u04_full_auto_has_warning(self):
        content = (EXAMPLES_DIR / "u04" / "config-full-auto.toml").read_text()
        assert "WARNING" in content or "⚠️" in content or "High Risk" in content

    def test_u05_mcp_configs_exist(self):
        for name in ["mcp-github.json", "mcp-slack.json"]:
            assert (EXAMPLES_DIR / "u05" / name).exists()

    def test_u05_mcp_json_valid(self):
        for name in ["mcp-github.json", "mcp-slack.json"]:
            data = json.loads((EXAMPLES_DIR / "u05" / name).read_text())
            assert "name" in data
            assert "command" in data


class TestSkillTemplates:
    def test_skill_templates_exist(self):
        for skill_name in ["skill-code-review", "skill-test-gen", "skill-doc-writer"]:
            skill_file = EXAMPLES_DIR / "u03" / skill_name / "SKILL.md"
            assert skill_file.exists(), f"Missing {skill_name}"

    def test_skill_has_frontmatter(self):
        for skill_name in ["skill-code-review", "skill-test-gen", "skill-doc-writer"]:
            content = (EXAMPLES_DIR / "u03" / skill_name / "SKILL.md").read_text()
            assert content.startswith("---"), f"{skill_name} missing YAML frontmatter"
            assert "name:" in content, f"{skill_name} missing name field"
            assert "trigger:" in content, f"{skill_name} missing trigger field"


class TestSecurity:
    def test_no_hardcoded_api_keys(self):
        for f in EXAMPLES_DIR.rglob("*"):
            if f.is_file() and not f.name.startswith("."):
                content = f.read_text(errors="ignore")
                assert "sk-proj-" not in content, f"Hardcoded API key in {f}"
                assert "sk-actual" not in content, f"Hardcoded API key in {f}"

    def test_env_example_uses_placeholder(self):
        env_file = USE_CODEX_DIR / ".env.example"
        if env_file.exists():
            content = env_file.read_text()
            assert "sk-your-api-key" in content or "placeholder" in content.lower()

    def test_full_auto_config_has_sandbox(self):
        content = (EXAMPLES_DIR / "u04" / "config-full-auto.toml").read_text()
        assert "enabled = true" in content, "Sandbox should be enabled even in full-auto"


class TestTemplates:
    def test_config_template_exists(self):
        assert (USE_CODEX_DIR / "templates" / "config" / "config.toml.template").exists()

    def test_agents_template_exists(self):
        assert (USE_CODEX_DIR / "templates" / "config" / "AGENTS.md.template").exists()

    def test_mcp_template_exists(self):
        assert (USE_CODEX_DIR / "templates" / "mcp" / "mcp-server.json.template").exists()

    def test_skill_templates_in_templates_dir(self):
        templates_dir = USE_CODEX_DIR / "templates" / "skills"
        assert (templates_dir / "skill-code-review" / "SKILL.md").exists()
        assert (templates_dir / "skill-test-gen" / "SKILL.md").exists()
        assert (templates_dir / "skill-doc-writer" / "SKILL.md").exists()


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
