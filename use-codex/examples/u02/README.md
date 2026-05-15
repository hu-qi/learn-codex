# u02 - Core Workflows Examples

This directory contains configuration examples for Codex core workflows.

## Interactive Mode (Default)

```bash
# Start an interactive session
codex "Help me refactor this function"

# Interactive with specific model
codex --model gpt-4o "Explain this codebase"
```

## Batch Mode

```bash
# Single command execution
codex --approval-mode auto-edit "Add type hints to all Python files"

# Pipe input
echo "Fix the linting errors" | codex
```

## CI/CD Mode

```bash
# Full-auto for CI pipelines (ensure sandbox is enabled)
codex --approval-mode full-auto "Run tests and fix any failures"
```
