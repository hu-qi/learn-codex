# u07 - 高级用法

> AGENTS.md 深度定制、Prompt 工程和性能调优。

## 问题

如何深度定制 Codex 的行为，优化 Prompt 质量和执行性能？

## 解决方案

AGENTS.md 高级编写 + Prompt 工程技巧 + 性能调优配置。

## 实操步骤

### 步骤 1: 定制 System Prompt

在 AGENTS.md 中定制 Agent 的行为：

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

### 步骤 2: 优化上下文管理

```bash
# 创建 .codexignore 排除无关文件
cat > .codexignore << 'EOF'
*.log
*.pyc
node_modules/
dist/
.git/
EOF
```

```toml
# 配置上下文压缩阈值
[context]
compact_threshold = 50000
```

### 步骤 3: 配置模型选择

```toml
# 不同任务使用不同模型
[model]
name = "o3-mini"

[model.reasoning]
effort = "high"  # high/medium/low
```

### 步骤 4: 并行任务工作流

```bash
# 在多个目录并行运行 Codex
codex --cwd src/api "添加 OpenAPI 文档" &
codex --cwd src/models "添加 Pydantic v2 模型" &
codex --cwd tests "更新集成测试" &
wait
```

### Prompt 工程技巧

1. **上下文锚定**: "参照 src/auth/handlers.py 的风格重写"
2. **分步骤执行**: "先定义接口，再实现，最后写测试"
3. **示例驱动**: "按照 existing_pattern.ts 的模式创建新组件"
4. **约束明确**: "只修改 auth 模块，不要动其他文件"

## 交叉引用

- → [s11 - Execution Policy](/zh/s11): 执行策略的细粒度控制
- → [s08 - Configuration](/zh/s08): 配置系统的性能调优参数
- → [s06 - Context Compact](/zh/s06): 上下文压缩优化长对话
