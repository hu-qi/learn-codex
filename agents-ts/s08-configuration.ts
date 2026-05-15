/**
 * s08-configuration.ts - Configuration System
 *
 * Multi-layer configuration with priority:
 * 1. Command-line args (highest)
 * 2. Environment variables
 * 3. User config (~/.codex/config.toml)
 * 4. Project config (.codex/config.toml)
 * 5. Default values (lowest)
 *
 * Codex Reference: codex/codex-rs/config/
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

interface ModelConfig {
  provider: string;
  modelId: string;
  maxTokens: number;
  temperature: number;
  baseUrl?: string;
}

interface ToolsConfig {
  enabled: string[];
  timeout: number;
}

interface SandboxConfig {
  enabled: boolean;
  timeout: number;
  maxMemory: number;
}

interface McpServerConfig {
  command: string;
  args: string[];
  env: Record<string, string>;
}

interface Config {
  model: ModelConfig;
  tools: ToolsConfig;
  sandbox: SandboxConfig;
  mcpServers: Record<string, McpServerConfig>;
}

class ConfigLayer {
  source: string;
  data: Record<string, unknown>;

  constructor(source: string, data: Record<string, unknown> = {}) {
    this.source = source;
    this.data = data;
  }

  static fromEnv(): ConfigLayer {
    const envMapping: Record<string, [string, string]> = {
      OPENAI_API_KEY: ['model', 'apiKey'],
      OPENAI_BASE_URL: ['model', 'baseUrl'],
      MODEL_ID: ['model', 'modelId'],
      MAX_TOKENS: ['model', 'maxTokens'],
      SANDBOX_TIMEOUT: ['sandbox', 'timeout'],
      SANDBOX_MEMORY: ['sandbox', 'maxMemory'],
    };

    const data: Record<string, unknown> = {};

    for (const [envKey, [section, field]] of Object.entries(envMapping)) {
      const value = process.env[envKey];
      if (value) {
        if (!data[section]) {
          data[section] = {};
        }
        (data[section] as Record<string, unknown>)[field] = value;
      }
    }

    return new ConfigLayer('environment', data);
  }
}

function defaultConfig(): Config {
  return {
    model: {
      provider: 'openai',
      modelId: 'gpt-4-turbo',
      maxTokens: 4096,
      temperature: 0.7,
    },
    tools: {
      enabled: ['bash', 'read', 'write', 'edit'],
      timeout: 120,
    },
    sandbox: {
      enabled: true,
      timeout: 120,
      maxMemory: 512,
    },
    mcpServers: {},
  };
}

class ConfigLoader {
  paths: string[];

  constructor(paths?: string[]) {
    this.paths = paths || [
      path.join(os.homedir(), '.codex', 'config.json'),
      path.join(process.cwd(), '.codex', 'config.json'),
    ];
  }

  load(): Config {
    const config = defaultConfig();
    const envLayer = ConfigLayer.fromEnv();

    this.mergeModel(config, envLayer.data);
    this.mergeTools(config, envLayer.data);
    this.mergeSandbox(config, envLayer.data);

    return config;
  }

  private mergeModel(config: Config, data: Record<string, unknown>): void {
    const model = data.model as Record<string, unknown> | undefined;
    if (model) {
      if (model.provider) config.model.provider = model.provider as string;
      if (model.modelId) config.model.modelId = model.modelId as string;
      if (model.maxTokens) config.model.maxTokens = parseInt(model.maxTokens as string, 10);
      if (model.temperature) config.model.temperature = parseFloat(model.temperature as string);
      if (model.baseUrl) config.model.baseUrl = model.baseUrl as string;
    }
  }

  private mergeTools(config: Config, data: Record<string, unknown>): void {
    const tools = data.tools as Record<string, unknown> | undefined;
    if (tools) {
      if (tools.enabled) config.tools.enabled = tools.enabled as string[];
      if (tools.timeout) config.tools.timeout = parseInt(tools.timeout as string, 10);
    }
  }

  private mergeSandbox(config: Config, data: Record<string, unknown>): void {
    const sandbox = data.sandbox as Record<string, unknown> | undefined;
    if (sandbox) {
      if (sandbox.enabled !== undefined) config.sandbox.enabled = !!sandbox.enabled;
      if (sandbox.timeout) config.sandbox.timeout = parseInt(sandbox.timeout as string, 10);
      if (sandbox.maxMemory) config.sandbox.maxMemory = parseInt(sandbox.maxMemory as string, 10);
    }
  }
}

class ConfigManager {
  config: Config;
  private watchers: ((config: Config) => void)[] = [];

  constructor(config?: Config) {
    this.config = config || new ConfigLoader().load();
  }

  get(path: string, defaultValue?: unknown): unknown {
    const parts = path.split('.');
    let obj: unknown = this.config;

    for (const part of parts) {
      if (obj && typeof obj === 'object' && part in obj) {
        obj = (obj as Record<string, unknown>)[part];
      } else {
        return defaultValue;
      }
    }

    return obj;
  }

  set(path: string, value: unknown): void {
    const parts = path.split('.');
    let obj: unknown = this.config;

    for (const part of parts.slice(0, -1)) {
      obj = (obj as Record<string, unknown>)[part];
    }

    (obj as Record<string, unknown>)[parts[parts.length - 1]] = value;
    this.notifyWatchers();
  }

  watch(callback: (config: Config) => void): void {
    this.watchers.push(callback);
  }

  private notifyWatchers(): void {
    for (const callback of this.watchers) {
      callback(this.config);
    }
  }

  toDict(): Record<string, unknown> {
    return {
      model: this.config.model,
      tools: this.config.tools,
      sandbox: this.config.sandbox,
      mcpServers: this.config.mcpServers,
    };
  }
}

function main(): void {
  const loader = new ConfigLoader();
  const config = loader.load();

  console.log('s08 Configuration System');
  console.log('-'.repeat(40));
  console.log(`Model: ${config.model.modelId}`);
  console.log(`Provider: ${config.model.provider}`);
  console.log(`Max tokens: ${config.model.maxTokens}`);
  console.log(`Tools: ${config.tools.enabled.join(', ')}`);
  console.log(`Sandbox: ${config.sandbox.enabled}`);
  console.log(`Timeout: ${config.sandbox.timeout}s`);

  const manager = new ConfigManager(config);
  console.log(`\nmodel.modelId: ${manager.get('model.modelId')}`);

  manager.set('model.maxTokens', 8192);
  console.log(`Updated maxTokens: ${config.model.maxTokens}`);
}

main();
