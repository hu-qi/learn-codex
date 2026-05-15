/**
 * s12-advanced-features.ts - Advanced Features
 *
 * Thread storage, memories, and advanced capabilities:
 * - Thread persistence
 * - Memory management
 * - Cross-session state
 * - Usage analytics
 *
 * Codex Reference: codex/codex-rs/thread-store/
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import * as crypto from 'crypto';

interface Message {
  role: string;
  content: string;
  timestamp: string;
}

interface Thread {
  id: string;
  messages: Message[];
  state: string;
  createdAt: string;
  updatedAt: string;
  metadata: Record<string, unknown>;
}

interface Memory {
  id: string;
  content: string;
  embeddingHash?: string;
  createdAt: string;
  metadata: Record<string, unknown>;
}

interface AnalyticsEvent {
  eventType: string;
  eventData: Record<string, unknown>;
  timestamp: string;
}

class ThreadStore {
  private dbPath: string;
  private threads: Map<string, Thread> = new Map();
  private memories: Map<string, Memory> = new Map();
  private analytics: AnalyticsEvent[] = [];

  constructor(dbPath?: string) {
    this.dbPath = dbPath || path.join(os.homedir(), '.codex', 'threads.json');
    this.load();
  }

  private load(): void {
    try {
      const dir = path.dirname(this.dbPath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }

      if (fs.existsSync(this.dbPath)) {
        const data = JSON.parse(fs.readFileSync(this.dbPath, 'utf-8'));
        if (data.threads) {
          for (const [id, thread] of Object.entries(data.threads)) {
            this.threads.set(id, thread as Thread);
          }
        }
        if (data.memories) {
          for (const [id, memory] of Object.entries(data.memories)) {
            this.memories.set(id, memory as Memory);
          }
        }
      }
    } catch {
      // Ignore errors
    }
  }

  private save(): void {
    try {
      const data = {
        threads: Object.fromEntries(this.threads),
        memories: Object.fromEntries(this.memories),
      };
      fs.writeFileSync(this.dbPath, JSON.stringify(data, null, 2));
    } catch (error) {
      console.error('Failed to save:', error);
    }
  }

  saveThread(thread: Thread): void {
    thread.updatedAt = new Date().toISOString();
    this.threads.set(thread.id, thread);
    this.save();
  }

  loadThread(threadId: string): Thread | undefined {
    return this.threads.get(threadId);
  }

  listThreads(limit: number = 100): Array<{
    id: string;
    state: string;
    createdAt: string;
    updatedAt: string;
    messageCount: number;
  }> {
    return Array.from(this.threads.values())
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, limit)
      .map((t) => ({
        id: t.id,
        state: t.state,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
        messageCount: t.messages.length,
      }));
  }

  deleteThread(threadId: string): boolean {
    const result = this.threads.delete(threadId);
    if (result) {
      this.save();
    }
    return result;
  }

  addMemory(content: string, metadata?: Record<string, unknown>): string {
    const memoryId = crypto.createHash('md5').update(content).digest('hex').slice(0, 12);
    const embeddingHash = crypto.createHash('sha256').update(content).digest('hex');

    this.memories.set(memoryId, {
      id: memoryId,
      content,
      embeddingHash,
      createdAt: new Date().toISOString(),
      metadata: metadata || {},
    });

    this.save();
    return memoryId;
  }

  searchMemories(query: string, limit: number = 5): Memory[] {
    return Array.from(this.memories.values())
      .filter((m) => m.content.includes(query))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }

  getAllMemories(): Memory[] {
    return Array.from(this.memories.values()).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  trackEvent(eventType: string, eventData?: Record<string, unknown>): void {
    this.analytics.push({
      eventType,
      eventData: eventData || {},
      timestamp: new Date().toISOString(),
    });
  }

  getStats(): {
    totalThreads: number;
    totalMessages: number;
    totalMemories: number;
  } {
    let totalMessages = 0;
    for (const thread of this.threads.values()) {
      totalMessages += thread.messages.length;
    }

    return {
      totalThreads: this.threads.size,
      totalMessages,
      totalMemories: this.memories.size,
    };
  }
}

class StateManager {
  private threadStore: ThreadStore;
  private cache: Map<string, Thread> = new Map();

  constructor(threadStore: ThreadStore) {
    this.threadStore = threadStore;
  }

  getOrCreateThread(threadId: string): Thread {
    if (this.cache.has(threadId)) {
      return this.cache.get(threadId)!;
    }

    let thread = this.threadStore.loadThread(threadId);
    if (!thread) {
      thread = {
        id: threadId,
        messages: [],
        state: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {},
      };
    }

    this.cache.set(threadId, thread);
    return thread;
  }

  addMessage(threadId: string, role: string, content: string): void {
    const thread = this.getOrCreateThread(threadId);
    thread.messages.push({
      role,
      content,
      timestamp: new Date().toISOString(),
    });
    this.threadStore.saveThread(thread);
  }

  saveAll(): void {
    for (const thread of this.cache.values()) {
      this.threadStore.saveThread(thread);
    }
  }

  exportThread(threadId: string, format: 'json' | 'markdown' = 'json'): string {
    const thread = this.threadStore.loadThread(threadId);
    if (!thread) {
      return '';
    }

    if (format === 'json') {
      return JSON.stringify(thread, null, 2);
    } else {
      const lines = [`# Thread: ${thread.id}`, ''];
      for (const msg of thread.messages) {
        lines.push(`**${msg.role}**: ${msg.content}`);
        lines.push('');
      }
      return lines.join('\n');
    }
  }
}

function main(): void {
  console.log('s12 Advanced Features');
  console.log('-'.repeat(40));

  const threadStore = new ThreadStore();
  const stateManager = new StateManager(threadStore);

  const threadId = 'demo_001';
  stateManager.addMessage(threadId, 'user', 'Hello!');
  stateManager.addMessage(threadId, 'assistant', 'Hi! How can I help?');

  const thread = threadStore.loadThread(threadId);
  if (thread) {
    console.log(`Thread: ${thread.id}`);
    console.log(`Messages: ${thread.messages.length}`);
    for (const msg of thread.messages) {
      console.log(`  [${msg.role}] ${msg.content}`);
    }
  }

  const memoryId = threadStore.addMemory('User prefers TypeScript for coding');
  console.log(`\nMemory added: ${memoryId}`);

  const memories = threadStore.getAllMemories();
  console.log(`Total memories: ${memories.length}`);

  const stats = threadStore.getStats();
  console.log(`\nAnalytics:`);
  console.log(`  Threads: ${stats.totalThreads}`);
  console.log(`  Messages: ${stats.totalMessages}`);
  console.log(`  Memories: ${stats.totalMemories}`);

  const exported = stateManager.exportThread(threadId, 'markdown');
  console.log(`\nExported thread:\n${exported.slice(0, 200)}...`);
}

main();
