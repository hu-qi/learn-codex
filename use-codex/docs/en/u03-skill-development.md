# u03 - Skill Development

> Write SKILL.md to automate repetitive coding tasks.

## Problem

How to encapsulate repetitive coding tasks as Codex Skills for one-trigger automatic execution?

## Solution

Use SKILL.md to define skills, containing YAML frontmatter (metadata) and Markdown body (execution instructions). Codex loads skills through a two-phase injection mechanism.

### SKILL.md Format

```markdown
---
name: skill-name
description: One-line description
trigger: "keyword1|keyword2"
tools: [read, bash, write]
---

# Skill Instructions

When this skill is triggered, do the following:
1. Step one
2. Step two
```

## Practical Steps

### Step 1: Create Skill Directory

```bash
mkdir -p .codex/skills
```

### Step 2: Write a Code Review Skill

```markdown
---
name: code-review
description: Review code for quality and security issues
trigger: "review|audit|代码审查"
tools: [read, bash, write]
---

# Code Review Skill

When reviewing code, follow this checklist:

## Security
- Check for SQL injection vulnerabilities
- Verify input validation on all endpoints
- Ensure no hardcoded secrets or API keys

## Quality
- Verify error handling is comprehensive
- Check for proper type annotations
- Ensure functions follow single responsibility

## Output Format
Provide a structured review with:
- Severity level (critical/warning/info)
- File and line number
- Recommended fix
```

### Step 3: Write a Test Generation Skill

```markdown
---
name: test-gen
description: Generate unit tests for specified code
trigger: "生成测试|test generation|write tests"
tools: [read, bash, write]
---

# Test Generation Skill

When generating tests:

1. Read the target source file
2. Identify all public functions and classes
3. For each function, generate test cases covering:
   - Happy path with valid inputs
   - Edge cases (empty, None, boundary values)
   - Error cases with invalid inputs
4. Use pytest fixtures for shared setup
5. Add descriptive test names following `test_<function>_<scenario>` pattern
```

### Step 4: Test Skill Triggering

```bash
# Trigger the code-review skill
codex "review this code for security issues"

# Trigger the test-gen skill
codex "生成测试 for src/calculator.py"
```

### Step 5: Debug Untriggered Skills

Common causes:
- Skill file is not in the `.codex/skills/` directory
- `trigger` keywords don't match user input
- YAML frontmatter format errors

### Best Practices

1. **Keep Skills focused on single responsibility** - One Skill does one thing
2. **Provide clear trigger keywords** - Use common verbs and nouns
3. **Include output format specifications** - Make results predictable
4. **Iteratively refine instructions** - Write simple versions first, then enhance
5. **Add anti-pattern warnings** - Tell the Agent what not to do

### Anti-Pattern Examples

❌ **Overly generic**: trigger: ".*" (matches all input, interferes with normal conversation)
❌ **Excessively long instructions**: Skill body exceeds 2000 words (consumes too much context)
❌ **External state dependency**: Assumes specific files exist (should use tools to check)

## Cross References

- → [s03 - TodoWrite](/en/s03): TodoWrite is an example of a built-in Skill implementation
- → [s05 - Skill Loading](/en/s05): Detailed explanation of the two-phase injection mechanism
