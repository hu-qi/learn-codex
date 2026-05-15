---
name: doc-writer
description: Write documentation for code
trigger: "编写文档|write documentation|document this"
tools: [read, write]
---

# Documentation Writer Skill

When writing documentation:

1. Read the target source files
2. Extract public API surface (functions, classes, methods)
3. For each public item, document:
   - Purpose and behavior
   - Parameters with types and descriptions
   - Return value and type
   - Usage example
4. Follow the project's existing documentation style
5. Include type annotations in examples
