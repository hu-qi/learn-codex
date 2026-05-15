# u01 - Codex Getting Started Guide

> Install, configure, and run Codex CLI for the first time.

## Problem

How to install and configure the OpenAI Codex CLI locally and complete the first AI-assisted coding experience?

## Solution

Three-step quick start: Install CLI → Configure API Key → Run first command.

Codex CLI is the official command-line coding agent tool from OpenAI, enabling AI-assisted programming through terminal interaction. It uses the Agent Loop architecture (see → s01), automatically invoking tools to complete tasks in each conversation.

## Practical Steps

### Step 1: Install Codex CLI

```bash
# macOS / Linux
npm install -g @openai/codex

# Verify installation
codex --version
```

> **Prerequisites**: Node.js >= 18, npm >= 9

### Step 2: Configure API Key

```bash
# Set environment variable (recommended)
export OPENAI_API_KEY="sk-your-api-key-here"

# Or create a configuration file
mkdir -p ~/.codex
cat > ~/.codex/config.toml << 'EOF'
[model]
name = "o3-mini"
EOF
```

> ⚠️ **Security Tip**: Never commit your API Key to version control. Use `.env` files or environment variables for management.

### Step 3: First Run

```bash
# Enter your project directory
cd my-project

# Start Codex
codex "Create a README.md file"

# Or use pipe input
echo "Explain this project's architecture" | codex
```

### Step 4: Choose Execution Mode

```bash
# Suggest mode (default, safest) - asks for confirmation before each tool call
codex --approval-mode suggest "Modify the configuration file"

# Auto-edit mode - auto-approves file edits, commands require confirmation
codex --approval-mode auto-edit "Add error handling"

# Full-auto mode (⚠️ high risk) - auto-approves all operations
codex --approval-mode full-auto "Refactor the entire module"
```

> ⚠️ **Security Warning**: `full-auto` mode automatically executes all commands, including potentially destructive operations. Only recommended in trusted environments.

### Environment Diagnostics

| Issue | Check Command | Solution |
|-------|--------------|----------|
| Node.js not installed | `node --version` | Install Node.js >= 18 |
| Invalid API Key | `echo $OPENAI_API_KEY` | Verify Key starts with `sk-` |
| Network connection failed | `curl api.openai.com` | Check proxy settings |

## Cross References

- → [s01 - Agent Loop](/en/s01): Understand the Agent Loop architecture underlying Codex
- → [s08 - Configuration](/en/s08): Deep dive into config.toml's multi-layer configuration mechanism
