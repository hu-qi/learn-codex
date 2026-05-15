# u02 - Core Workflows

> Use Codex for code generation, modification, debugging, and testing.

## Problem

How to efficiently use Codex for the four core workflows of daily coding tasks?

## Solution

The four core workflows cover 80% of daily usage scenarios:

1. **Code Generation** - Generate code from natural language descriptions
2. **Code Modification** - Precisely modify existing code
3. **Debugging** - Locate and fix bugs
4. **Test Generation** - Automatically write unit tests

## Practical Steps

### Workflow 1: Code Generation

```bash
# Generate a new module
codex "Create a Python logging utility module supporting file and console output, using the logging standard library"

# Generate API routes
codex "Add /users route to FastAPI app with CRUD operations and Pydantic models"

# Generate configuration files
codex "Create Docker Compose config with web, redis, and postgres services"
```

**Prompt Optimization Tips**:
- Specify tech stack: `"Using TypeScript + Express, create..."`
- Specify pattern: `"Following the Repository pattern, create..."`
- Specify constraints: `"Without third-party dependencies, create..."`

### Workflow 2: Code Modification

```bash
# Add functionality
codex "Add a password reset method to UserService that sends email notification"

# Refactor code
codex "Extract the calculate_total method from the Cart class into a standalone PriceCalculator"

# Fix issues
codex "Fix the datetime serialization timezone issue in utils.py"
```

### Workflow 3: Debugging

```bash
# Analyze errors
codex "Running pytest found 3 test failures, help me analyze the causes and fix them"

# Performance investigation
codex "This API endpoint response time exceeds 2 seconds, help me locate the performance bottleneck"

# Code review
codex "Review code in src/auth/ directory for security vulnerabilities"
```

### Workflow 4: Test Generation

```bash
# Generate unit tests
codex "Generate comprehensive pytest unit tests for Calculator class, covering all public methods"

# Generate integration tests
codex "Generate integration tests for /api/users endpoint using httpx and pytest-asyncio"

# Add boundary tests
codex "Add boundary case tests for the validate_email function"
```

### Iterative Correction Tips

When Codex output doesn't meet expectations:
1. **Be specific**: "This function doesn't handle empty lists, please add that"
2. **Provide examples**: "Rewrite following the style of existing_handler.py"
3. **Decompose**: "Implement only the data models first, skip business logic for now"

## Cross References

- → [s01 - Agent Loop](/en/s01): Workflows are driven by the Agent Loop
- → [s02 - Tool System](/en/s02): Codex uses the Tool System to execute operations
