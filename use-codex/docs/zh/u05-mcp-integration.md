# u05 - MCP 集成

> 通过 Model Context Protocol 扩展 Codex 能力。

## 问题

如何集成外部工具和服务，扩展 Codex 的能力范围？

## 解决方案

MCP (Model Context Protocol) 允许 Codex 连接外部工具服务器，获取额外能力（如 GitHub 操作、Slack 通知、数据库查询等）。

## 实操步骤

### 步骤 1: 在 config.toml 中配置 MCP Server

```toml
[mcp_servers.github]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-github"]
env = { GITHUB_TOKEN = "ghp-your-token" }

[mcp_servers.filesystem]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"]
```

### 步骤 2: 连接 GitHub MCP Server

```bash
# 配置后，Codex 会自动发现 MCP 工具
codex "查看当前仓库的最近 5 个 Pull Request"
```

### 步骤 3: 连接 Slack MCP Server

```toml
[mcp_servers.slack]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-slack"]
env = { SLACK_BOT_TOKEN = "xoxb-your-token" }
```

### 步骤 4: 验证 MCP 工具

```bash
# Codex 启动时会显示可用的 MCP 工具
# 示例输出:
# MCP Tools: github_list_prs, github_create_issue, slack_post_message
```

> ⚠️ **安全警告**: 仅连接受信任的 MCP Server。第三方 Server 可能访问敏感数据。在生产环境使用前，审查 Server 的源码和权限范围。

## 交叉引用

- → [s05 - Skill Loading](/zh/s05): MCP 连接管理器的实现原理
