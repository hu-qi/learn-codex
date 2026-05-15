# Learn Codex

Interactive tutorial for learning OpenAI Codex Agent Harness engineering.

> **内容来源**: 本教程基于 [Codex 官方项目](./codex/) (`codex/codex-rs/`) 的实际实现，参考 [learn-claude-code](https://github.com/openai/learn-claude-code) 的教学形式。

## Overview

This tutorial guides you through understanding Codex Agent Harness by exploring the actual implementation in `codex/codex-rs/` (Rust) and providing simplified Python/TypeScript examples.

**课程设计原则**:
- 每个课程对应 Codex 官方实现的具体模块
- 代码示例从 `codex/codex-rs/` 提取并简化
- 包含 "Codex 实现对比" 章节，说明教学示例与实际实现的差异

## Course List

| Course | Topic | Codex 源码模块 | Key Concept |
|--------|-------|---------------|-------------|
| s01 | The Agent Loop | `codex-rs/core/client.rs` | Responses API 调用循环 |
| s02 | Tool System | `codex-rs/tools/` | 工具定义和执行 |
| s03 | Skill System | `codex-rs/core/skills.rs` | 技能动态加载 |
| s04 | Context Compact | `codex-rs/core/compact.rs` | 上下文压缩 |
| s05 | MCP Integration | `codex-rs/codex-mcp/` | MCP 协议集成 |
| s06 | Sandbox | `codex-rs/sandboxing/` | 安全沙箱机制 |
| s07 | TUI Interface | `codex-rs/tui/` | 终端交互界面 |
| s08 | Configuration | `codex-rs/config/` | 配置系统 |
| s09 | CLI Commands | `codex-rs/cli/` | 命令行工具 |
| s10 | App Server | `codex-rs/app-server/` | 客户端-服务器架构 |
| s11 | Exec Policy | `codex-rs/execpolicy/` | 执行策略和权限 |
| s12 | Advanced Features | `codex-rs/thread-store/` | 高级特性 |

## Quick Start

```bash
# Install Python dependencies
pip install -r requirements.txt

# Install Node.js dependencies
npm install

# Set up environment
cp .env.example .env
# Edit .env with your OpenAI API key

# Run a course
python agents/s01_agent_loop.py

# Start web platform
npm run dev
```

## Project Structure

```
├── agents/              # Python implementations (简化教学示例)
├── agents-ts/           # TypeScript implementations
├── docs/                # Multi-language documentation
│   ├── zh/              # Chinese
│   ├── en/              # English
│   └── ja/              # Japanese
├── codex-reference/     # Codex 源码映射说明
│   └── README.md        # 模块映射表和代码转换规则
├── codex/               # Codex 官方项目 (Rust 实现)
│   └── codex-rs/        # 核心源码
├── web/                 # Interactive web platform
├── skills/              # Skill templates
└── tests/               # Test suites
```

## Codex 源码参考

每个课程的文档都包含 **"Codex 实现对比"** 章节，说明：

1. **实际实现路径**: 对应的 `codex-rs/` 源码文件
2. **核心类型**: Codex 中定义的关键 struct/enum
3. **实现差异**: 教学简化与生产实现的差异
4. **深入阅读**: 推荐阅读的源码文件

详细映射关系见 [codex-reference/README.md](./codex-reference/README.md)

## Documentation

- [中文文档](./README-zh.md)
- [日本語ドキュメント](./README-ja.md)

## License

MIT
