# u01 - Codex 入门指南

> 安装、配置与首次使用 Codex CLI。

## 问题

如何在本地安装和配置 OpenAI Codex CLI，完成首次 AI 辅助编码体验？

## 解决方案

三步快速启动：安装 CLI → 配置 API Key → 运行首次命令。

Codex CLI 是 OpenAI 官方提供的命令行编码代理工具，通过终端交互实现 AI 辅助编程。它使用 Agent Loop 架构（参见 → s01），在每次对话中自动调用工具完成任务。

## 实操步骤

### 步骤 1: 安装 Codex CLI

```bash
# macOS / Linux
npm install -g @openai/codex

# 验证安装
codex --version
```

> **前提条件**: Node.js >= 18, npm >= 9

### 步骤 2: 配置 API Key

```bash
# 设置环境变量（推荐）
export OPENAI_API_KEY="sk-your-api-key-here"

# 或创建配置文件
mkdir -p ~/.codex
cat > ~/.codex/config.toml << 'EOF'
[model]
name = "o3-mini"
EOF
```

> ⚠️ **安全提示**: 永远不要将 API Key 提交到版本控制。使用 `.env` 文件或环境变量管理。

### 步骤 3: 首次运行

```bash
# 进入项目目录
cd my-project

# 启动 Codex
codex "创建一个 README.md 文件"

# 或使用管道输入
echo "解释这个项目的架构" | codex
```

### 步骤 4: 选择执行模式

```bash
# 建议模式（默认，最安全）- 每次工具调用前询问确认
codex --approval-mode suggest "修改配置文件"

# 自动编辑模式 - 自动批准文件编辑，命令执行需确认
codex --approval-mode auto-edit "添加错误处理"

# 完全自动模式（⚠️ 高风险）- 自动批准所有操作
codex --approval-mode full-auto "重构整个模块"
```

> ⚠️ **安全警告**: `full-auto` 模式会自动执行所有命令，包括潜在的破坏性操作。仅建议在受信任的环境中使用。

### 环境诊断

| 问题 | 检查命令 | 解决方案 |
|------|---------|---------|
| Node.js 未安装 | `node --version` | 安装 Node.js >= 18 |
| API Key 无效 | `echo $OPENAI_API_KEY` | 确认 Key 以 `sk-` 开头 |
| 网络连接失败 | `curl api.openai.com` | 检查代理设置 |

## 交叉引用

- → [s01 - Agent Loop](/zh/s01): 理解 Codex 底层的 Agent Loop 工作原理
- → [s08 - Configuration](/zh/s08): 深入了解 config.toml 的多层配置机制
