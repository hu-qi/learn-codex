export const USE_VERSION_ORDER = [
  "u01", "u02", "u03", "u04", "u05", "u06", "u07", "u08", "u09"
] as const;

export type UseVersionId = typeof USE_VERSION_ORDER[number];

export const USE_VERSION_META: Record<string, {
  title: string;
  subtitle: string;
  category: string;
  keyInsight: string;
  prevVersion: string | null;
}> = {
  u01: { title: "Getting Started", subtitle: "Install, Configure, Run", category: "setup", keyInsight: "Three-step quick start: Install CLI → Configure API Key → Run first command", prevVersion: null },
  u02: { title: "Core Workflows", subtitle: "Interactive, Batch, CI/CD", category: "workflow", keyInsight: "Choose the right workflow mode: interactive for development, batch for automation, CI/CD for production", prevVersion: "u01" },
  u03: { title: "Skill Development", subtitle: "Custom Knowledge Injection", category: "workflow", keyInsight: "Skills inject domain knowledge on demand via YAML frontmatter + trigger patterns", prevVersion: "u02" },
  u04: { title: "Configuration & Security", subtitle: "Approval Modes & Sandbox", category: "security", keyInsight: "Balance productivity and safety: suggest → auto-edit → full-auto with sandbox always on", prevVersion: "u03" },
  u05: { title: "MCP Integration", subtitle: "External Tool Servers", category: "integration", keyInsight: "MCP servers extend Codex with external tools while keeping the core zero-dependency", prevVersion: "u04" },
  u06: { title: "Collaboration & Team", subtitle: "AGENTS.md Best Practices", category: "collaboration", keyInsight: "AGENTS.md is the single source of truth for project conventions shared across team", prevVersion: "u05" },
  u07: { title: "Advanced Usage", subtitle: "Multi-Agent & Memory", category: "advanced", keyInsight: "Combine skills, MCP, and subagents for complex multi-step workflows", prevVersion: "u06" },
  u08: { title: "Real-World Projects", subtitle: "Case Studies & Patterns", category: "advanced", keyInsight: "Production patterns: code review automation, test generation, documentation workflows", prevVersion: "u07" },
  u09: { title: "Troubleshooting & FAQ", subtitle: "Diagnose & Fix Common Issues", category: "advanced", keyInsight: "Systematic diagnosis: config → errors → version migration → FAQ → anti-patterns", prevVersion: "u08" },
};

export const USE_CATEGORIES = [
  { id: "setup", label: "Setup", color: "#3B82F6", versions: ["u01"] },
  { id: "workflow", label: "Workflow & Skills", color: "#10B981", versions: ["u02", "u03"] },
  { id: "security", label: "Security", color: "#EF4444", versions: ["u04"] },
  { id: "integration", label: "Integration", color: "#8B5CF6", versions: ["u05"] },
  { id: "collaboration", label: "Collaboration", color: "#F59E0B", versions: ["u06"] },
  { id: "advanced", label: "Advanced", color: "#06B6D4", versions: ["u07", "u08", "u09"] },
] as const;
