# u05 - MCP Integration

> Extend Codex capabilities through Model Context Protocol.

## Problem

How to integrate external tools and services to expand Codex's capability range?

## Solution

MCP (Model Context Protocol) allows Codex to connect to external tool servers, gaining additional capabilities (e.g., GitHub operations, Slack notifications, database queries).

## Practical Steps

### Step 1: Configure MCP Server in config.toml

```toml
[mcp_servers.github]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-github"]
env = { GITHUB_TOKEN = "ghp-your-token" }

[mcp_servers.filesystem]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"]
```

### Step 2: Connect GitHub MCP Server

```bash
# After configuration, Codex automatically discovers MCP tools
codex "List the 5 most recent Pull Requests in this repository"
```

### Step 3: Connect Slack MCP Server

```toml
[mcp_servers.slack]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-slack"]
env = { SLACK_BOT_TOKEN = "xoxb-your-token" }
```

### Step 4: Verify MCP Tools

```bash
# Codex displays available MCP tools on startup
# Example output:
# MCP Tools: github_list_prs, github_create_issue, slack_post_message
```

> ⚠️ **Security Warning**: Only connect to trusted MCP Servers. Third-party Servers may access sensitive data. Review Server source code and permission scope before using in production.

## Cross References

- → [s05 - Skill Loading](/en/s05): MCP connection manager implementation internals
