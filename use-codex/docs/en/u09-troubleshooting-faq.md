# u09 - Troubleshooting & FAQ

> Common problem resolution, anti-pattern warnings, and best practices.

## Problem

How to systematically troubleshoot various issues encountered when using Codex?

## Solution

Configuration diagnostics → Error troubleshooting → Version migration → FAQ → Anti-pattern warnings.

## Practical Steps

### Configuration Diagnostics

| Symptom | Check | Resolution |
|---------|-------|------------|
| Invalid API Key | `echo $OPENAI_API_KEY` | Confirm it starts with `sk-`, no extra spaces |
| Network timeout | `curl -I api.openai.com` | Check proxy, VPN, firewall |
| Permission denied | Check config.toml | Confirm approval mode is configured correctly |
| Low Node version | `node --version` | Upgrade to >= 18 |

### Error Troubleshooting

1. **Output doesn't match expectations**: Check AGENTS.md constraints, add specific instructions
2. **Context limit exceeded**: Use .codexignore to exclude large files, lower compact_threshold
3. **Skill not triggered**: Check trigger keyword matching, confirm file paths are correct
4. **Tool call failed**: Check sandbox configuration, confirm command is within allowed range

### FAQ

1. **Q: Which models does Codex support?** A: o3-mini (default), gpt-4o, gpt-4-turbo, etc.
2. **Q: How to switch models?** A: Set `[model] name = "gpt-4o"` in config.toml
3. **Q: What's the context window size?** A: Depends on the model, typically 128K tokens
4. **Q: How to view conversation history?** A: Check the `~/.codex/threads/` directory
5. **Q: Can Codex modify Git repositories?** A: Yes, but suggest mode with confirmation is recommended
6. **Q: How to restrict file access?** A: Use sandbox configuration and AGENTS.md constraints
7. **Q: Which programming languages are supported?** A: All languages, but Python/TypeScript/Go work best
8. **Q: How to improve code quality?** A: Write detailed AGENTS.md, use code-review Skill
9. **Q: Can it be used offline?** A: No, requires OpenAI API network connection
10. **Q: How to use in CI?** A: Use `full-auto` mode + sandbox + API Key environment variable

### Anti-Pattern Warnings

❌ **Over-reliance on full-auto**: Using full-auto mode without review in production projects
❌ **Ignoring AGENTS.md**: Not setting project standards, leading to inconsistent output style
❌ **Overly long single Prompt**: Including too many requirements in one request, should split into steps
❌ **Hardcoding API Key**: Writing real keys directly in code or config files
❌ **Disabling sandbox**: Turning off sandbox protection in local development environments

## Cross References

- → [s01 - Agent Loop](/en/s01): Common Agent Loop failure modes
- → [s11 - Execution Policy](/en/s11): Permission issue troubleshooting
- → [s06 - Context Compact](/en/s06): Context overflow issues
