# u05 - MCP 統合

> Model Context Protocol で Codex の能力を拡張する。

## 問題

外部ツールやサービスを統合し、Codex の能力範囲をどう拡張するか？

## 解決策

MCP (Model Context Protocol) により、Codex は外部ツールサーバーに接続し、追加の能力（GitHub 操作、Slack 通知、データベースクエリなど）を取得できます。

## 実践手順

### 手順 1: config.toml で MCP Server を設定

```toml
[mcp_servers.github]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-github"]
env = { GITHUB_TOKEN = "ghp-your-token" }

[mcp_servers.filesystem]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/project"]
```

### 手順 2: GitHub MCP Server に接続

```bash
# 設定後、Codex は自動的に MCP ツールを検出します
codex "このリポジトリの最新5件の Pull Request を表示"
```

### 手順 3: Slack MCP Server に接続

```toml
[mcp_servers.slack]
command = "npx"
args = ["-y", "@modelcontextprotocol/server-slack"]
env = { SLACK_BOT_TOKEN = "xoxb-your-token" }
```

### 手順 4: MCP ツールの確認

```bash
# Codex 起動時に利用可能な MCP ツールが表示されます
# 出力例:
# MCP Tools: github_list_prs, github_create_issue, slack_post_message
```

> ⚠️ **セキュリティ警告**: 信頼できる MCP Server のみ接続してください。サードパーティの Server は機密データにアクセスする可能性があります。本番環境で使用する前に、Server のソースコードと権限スコープを審査してください。

## 相互参照

- → [s05 - Skill Loading](/ja/s05): MCP 接続マネージャーの実装原理
