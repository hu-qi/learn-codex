export interface FlowNode {
  id: string;
  type: "start" | "end" | "process" | "decision" | "subprocess";
  label: string;
  x: number;
  y: number;
}

export interface FlowEdge {
  from: string;
  to: string;
  label?: string;
}

export interface ExecutionFlowData {
  nodes: FlowNode[];
  edges: FlowEdge[];
}

export const executionFlows: Record<string, ExecutionFlowData> = {
  s01: {
    nodes: [
      { id: "start", type: "start", label: "Start", x: 200, y: 30 },
      { id: "init", type: "process", label: "messages = []", x: 200, y: 90 },
      { id: "loop", type: "decision", label: "while True", x: 200, y: 170 },
      { id: "call", type: "process", label: "response = llm(messages)", x: 200, y: 260 },
      { id: "tool?", type: "decision", label: "has tool_call?", x: 200, y: 350 },
      { id: "exec", type: "process", label: "result = tool(name, args)", x: 120, y: 440 },
      { id: "append", type: "process", label: "messages.append(result)", x: 120, y: 510 },
      { id: "output", type: "end", label: "Output text", x: 320, y: 440 },
    ],
    edges: [
      { from: "start", to: "init" },
      { from: "init", to: "loop" },
      { from: "loop", to: "call", label: "yes" },
      { from: "call", to: "tool?" },
      { from: "tool?", to: "exec", label: "yes" },
      { from: "tool?", to: "output", label: "no" },
      { from: "exec", to: "append" },
      { from: "append", to: "loop" },
    ],
  },
  s02: {
    nodes: [
      { id: "start", type: "start", label: "Start", x: 200, y: 30 },
      { id: "init", type: "process", label: "register tools in dispatch map", x: 200, y: 90 },
      { id: "loop", type: "decision", label: "while True", x: 200, y: 170 },
      { id: "call", type: "process", label: "response = llm(messages)", x: 200, y: 260 },
      { id: "tool?", type: "decision", label: "has tool_call?", x: 200, y: 350 },
      { id: "dispatch", type: "subprocess", label: "handler = TOOLS[name]", x: 130, y: 440 },
      { id: "exec", type: "process", label: "result = handler(args)", x: 130, y: 510 },
      { id: "output", type: "end", label: "Output text", x: 320, y: 440 },
    ],
    edges: [
      { from: "start", to: "init" },
      { from: "init", to: "loop" },
      { from: "loop", to: "call", label: "yes" },
      { from: "call", to: "tool?" },
      { from: "tool?", to: "dispatch", label: "yes" },
      { from: "tool?", to: "output", label: "no" },
      { from: "dispatch", to: "exec" },
      { from: "exec", to: "loop" },
    ],
  },
};

const defaultFlow: ExecutionFlowData = {
  nodes: [
    { id: "start", type: "start", label: "Start", x: 200, y: 30 },
    { id: "process", type: "process", label: "Process", x: 200, y: 120 },
    { id: "end", type: "end", label: "End", x: 200, y: 210 },
  ],
  edges: [
    { from: "start", to: "process" },
    { from: "process", to: "end" },
  ],
};

export function getExecutionFlow(version: string): ExecutionFlowData {
  return executionFlows[version] || defaultFlow;
}
