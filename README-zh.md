# 学习 Codex

OpenAI Codex Agent Harness 工程的交互式教程。

> **内容来源**: 本教程基于 Codex 官方项目 (`codex/codex-rs/`) 的实际实现，参考 learn-claude-code 的教学形式。

## 概述

本教程带你深入理解 Codex Agent Harness，通过探索 `codex/codex-rs/` (Rust) 的实际实现，提供简化的 Python/TypeScript 示例。

**课程设计原则**:
- 每个课程对应 Codex 官方实现的具体模块
- 代码示例从 `codex/codex-rs/` 提取并简化
- 包含 "Codex 实现对比" 章节，说明教学示例与实际实现的差异

## 课程列表

| 课程 | 主题 | Codex 源码模块 | 核心概念 |
|------|------|---------------|---------|
| s01 | Agent Loop | `codex-rs/core/client.rs` | Responses API 调用循环 |
| s02 | 工具系统 | `codex-rs/tools/` | 工具定义和执行 |
| s03 | 技能系统 | `codex-rs/core/skills.rs` | 技能动态加载 |
| s04 | 上下文压缩 | `codex-rs/core/compact.rs` | 上下文压缩 |
| s05 | MCP 集成 | `codex-rs/codex-mcp/` | MCP 协议集成 |
| s06 | 安全沙箱 | `codex-rs/sandboxing/` | 安全沙箱机制 |
| s07 | TUI 界面 | `codex-rs/tui/` | 终端交互界面 |
| s08 | 配置系统 | `codex-rs/config/` | 配置管理 |
| s09 | CLI 命令 | `codex-rs/cli/` | 命令行工具 |
| s10 | 应用服务器 | `codex-rs/app-server/` | 客户端-服务器架构 |
| s11 | 执行策略 | `codex-rs/execpolicy/` | 执行策略和权限 |
| s12 | 高级特性 | `codex-rs/thread-store/` | 线程存储等 |

## 快速开始

```bash
# 安装 Python 依赖
pip install -r requirements.txt

# 安装 Node.js 依赖
npm install

# 配置环境变量
cp .env.example .env
# 编辑 .env 填入你的 OpenAI API key

# 运行课程
python agents/s01_agent_loop.py

# 启动 Web 平台
npm run dev
```

## 目录结构

```
├── agents/              # Python 实现 (简化教学示例)
├── agents-ts/           # TypeScript 实现
├── docs/                # 多语言文档
│   ├── zh/              # 中文
│   ├── en/              # 英文
│   └── ja/              # 日文
├── codex-reference/     # Codex 源码映射说明
├── codex/               # Codex 官方项目 (Rust 实现)
├── web/                 # 交互式 Web 平台
├── skills/              # Skill 模板
└── tests/               # 测试套件
```

## Codex 源码参考

每个课程的文档都包含 **"Codex 实现对比"** 章节，说明：

1. **实际实现路径**: 对应的 `codex-rs/` 源码文件
2. **核心类型**: Codex 中定义的关键 struct/enum
3. **实现差异**: 教学简化与生产实现的差异
4. **深入阅读**: 推荐阅读的源码文件

详细映射关系见 [codex-reference/README.md](./codex-reference/README.md)

## 许可证

MIT
