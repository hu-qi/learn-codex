/**
 * s05-skill-loading.ts - Skills
 *
 * Two-layer skill injection that avoids bloating the system prompt.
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
const SKILLS_DIR = path.join(WORKDIR, 'skills');

interface SkillMeta {
  name?: string;
  description?: string;
  [key: string]: unknown;
}

interface Skill {
  meta: SkillMeta;
  body: string;
  path: string;
}

class SkillLoader {
  private skills: Record<string, Skill> = {};

  constructor(skillsDir: string) {
    this.loadAll(skillsDir);
  }

  private loadAll(skillsDir: string) {
    if (!fs.existsSync(skillsDir)) return;

    const findSkills = (dir: string) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          findSkills(fullPath);
        } else if (entry.name === 'SKILL.md') {
          const text = fs.readFileSync(fullPath, 'utf-8');
          const { meta, body } = this.parseFrontmatter(text);
          const name = meta.name || path.basename(path.dirname(fullPath));
          this.skills[name] = { meta, body, path: fullPath };
        }
      }
    };

    findSkills(skillsDir);
  }

  private parseFrontmatter(text: string): { meta: SkillMeta; body: string } {
    const match = text.match(/^---\n(.*?)\n---\n(.*)/s);
    if (!match) return { meta: {}, body: text };

    const meta: SkillMeta = {};
    for (const line of match[1].split('\n')) {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0) {
        const key = line.slice(0, colonIdx).trim();
        const value = line.slice(colonIdx + 1).trim().replace(/^["']|["']$/g, '');
        meta[key] = value;
      }
    }
    return { meta, body: match[2].trim() };
  }

  getDescriptions(): string {
    if (Object.keys(this.skills).length === 0) {
      return '(no skills available)';
    }
    const lines: string[] = [];
    for (const [name, skill] of Object.entries(this.skills)) {
      const desc = skill.meta.description || 'No description';
      lines.push(`  - ${name}: ${desc}`);
    }
    return lines.join('\n');
  }

  getContent(name: string): string {
    const skill = this.skills[name];
    if (!skill) {
      const available = Object.keys(this.skills).join(', ');
      return `Error: Unknown skill '${name}'. Available: ${available}`;
    }
    return `<skill name="${name}">\n${skill.body}\n</skill>`;
  }
}

const SKILL_LOADER = new SkillLoader(SKILLS_DIR);

const SYSTEM = `You are a coding agent at ${WORKDIR}.
Use load_skill to access specialized knowledge before tackling unfamiliar topics.

Skills available:
${SKILL_LOADER.getDescriptions()}`;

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
  load_skill: (args) => SKILL_LOADER.getContent(args.name as string),
};

const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  { type: 'function', function: { name: 'bash', description: 'Run a shell command.', parameters: { type: 'object', properties: { command: { type: 'string' } }, required: ['command'] } } },
  { type: 'function', function: { name: 'read_file', description: 'Read file contents.', parameters: { type: 'object', properties: { path: { type: 'string' }, limit: { type: 'integer' } }, required: ['path'] } } },
  { type: 'function', function: { name: 'write_file', description: 'Write content to file.', parameters: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path', 'content'] } } },
  { type: 'function', function: { name: 'edit_file', description: 'Replace exact text in file.', parameters: { type: 'object', properties: { path: { type: 'string' }, old_text: { type: 'string' }, new_text: { type: 'string' } }, required: ['path', 'old_text', 'new_text'] } } },
  { type: 'function', function: { name: 'load_skill', description: 'Load specialized knowledge by name.', parameters: { type: 'object', properties: { name: { type: 'string' } }, required: ['name'] } } },
];

async function agentLoop(messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]) {
  while (true) {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'system', content: SYSTEM }, ...messages],
      tools: TOOLS,
      tool_choice: 'auto',
    });

    const message = response.choices[0].message;
    messages.push({ role: 'assistant', content: message.content, tool_calls: message.tool_calls });

    if (!message.tool_calls) {
      return;
    }

    const results: OpenAI.Chat.Completions.ChatCompletionToolMessageParam[] = [];
    for (const toolCall of message.tool_calls) {
      const handler = TOOL_HANDLERS[toolCall.function.name];
      const args = JSON.parse(toolCall.function.arguments);
      const output = handler ? handler(args) : `Unknown tool: ${toolCall.function.name}`;
      console.log(`> ${toolCall.function.name}:`);
      console.log(output.slice(0, 200));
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
      rl.question('\x1b[36ms05 >> \x1b[0m', resolve);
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
