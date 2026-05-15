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
