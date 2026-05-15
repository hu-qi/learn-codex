# u04 - Configuration & Security

> Securely configure Codex execution policies and sandbox mechanisms.

## Problem

How to safely configure Codex execution policies, balancing efficiency and security?

## Solution

Three execution policies + sandbox mechanism + security best practices:

| Policy | Auto-Approved | Requires Confirmation | Use Case |
|--------|--------------|----------------------|----------|
| `suggest` | None | All operations | First-time use, sensitive projects |
| `auto-edit` | File edits | Command execution | Daily development |
| `full-auto` | All operations | None | ⚠️ Trusted environments only |

## Practical Steps

### Step 1: Configure Execution Policy

```bash
# Edit user-level configuration
vim ~/.codex/config.toml
```

```toml
# suggest mode (default, safest)
[model]
name = "o3-mini"

[approval]
mode = "suggest"
```

### Step 2: Configure Sandbox

Codex uses OS-level sandbox isolation:
- **macOS**: Seatbelt (sandbox-exec)
- **Linux**: Landlock (filesystem isolation)

```toml
# Enable sandbox (recommended)
[sandbox]
enabled = true
```

> ⚠️ Disabling the sandbox allows Codex to execute arbitrary commands. Only consider this in fully trusted environments.

### Step 3: Write Project AGENTS.md

```markdown
# Project: My App

## Coding Standards
- Use TypeScript strict mode
- Follow ESLint configuration
- All functions must have type annotations

## Testing
- Write unit tests for all new functions
- Maintain > 80% test coverage
- Use pytest for Python, vitest for TypeScript

## Security
- Never commit API keys or secrets
- Use environment variables for configuration
- Review all generated code before accepting
```

### Step 4: Configuration Priority

```
Command-line arguments (highest)
    ↓
Environment variables
    ↓
Project config (.codex/config.toml)
    ↓
User config (~/.codex/config.toml)
    ↓
Defaults (lowest)
```

### Security Best Practices

1. **API Key Management**: Use environment variables, never commit to Git
2. **Policy Selection**: Default to `suggest`, switch to `auto-edit` once familiar
3. **Sensitive File Protection**: Explicitly prohibit access in AGENTS.md
4. **Keep Sandbox Enabled**: Do not disable unless in CI environments

## Cross References

- → [s08 - Configuration](/en/s08): Multi-layer configuration system internals
- → [s11 - Execution Policy](/en/s11): Execution policy and Guardian architecture design
