/**
 * s10-app-server.ts - App Server Architecture
 *
 * Client-server architecture for scalability:
 * - Remote access
 * - Multiple clients
 * - Service deployment
 * - Event notifications
 *
 * Codex Reference: codex/codex-rs/app-server/
 */

import * as net from 'net';
import * as crypto from 'crypto';

enum MessageType {
  THREAD_CREATED = 'thread_created',
  THREAD_DELETED = 'thread_deleted',
  TURN_STARTED = 'turn_started',
  TURN_COMPLETED = 'turn_completed',
  TOOL_CALL_PROGRESS = 'tool_call_progress',
  ERROR = 'error',
}

interface ServerMessage {
  type: MessageType;
  data: Record<string, unknown>;
  timestamp: string;
}

interface ClientHandle {
  id: string;
  socket: net.Socket;
  connected: boolean;
}

interface Thread {
  id: string;
  messages: Array<{ role: string; content: string; timestamp: string }>;
  state: string;
  createdAt: string;
}

class ThreadStore {
  private threads: Map<string, Thread> = new Map();

  createThread(): string {
    const threadId = crypto.randomUUID().slice(0, 8);
    this.threads.set(threadId, {
      id: threadId,
      messages: [],
      state: 'active',
      createdAt: new Date().toISOString(),
    });
    return threadId;
  }

  getThread(threadId: string): Thread | undefined {
    return this.threads.get(threadId);
  }

  addMessage(threadId: string, role: string, content: string): void {
    const thread = this.threads.get(threadId);
    if (thread) {
      thread.messages.push({
        role,
        content,
        timestamp: new Date().toISOString(),
      });
    }
  }

  deleteThread(threadId: string): boolean {
    return this.threads.delete(threadId);
  }
}

class AppServer {
  private host: string;
  private port: number;
  private clients: Map<string, ClientHandle> = new Map();
  private threadStore: ThreadStore;
  private server?: net.Server;
  private handlers: Map<string, (data: unknown) => Promise<unknown>> = new Map();
  private running: boolean = false;

  constructor(host: string = 'localhost', port: number = 8080) {
    this.host = host;
    this.port = port;
    this.threadStore = new ThreadStore();
  }

  registerHandler(endpoint: string, handler: (data: unknown) => Promise<unknown>): void {
    this.handlers.set(endpoint, handler);
  }

  private async routeRequest(request: Record<string, unknown>): Promise<string> {
    const action = request.action as string;
    const timestamp = new Date().toISOString();

    const createMessage = (type: MessageType, data: Record<string, unknown>): ServerMessage => ({
      type,
      data,
      timestamp,
    });

    try {
      switch (action) {
        case 'thread/new': {
          const threadId = this.threadStore.createThread();
          const msg = createMessage(MessageType.THREAD_CREATED, { threadId });
          this.broadcast(msg);
          return JSON.stringify(msg);
        }

        case 'thread/get': {
          const threadId = request.thread_id as string;
          const thread = this.threadStore.getThread(threadId);
          if (thread) {
            return JSON.stringify(thread);
          }
          return JSON.stringify(createMessage(MessageType.ERROR, { message: 'Thread not found' }));
        }

        case 'thread/turn': {
          const threadId = request.thread_id as string;
          const content = request.content as string;

          const startMsg = createMessage(MessageType.TURN_STARTED, { threadId });
          this.broadcast(startMsg);

          this.threadStore.addMessage(threadId, 'user', content);

          let result: string;
          const turnHandler = this.handlers.get('turn');
          if (turnHandler) {
            result = (await turnHandler(content)) as string;
          } else {
            result = `Echo: ${content}`;
          }
          this.threadStore.addMessage(threadId, 'assistant', result);

          const completeMsg = createMessage(MessageType.TURN_COMPLETED, { threadId, result });
          this.broadcast(completeMsg);
          return JSON.stringify(completeMsg);
        }

        case 'thread/delete': {
          const threadId = request.thread_id as string;
          this.threadStore.deleteThread(threadId);
          const msg = createMessage(MessageType.THREAD_DELETED, { threadId });
          this.broadcast(msg);
          return JSON.stringify(msg);
        }

        case 'config/get':
          return JSON.stringify({ model: 'gpt-4', timeout: 120 });

        default:
          if (action && this.handlers.has(action)) {
            const handler = this.handlers.get(action)!;
            const result = await handler(request);
            return JSON.stringify(result);
          }
          return JSON.stringify(createMessage(MessageType.ERROR, { message: `Unknown action: ${action}` }));
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      return JSON.stringify(createMessage(MessageType.ERROR, { message: msg }));
    }
  }

  private broadcast(message: ServerMessage): void {
    const msgStr = JSON.stringify(message) + '\n';
    for (const client of this.clients.values()) {
      if (client.connected) {
        try {
          client.socket.write(msgStr);
        } catch {
          client.connected = false;
        }
      }
    }
  }

  run(): void {
    this.running = true;
    this.server = net.createServer((socket) => {
      const clientId = crypto.randomUUID().slice(0, 8);
      this.clients.set(clientId, { id: clientId, socket, connected: true });
      console.log(`Client connected: ${clientId}`);

      let buffer = '';

      socket.on('data', async (data) => {
        buffer += data.toString();
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.trim()) {
            try {
              const request = JSON.parse(line);
              const response = await this.routeRequest(request);
              socket.write(response + '\n');
            } catch {
              socket.write(JSON.stringify({
                type: MessageType.ERROR,
                data: { message: 'Invalid JSON' },
                timestamp: new Date().toISOString(),
              }) + '\n');
            }
          }
        }
      });

      socket.on('close', () => {
        this.clients.delete(clientId);
        console.log(`Client disconnected: ${clientId}`);
      });
    });

