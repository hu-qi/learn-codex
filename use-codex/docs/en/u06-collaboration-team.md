# u06 - Collaboration & Team

> Multi-session management and team workflow configuration.

## Problem

How to efficiently use Codex for collaborative development within a team?

## Solution

Multi-session management + AGENTS.md team standards + code review workflow.

## Practical Steps

### Step 1: Session Management

```bash
# Codex automatically saves sessions to ~/.codex/threads/
# View historical sessions
ls ~/.codex/threads/

# Resume a previous session
codex --resume <thread-id>
```

### Step 2: Write Team AGENTS.md

```markdown
# Team Development Standards

## Code Review Process
- All PRs must be reviewed by at least one team member
- AI-generated code must be explicitly marked
- Security-sensitive changes require lead approval

## Coding Conventions
- Follow Google Style Guide for Python
- Use conventional commits (feat/fix/refactor/docs)
- Maximum function length: 50 lines

## Testing
- Every PR must include tests
- Integration tests for API endpoints
- Minimum 80% code coverage
```

### Step 3: Use Codex for PR Review

```bash
# Review Pull Request code changes
codex "Review this PR's code changes, checking: 1) security vulnerabilities 2) performance issues 3) code style"

# Generate change summary
codex "Generate a PR description for these changes, following conventional commits format"
```

### Step 4: Team Collaboration Best Practices

- Place a unified AGENTS.md in the project root
- Manage .codex/ configuration with version control
- Regularly update Skill library and share team Skills

## Cross References

- → [s06 - Context Compact](/en/s06): Long-session context compression strategy
- → [s10 - App Server](/en/s10): Multi-client architecture supporting team collaboration
