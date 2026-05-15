# u02 - 核心工作流

> 使用 Codex 进行代码生成、修改、调试和测试。

## 问题

如何高效使用 Codex 完成日常编码任务的四大核心工作流？

## 解决方案

四大核心工作流覆盖 80% 的日常使用场景：

1. **代码生成** - 从自然语言描述生成代码
2. **代码修改** - 精确修改现有代码
3. **调试** - 定位和修复 Bug
4. **测试生成** - 自动编写单元测试

## 实操步骤

### 工作流 1: 代码生成

```bash
# 生成新模块
codex "创建一个 Python 日志工具模块，支持文件和控制台输出，使用 logging 标准库"

# 生成 API 路由
codex "为 FastAPI 应用添加 /users 路由，包含 CRUD 操作和 Pydantic 模型"

# 生成配置文件
codex "创建 Docker Compose 配置，包含 web、redis、postgres 三个服务"
```

**Prompt 优化技巧**:
- 指定技术栈：`"使用 TypeScript + Express 创建..."`
- 指定模式：`"按照 Repository 模式创建..."`
- 指定约束：`"不使用第三方依赖创建..."`

### 工作流 2: 代码修改

```bash
# 添加功能
codex "给 UserService 添加密码重置方法，发送邮件通知"

# 重构代码
codex "将 Cart 类的 calculate_total 方法提取为独立的 PriceCalculator"

# 修复问题
codex "修复 utils.py 中 datetime 序列化的时区问题"
```

### 工作流 3: 调试

```bash
# 分析错误
codex "运行 pytest 发现 3 个测试失败，帮我分析原因并修复"

# 性能排查
codex "这个 API 端点响应时间超过 2 秒，帮我定位性能瓶颈"

# 代码审查
codex "审查 src/auth/ 目录的代码，检查安全漏洞"
```

### 工作流 4: 测试生成

```bash
# 生成单元测试
codex "为 Calculator 类生成完整的 pytest 单元测试，覆盖所有公共方法"

# 生成集成测试
codex "为 /api/users 端点生成集成测试，使用 httpx 和 pytest-asyncio"

# 补充边界测试
codex "为 validate_email 函数添加边界用例测试"
```

### 迭代修正技巧

当 Codex 输出不符合预期时：
1. **具体化**: "这个函数没有处理空列表的情况，请添加"
2. **示例化**: "参照 existing_handler.py 的风格重写"
3. **分解**: "先只实现数据模型，暂不实现业务逻辑"

## 交叉引用

- → [s01 - Agent Loop](/zh/s01): 工作流背后是 Agent Loop 驱动
- → [s02 - Tool System](/zh/s02): Codex 使用 Tool System 执行操作
