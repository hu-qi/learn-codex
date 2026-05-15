export const VERSION_ORDER = [
  "s01", "s02", "s03", "s04", "s05", "s06", "s07", "s08", "s09", "s10", "s11", "s12"
] as const;

export const LEARNING_PATH = VERSION_ORDER;
export type VersionId = typeof LEARNING_PATH[number];

export const VERSION_META: Record<string, {
  title: string;
  subtitle: string;
  coreAddition: string;
  keyInsight: string;
  layer: "tools" | "planning" | "memory" | "interface" | "architecture" | "security" | "advanced";
  prevVersion: string | null;
}> = {
  s01: { title: "The Agent Loop", subtitle: "Bash is All You Need", coreAddition: "Single-tool agent loop", keyInsight: "The minimal agent kernel is a while loop + one tool", layer: "tools", prevVersion: null },
  s02: { title: "Tool System", subtitle: "One Handler Per Tool", coreAddition: "Tool dispatch map", keyInsight: "The loop stays the same; new tools register into the dispatch map", layer: "tools", prevVersion: "s01" },
  s03: { title: "TodoWrite", subtitle: "Plan Before You Act", coreAddition: "TodoManager + nag reminder", keyInsight: "An agent without a plan drifts; list the steps first, then execute", layer: "planning", prevVersion: "s02" },
  s04: { title: "Subagent", subtitle: "Clean Context Per Subtask", coreAddition: "Subagent spawn with isolated messages[]", keyInsight: "Subagents use independent messages[], keeping the main conversation clean", layer: "planning", prevVersion: "s03" },
  s05: { title: "Skill Loading", subtitle: "Load on Demand", coreAddition: "SkillLoader + two-layer injection", keyInsight: "Inject knowledge via tool_result when needed, not upfront in the system prompt", layer: "planning", prevVersion: "s04" },
  s06: { title: "Context Compact", subtitle: "Three-Layer Compression", coreAddition: "micro-compact + auto-compact + archival", keyInsight: "Context will fill up; three-layer compression strategy enables infinite sessions", layer: "memory", prevVersion: "s05" },
  s07: { title: "TUI Interface", subtitle: "Rich Terminal Interaction", coreAddition: "ChatWidget + Footer + InputBox", keyInsight: "Component-based TUI provides rich interactive experience", layer: "interface", prevVersion: "s06" },
  s08: { title: "Configuration", subtitle: "Multi-Layer Config", coreAddition: "ConfigLoader + ConfigLayer merging", keyInsight: "Multiple config sources merged by priority enable environment isolation", layer: "architecture", prevVersion: "s07" },
  s09: { title: "CLI Commands", subtitle: "Subcommand Architecture", coreAddition: "CLI + subcommand dispatch", keyInsight: "Commands grouped by functionality with type-safe argument parsing", layer: "architecture", prevVersion: "s08" },
  s10: { title: "App Server", subtitle: "Client-Server Architecture", coreAddition: "AppServer + ThreadStore + event broadcast", keyInsight: "Client-server separation enables remote access and multi-client scaling", layer: "architecture", prevVersion: "s09" },
  s11: { title: "Execution Policy", subtitle: "Fine-Grained Control", coreAddition: "ExecutionPolicy + Guardian + resource limits", keyInsight: "Explicit allow/deny rules with approval flow for sensitive operations", layer: "security", prevVersion: "s10" },
  s12: { title: "Advanced Features", subtitle: "Thread Store & Memories", coreAddition: "ThreadStore + MemoryStore + Analytics", keyInsight: "SQLite persistence and vector search memories enable cross-session state", layer: "advanced", prevVersion: "s11" },
};

export const LAYERS = [
  { id: "tools" as const, label: "Tools & Execution", color: "#3B82F6", versions: ["s01", "s02"] },
  { id: "planning" as const, label: "Planning & Coordination", color: "#10B981", versions: ["s03", "s04", "s05"] },
  { id: "memory" as const, label: "Memory Management", color: "#8B5CF6", versions: ["s06"] },
  { id: "interface" as const, label: "Interface", color: "#F59E0B", versions: ["s07"] },
  { id: "architecture" as const, label: "Architecture", color: "#EF4444", versions: ["s08", "s09", "s10"] },
  { id: "security" as const, label: "Security", color: "#EC4899", versions: ["s11"] },
  { id: "advanced" as const, label: "Advanced", color: "#06B6D4", versions: ["s12"] },
] as const;
