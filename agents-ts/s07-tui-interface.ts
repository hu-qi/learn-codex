/**
 * s07-tui-interface.ts - Terminal User Interface
 *
 * Provides rich terminal interaction using rich output:
 * - Syntax-highlighted code display
 * - Diff visualization
 * - Progress indicators
 * - Multi-panel layout
 *
 * Codex Reference: codex/codex-rs/tui/
 * - app.rs: Main application state
 * - chatwidget.rs: Chat interface component
 */

import * as readline from 'readline';
import { createInterface } from 'readline';

enum EventType {
  KEY_PRESS = 'key_press',
  MESSAGE = 'message',
  TOOL_CALL = 'tool_call',
  QUIT = 'quit',
}

interface Event {
  type: EventType;
  data?: Record<string, unknown>;
}

interface Message {
  role: string;
  content: string;
  status: 'pending' | 'complete' | 'error';
}

abstract class TUIComponent {
  visible: boolean = true;

  abstract render(): void;
}

class ChatWidget extends TUIComponent {
  messages: Message[] = [];

  addMessage(role: string, content: string, status: 'pending' | 'complete' | 'error' = 'complete'): void {
    this.messages.push({ role, content, status });
  }

  render(): void {
    for (const msg of this.messages) {
      const prefix = msg.role === 'user' ? '>' : '<';
      const statusIcon = msg.status === 'complete' ? '✓' : msg.status === 'error' ? '✗' : '•';
      console.log(`${statusIcon} ${prefix} ${msg.content.slice(0, 100)}`);
    }
  }
}

class Footer extends TUIComponent {
  static readonly SHORTCUTS: Record<string, string> = {
    S: 'Send',
    C: 'Clear',
    H: 'History',
    Q: 'Quit',
  };

  render(): void {
    const items = Object.entries(Footer.SHORTCUTS)
      .map(([k, v]) => `[${k}] ${v}`)
      .join('  ');
    console.log(`\x1b[2m${items}\x1b[0m`);
  }
}

class InputBox extends TUIComponent {
  buffer: string = '';
  cursorPos: number = 0;

  handleKey(key: string): string | null {
    if (key === '\r') {
      const result = this.buffer;
      this.buffer = '';
      return result;
    } else if (key === '\x7f') {
      this.buffer = this.buffer.slice(0, -1);
    } else if (key.length === 1) {
      this.buffer += key;
    }
    return null;
  }

  render(): void {
    process.stdout.write(`\x1b[36m> \x1b[0m${this.buffer}`);
  }
}

class App {
  chatWidget: ChatWidget;
  footer: Footer;
  inputBox: InputBox;
  shouldQuit: boolean = false;
  status: string = 'ready';

  constructor() {
    this.chatWidget = new ChatWidget();
    this.footer = new Footer();
    this.inputBox = new InputBox();
  }

  ui(): void {
    console.log('\n' + '='.repeat(50));
    this.chatWidget.render();
    console.log('='.repeat(50));
    this.footer.render();
  }

  handleInput(key: string): string | null {
    if (key.toLowerCase() === 'q') {
      this.shouldQuit = true;
    } else if (key.toLowerCase() === 'c') {
      this.chatWidget.messages = [];
    } else {
      const text = this.inputBox.handleKey(key);
      if (text) {
        this.chatWidget.addMessage('user', text);
        return text;
      }
    }
    return null;
  }

  async run(onInput?: (text: string) => string): Promise<void> {
    console.log('s07 TUI Interface');
    console.log('Commands: [S]end [C]lear [H]istory [Q]uit');
    console.log('-'.repeat(40));

    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    const askQuestion = (): Promise<string> => {
      return new Promise((resolve) => {
        rl.question('\x1b[36m> \x1b[0m', resolve);
      });
    };

    while (!this.shouldQuit) {
      const input = await askQuestion();
      const text = this.handleInput(input);

      if (text && onInput) {
        const result = onInput(text);
        this.chatWidget.addMessage('assistant', result);
        this.ui();
      }

      if (input.toLowerCase() === 'q') {
        this.shouldQuit = true;
      }
    }

    rl.close();
  }

  showCode(code: string, language: string = 'typescript'): void {
    console.log(`\n\`\`\`${language}`);
    console.log(code);
    console.log('```\n');
  }

  showProgress(description: string): void {
    console.log(`• ${description}...`);
  }
}

async function main() {
  const app = new App();
  app.chatWidget.addMessage('system', 'Welcome to Codex TUI');

  function handleInput(text: string): string {
    if (text === 'test') {
      app.showCode('console.log("Hello, World!");', 'typescript');
      return 'Code shown';
    }
    return `Echo: ${text}`;
  }

  await app.run(handleInput);
}

main().catch(console.error);
