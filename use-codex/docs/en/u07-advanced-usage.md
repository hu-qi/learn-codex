# u07 - Advanced Usage

> Deep AGENTS.md customization, Prompt engineering, and performance tuning.

## Problem

How to deeply customize Codex behavior, optimize Prompt quality, and execution performance?

## Solution

Advanced AGENTS.md authoring + Prompt engineering techniques + performance tuning configuration.

## Practical Steps

### Step 1: Customize System Prompt

Customize Agent behavior in AGENTS.md:

```markdown
# Project: Data Pipeline

## System Instructions
- Always use type hints for all Python functions
- Prefer functional style over OOP for data transformations
- Use polars instead of pandas for DataFrame operations
- Log all external API calls with timing information

## Forbidden Actions
- Do not use eval() or exec()
- Do not modify files outside src/ directory
- Do not create __pycache__ directories
```

### Step 2: Optimize Context Management

```bash
# Create .codexignore to exclude irrelevant files
cat > .codexignore << 'EOF'
*.log
*.pyc
node_modules/
dist/
.git/
EOF
```

```toml
# Configure context compaction threshold
[context]
compact_threshold = 50000
```

### Step 3: Configure Model Selection

```toml
# Use different models for different tasks
[model]
name = "o3-mini"

[model.reasoning]
effort = "high"  # high/medium/low
```

### Step 4: Parallel Task Workflow

```bash
# Run Codex in parallel across multiple directories
codex --cwd src/api "Add OpenAPI documentation" &
codex --cwd src/models "Add Pydantic v2 models" &
codex --cwd tests "Update integration tests" &
wait
```

### Prompt Engineering Tips

1. **Context Anchoring**: "Rewrite following the style of src/auth/handlers.py"
2. **Step-by-step Execution**: "Define interfaces first, then implement, then write tests"
3. **Example-driven**: "Create new component following the pattern of existing_pattern.ts"
4. **Clear Constraints**: "Only modify the auth module, do not touch other files"

## Cross References

- → [s11 - Execution Policy](/en/s11): Fine-grained execution policy control
- → [s08 - Configuration](/en/s08): Performance tuning parameters in the configuration system
- → [s06 - Context Compact](/en/s06): Context compaction for long conversations
