# u08 - Real-World Projects

> Three progressive real-world examples, from simple to advanced.

## Problem

How to efficiently use Codex in real projects, from creation to deployment?

## Solution

Three progressive real-world examples:
1. **hello-codex** (Beginner): Minimal Python project
2. **todo-app** (Intermediate): Next.js full-stack application
3. **rest-api** (Advanced): FastAPI backend service

## Practical Steps

### Example 1: hello-codex (Beginner)

```bash
# 1. Create project
mkdir hello-codex && cd hello-codex
git init

# 2. Use Codex to generate initial code
codex "Create a Python CLI tool that accepts a name argument and prints a greeting, using argparse"

# 3. Add tests
codex "Generate pytest unit tests for main.py"

# 4. Complete the project
codex "Add README.md, .gitignore, and requirements.txt"
```

### Example 2: todo-app (Intermediate)

```bash
# 1. Initialize Next.js project
npx create-next-app@latest todo-app --typescript --tailwind
cd todo-app

# 2. Develop incrementally with Codex
codex "Create Todo data model (TypeScript interface + Zod schema)"
codex "Create TodoList component that displays a list of todo items"
codex "Add functionality to add and delete Todos"
codex "Persist Todo data using localStorage"

# 3. Test and review
codex "Generate Vitest unit tests for the TodoList component"
codex "Review all code, check type safety"
```

### Example 3: rest-api (Advanced)

```bash
# 1. Create FastAPI project skeleton
codex "Create a FastAPI project with: project structure, pyproject.toml, Dockerfile"

# 2. Develop core functionality
codex "Implement User model (SQLModel), CRUD routes, Pydantic schema"
codex "Add JWT authentication middleware"
codex "Implement pagination and filtering"

# 3. End-to-end verification
codex "Generate a complete pytest test suite including auth, CRUD, error handling"
codex "Add OpenAPI documentation and health check endpoint"
```

## Cross References

- → [s01 - Agent Loop](/en/s01): Agent Loop driving the complete development workflow
- → [s02 - Tool System](/en/s02): Tool system in production applications
- → [s12 - Advanced Features](/en/s12): Thread storage and memory system
