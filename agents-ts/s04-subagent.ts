/**
 * s04-subagent.ts - Subagents
 *
 * Spawn a child agent with fresh messages=[]. The child works in its own
 * context, sharing the filesystem, then returns only a summary to the parent.
 */

import OpenAI from 'openai';
import { execSync } from 'child_process';
import * as readline from 'readline';
import * as fs from 'fs';
import * as path from 'path';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});

const MODEL = process.env.MODEL_ID || 'gpt-4-turbo-preview';
const WORKDIR = process.cwd();

const SYSTEM = `You are a coding agent at ${WORKDIR}. Use the task tool to delegate exploration or subtasks.`;
const SUBAGENT_SYSTEM = `You are a coding subagent at ${WORKDIR}. Complete the given task, then summarize your findings.`;

function safePath(p: string): string {
  const resolved = path.resolve(WORKDIR, p);
  if (!resolved.startsWith(WORKDIR)) {
    throw new Error(`Path escapes workspace: ${p}`);
  }
  return resolved;
}

function runBash(command: string): string {
  const dangerous = ['rm -rf /', 'sudo', 'shutdown', 'reboot', '> /dev/'];
  if (dangerous.some((d) => command.includes(d))) {
    return 'Error: Dangerous command blocked';
  }
  try {
    const output = execSync(command, {
      cwd: WORKDIR,
      encoding: 'utf-8',
      timeout: 120000,
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    return output.trim() || '(no output)';
  } catch (error: unknown) {
    if (error instanceof Error) {
      return `Error: ${error.message}`;
    }
    return 'Error: Unknown error';
  }
}

function runRead(filePath: string, limit?: number): string {
  try {
    const safe = safePath(filePath);
    const content = fs.readFileSync(safe, 'utf-8');
    const lines = content.split('\n');
    if (limit && limit < lines.length) {
      lines.length = limit;
      lines.push(`... (${lines.length - limit} more)`);
    }
    return lines.join('\n').slice(0, 50000);
  } catch (error: unknown) {
    return `Error: ${error}`;
  }
}

function runWrite(filePath: string, content: string): string {
  try {
    const safe = safePath(filePath);
    fs.mkdirSync(path.dirname(safe), { recursive: true });
    fs.writeFileSync(safe, content);
    return `Wrote ${content.length} bytes`;
  } catch (error: unknown) {
    return `Error: ${error}`;
  }
}

function runEdit(filePath: string, oldText: string, newText: string): string {
  try {
    const safe = safePath(filePath);
    let content = fs.readFileSync(safe, 'utf-8');
    if (!content.includes(oldText)) {
      return `Error: Text not found in ${filePath}`;
    }
    content = content.replace(oldText, newText);
    fs.writeFileSync(safe, content);
    return `Edited ${filePath}`;
  } catch (error: unknown) {
    return `Error: ${error}`;
  }
}

type ToolHandler = (args: Record<string, unknown>) => string;

const TOOL_HANDLERS: Record<string, ToolHandler> = {
  bash: (args) => runBash(args.command as string),
  read_file: (args) => runRead(args.path as string, args.limit as number | undefined),
  write_file: (args) => runWrite(args.path as string, args.content as string),
  edit_file: (args) =>
    runEdit(args.path as string, args.old_text as string, args.new_text as string),
};

const CHILD_TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  { type: 'function', function: { name: 'bash', description: 'Run a shell command.', parameters: { type: 'object', properties: { command: { type: 'string' } }, required: ['command'] } } },
  { type: 'function', function: { name: 'read_file', description: 'Read file contents.', parameters: { type: 'object', properties: { path: { type: 'string' }, limit: { type: 'integer' } }, required: ['path'] } } },
  { type: 'function', function: { name: 'write_file', description: 'Write content to file.', parameters: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] } } },
  { type: 'function', function: { name: 'edit_file', description: 'Replace exact text in file.', parameters: { type: 'object', properties: { path: { type: 'string' }, old_text: { type: 'string' }, new_text: { type: 'string' } }, required: ['path', 'old_text', 'new_text'] } } },
];

async function runSubagent(prompt: string): Promise<string> {
  const subMessages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    { role: 'user', content: prompt },
  ];

  for (let i = 0; i < 30; i++) {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'system', content: SUBAGENT_SYSTEM }, ...subMessages],
      tools: CHILD_TOOLS,
      tool_choice: 'auto',
    });

    const message = response.choices[0].message;
    subMessages.push({ role: 'assistant', content: message.content, tool_calls: message.tool_calls });

    if (!message.tool_calls) {
      return message.content || '(no summary)';
    }

    const results: OpenAI.Chat.Completions.ChatCompletionToolMessageParam[] = [];
    for (const toolCall of message.tool_calls) {
      const handler = TOOL_HANDLERS[toolCall.function.name];
      const args = JSON.parse(toolCall.function.arguments);
      const output = handler ? handler(args) : `Unknown tool: ${toolCall.function.name}`;
      results.push({ tool_call_id: toolCall.id, role: 'tool', content: output.slice(0, 50000) });
    }
    subMessages.push(...results);
  }

  return '(subagent limit reached)';
}

const PARENT_TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  ...CHILD_TOOLS,
  { type: 'function', function: { name: 'task', description: 'Spawn a subagent with fresh context.', parameters: { type: 'object', properties: { prompt: { type: 'string' }, description: { type: 'string' } }, required: ['prompt'] } } },
];

async function agentLoop(messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]) {
  while (true) {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'system', content: SYSTEM }, ...messages],
      tools: PARENT_TOOLS,
      tool_choice: 'auto',
    });

    const message = response.choices[0].message;
    messages.push({ role: 'assistant', content: message.content, tool_calls: message.tool_calls });

    if (!message.tool_calls) {
      return;
    }

    const results: OpenAI.Chat.Completions.ChatCompletionToolMessageParam[] = [];
    for (const toolCall of message.tool_calls) {
      let output: string;

      if (toolCall.function.name === 'task') {
        const args = JSON.parse(toolCall.function.arguments);
        const desc = args.description || 'subtask';
        const prompt = args.prompt || '';
        console.log(`> task (${desc}): ${prompt.slice(0, 80)}`);
        output = await runSubagent(prompt);
      } else {
        const handler = TOOL_HANDLERS[toolCall.function.name];
        const args = JSON.parse(toolCall.function.arguments);
        output = handler ? handler(args) : `Unknown tool: ${toolCall.function.name}`;
      }

      console.log(`  ${output.slice(0, 200)}`);
      results.push({ tool_call_id: toolCall.id, role: 'tool', content: output });
    }

    messages.push(...results);
  }
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const history: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

  const askQuestion = (): Promise<string> => {
    return new Promise((resolve) => {
      rl.question('\x1b[36ms04 >> \x1b[0m', resolve);
    });
  };

  while (true) {
    const query = await askQuestion();
    if (['q', 'exit', ''].includes(query.trim().toLowerCase())) {
      break;
    }

    history.push({ role: 'user', content: query });
    await agentLoop(history);

    const last = history[history.length - 1];
    if (last.content) {
      console.log(last.content);
    }
    console.log();
  }

  rl.close();
}

main().catch(console.error);
