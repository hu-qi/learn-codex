# u09 - 排障与 FAQ

> 常见问题解决、反模式警示和最佳实践。

## 问题

Codex 使用中遇到各种问题如何系统化排查？

## 解决方案

配置诊断 → 错误排查 → 版本迁移 → FAQ → 反模式警示。

## 实操步骤

### 配置诊断

| 症状 | 检查 | 解决 |
|------|------|------|
| API Key 无效 | `echo $OPENAI_API_KEY` | 确认以 `sk-` 开头，无多余空格 |
| 网络超时 | `curl -I api.openai.com` | 检查代理、VPN、防火墙 |
| 权限被拒 | 检查 config.toml | 确认 approval mode 配置正确 |
| Node 版本低 | `node --version` | 升级到 >= 18 |

### 错误排查

1. **输出不符合预期**: 检查 AGENTS.md 约束，增加具体指令
2. **上下文超限**: 使用 .codexignore 排除大文件，降低 compact_threshold
3. **Skill 未触发**: 检查 trigger 关键词匹配，确认文件路径正确
4. **工具调用失败**: 检查沙箱配置，确认命令在允许范围内

### FAQ

1. **Q: Codex 支持哪些模型?** A: o3-mini (默认), gpt-4o, gpt-4-turbo 等
2. **Q: 如何切换模型?** A: `config.toml` 中设置 `[model] name = "gpt-4o"`
3. **Q: 上下文窗口多大?** A: 取决于模型，通常 128K tokens
4. **Q: 如何查看对话历史?** A: 查看 `~/.codex/threads/` 目录
5. **Q: Codex 能修改 Git 仓库吗?** A: 可以，但建议在 suggest 模式下确认
6. **Q: 如何限制文件访问?** A: 使用沙箱配置和 AGENTS.md 约束
7. **Q: 支持哪些编程语言?** A: 所有语言，但 Python/TypeScript/Go 效果最好
8. **Q: 如何提高代码质量?** A: 编写详细的 AGENTS.md，使用 code-review Skill
9. **Q: 可以离线使用吗?** A: 不可以，需要 OpenAI API 网络连接
10. **Q: 如何在 CI 中使用?** A: 使用 `full-auto` 模式 + 沙箱 + API Key 环境变量

### 反模式警示

❌ **过度依赖 full-auto**: 在生产项目中不加审查地使用全自动模式
❌ **忽略 AGENTS.md**: 不设置项目规范，导致输出风格不一致
❌ **超长单次 Prompt**: 一次请求包含过多需求，应拆分为多步
❌ **硬编码 API Key**: 在代码或配置文件中直接写入真实 Key
❌ **禁用沙箱**: 在本地开发环境中关闭沙箱保护

## 交叉引用

- → [s01 - Agent Loop](/zh/s01): Agent Loop 常见失败模式
- → [s11 - Execution Policy](/zh/s11): 权限问题排查
- → [s06 - Context Compact](/zh/s06): 上下文溢出问题
