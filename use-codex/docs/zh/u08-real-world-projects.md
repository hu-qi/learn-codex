# u08 - 实战项目

> 三个渐进式实战案例，从简到难。

## 问题

如何在真实项目中高效使用 Codex，从创建到部署的完整流程？

## 解决方案

三个渐进式实战案例：
1. **hello-codex** (入门): 最小 Python 项目
2. **todo-app** (进阶): Next.js 全栈应用
3. **rest-api** (高级): FastAPI 后端服务

## 实操步骤

### 案例 1: hello-codex (入门)

```bash
# 1. 创建项目
mkdir hello-codex && cd hello-codex
git init

# 2. 使用 Codex 生成初始代码
codex "创建一个 Python 命令行工具，接收名字参数并打印问候语，使用 argparse"

# 3. 添加测试
codex "为 main.py 生成 pytest 单元测试"

# 4. 完善项目
codex "添加 README.md、.gitignore 和 requirements.txt"
```

### 案例 2: todo-app (进阶)

```bash
# 1. 初始化 Next.js 项目
npx create-next-app@latest todo-app --typescript --tailwind
cd todo-app

# 2. 使用 Codex 逐步开发
codex "创建 Todo 数据模型 (TypeScript interface + Zod schema)"
codex "创建 TodoList 组件，显示待办事项列表"
codex "添加添加和删除 Todo 的功能"
codex "使用 localStorage 持久化 Todo 数据"

# 3. 测试和审查
codex "为 TodoList 组件生成 Vitest 单元测试"
codex "审查所有代码，检查类型安全"
```

### 案例 3: rest-api (高级)

```bash
# 1. 创建 FastAPI 项目骨架
codex "创建 FastAPI 项目，包含: 项目结构、pyproject.toml、Dockerfile"

# 2. 开发核心功能
codex "实现 User 模型 (SQLModel)、CRUD 路由、Pydantic schema"
codex "添加 JWT 认证中间件"
codex "实现分页和过滤功能"

# 3. 端到端验证
codex "生成完整的 pytest 测试套件，包含认证、CRUD、错误处理"
codex "添加 OpenAPI 文档和健康检查端点"
```

## 交叉引用

- → [s01 - Agent Loop](/zh/s01): Agent Loop 驱动完整开发流程
- → [s02 - Tool System](/zh/s02): 工具系统在生产中的应用
- → [s12 - Advanced Features](/zh/s12): 线程存储和记忆系统
