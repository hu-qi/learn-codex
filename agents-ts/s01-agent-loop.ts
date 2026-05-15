/**
 * s01-agent-loop.ts - The Agent Loop
 *
 * The entire secret of an AI coding agent in one pattern:
 *
 *     while (response.tool_calls) {
 *         response = await LLM(messages, tools)
 *         execute tools
 *         append results
 *     }
 *
 *     +----------+      +-------+      +---------+
 *     |   User   | ---> |  LLM  | ---> |  Tool   |
 *     |  prompt  |      |       |      | execute |
 *     +----------+      +---+---+      +----+----+
 *                           ^               |
 *                           |   tool_result |
 *                           +---------------+
 *                           (loop continues)
 *
 * This is the core loop: feed tool results back to the model
 * until the model decides to stop.
 */

import OpenAI from 'openai';
import { execSync } from 'child_process';
import * as readline from 'readline';

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: process.env.OPENAI_BASE_URL,
});

const MODEL = process.env.MODEL_ID || 'gpt-4-turbo-preview';
const WORKDIR = process.cwd();

const SYSTEM = `You are a coding agent at ${WORKDIR}. Use bash to solve tasks. Act, don't explain.`;

const TOOLS: OpenAI.Chat.Completions.ChatCompletionTool[] = [
  {
    type: 'function',
    function: {
      name: 'bash',
      description: 'Run a shell command.',
      parameters: {
        type: 'object',
        properties: {
          command: { type: 'string' },
        },
        required: ['command'],
      },
    },
  },
];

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

async function agentLoop(messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[]) {
  while (true) {
    const response = await client.chat.completions.create({
      model: MODEL,
      messages: [{ role: 'system', content: SYSTEM }, ...messages],
      tools: TOOLS,
      tool_choice: 'auto',
    });

    const message = response.choices[0].message;
    messages.push({
      role: 'assistant',
      content: message.content,
      tool_calls: message.tool_calls,
    });

    if (!message.tool_calls) {
      return;
    }

    const results: OpenAI.Chat.Completions.ChatCompletionToolMessageParam[] = [];
    for (const toolCall of message.tool_calls) {
      if (toolCall.function.name === 'bash') {
        const args = JSON.parse(toolCall.function.arguments);
        console.log(`\x1b[33m$ ${args.command}\x1b[0m`);
        const output = runBash(args.command);
        console.log(output.slice(0, 200));
        results.push({
          tool_call_id: toolCall.id,
          role: 'tool',
          content: output,
        });
      }
    }

    messages.push(...results);
  }
}

async function main() {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const history: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [];

  const askQuestion = (): Promise<string> => {
    return new Promise((resolve) => {
      rl.question('\x1b[36ms01 >> \x1b[0m', resolve);
    });
  };

  while (true) {
    const query = await askQuestion();
    if (query.trim().toLowerCase() in ['q', 'exit', '']) {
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