    this.server.listen(this.port, this.host, () => {
      console.log(`App Server running on ${this.host}:${this.port}`);
    });
  }

  stop(): void {
    this.running = false;
    this.server?.close();
  }
}

class AppClient {
  private host: string;
  private port: number;
  private socket?: net.Socket;
  private buffer: string = '';

  constructor(host: string = 'localhost', port: number = 8080) {
    this.host = host;
    this.port = port;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.socket = new net.Socket();
      this.socket.connect(this.port, this.host, () => {
        console.log(`Connected to server at ${this.host}:${this.port}`);
        resolve();
      });
      this.socket.on('error', reject);
    });
  }

  disconnect(): void {
    this.socket?.destroy();
  }

  async send(action: string, kwargs: Record<string, unknown> = {}): Promise<Record<string, unknown>> {
    return new Promise((resolve, reject) => {
      if (!this.socket) {
        reject(new Error('Not connected'));
        return;
      }

      const request = JSON.stringify({ action, ...kwargs }) + '\n';
      this.socket.write(request);

      const onData = (data: Buffer) => {
        this.buffer += data.toString();
        const lines = this.buffer.split('\n');
        this.buffer = lines.pop() || '';

        if (lines.length > 0) {
          this.socket!.off('data', onData);
          try {
            resolve(JSON.parse(lines[0]));
          } catch (e) {
            reject(e);
          }
        }
      };

      this.socket.on('data', onData);
    });
  }

  async createThread(): Promise<string> {
    const response = await this.send('thread/new');
    return (response.data as Record<string, unknown>)?.threadId as string || '';
  }

  async sendTurn(threadId: string, content: string): Promise<string> {
    const response = await this.send('thread/turn', { thread_id: threadId, content });
    return (response.data as Record<string, unknown>)?.result as string || '';
  }
}

function main(): void {
  const args = process.argv.slice(2);

  if (args[0] === 'client') {
    console.log('Starting client...');
    const client = new AppClient();

    client.connect()
      .then(() => client.createThread())
      .then((threadId) => {
        console.log(`Created thread: ${threadId}`);
        return client.sendTurn(threadId, 'Hello, server!');
      })
      .then((result) => {
        console.log(`Result: ${result}`);
        client.disconnect();
      })
      .catch(console.error);
  } else {
    console.log('s10 App Server Architecture');
    console.log('-'.repeat(40));
    console.log('Usage:');
    console.log('  ts-node s10-app-server.ts        # Start server');
    console.log('  ts-node s10-app-server.ts client # Run client');
    console.log();
    console.log('API Endpoints:');
    console.log('  thread/new     - Create new thread');
    console.log('  thread/get     - Get thread by ID');
    console.log('  thread/turn    - Execute turn');
    console.log('  thread/delete  - Delete thread');
    console.log('  config/get     - Get configuration');
  }
}

main();
