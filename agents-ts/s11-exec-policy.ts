/**
 * s11-exec-policy.ts - Execution Policy
 *
 * Fine-grained control over what agents can do:
 * - Command filtering
 * - Tool whitelisting
 * - Resource limits
 * - Approval mechanism
 *
 * Codex Reference: codex/codex-rs/execpolicy/
 */

import * as childProcess from 'child_process';
import * as path from 'path';

enum PolicyResult {
  ALLOWED = 'allowed',
  DENIED = 'denied',
  NEEDS_APPROVAL = 'needs_approval',
}

interface ResourceLimits {
  maxMemoryMb: number;
  timeoutSeconds: number;
  maxFileSizeMb: number;
  maxProcesses: number;
}

interface ApprovalConfig {
  requiredFor: string[];
  autoApprove: boolean;
  timeoutSeconds: number;
}

class ExecutionPolicy {
  private static DANGEROUS_PATTERNS = [
    /rm\s+-rf\s+\//,
    /rm\s+-rf\s+~/,
    /sudo\s+rm/,
    />\s*\/dev\/sd/,
    /mkfs\./,
    /dd\s+if=.*of=\/dev\//,
    /:()\s*{\s*:\|:&\s*}\s*;:/, // Fork bomb
    /chmod\s+777\s+\//,
    /wget.*\|\s*bash/,
    /curl.*\|\s*bash/,
  ];

  allowedTools: string[];
  deniedCommands: string[];
  resourceLimits: ResourceLimits;
  approvalConfig: ApprovalConfig;

  constructor(
    allowedTools?: string[],
    deniedCommands?: string[],
    resourceLimits?: Partial<ResourceLimits>,
    approvalConfig?: Partial<ApprovalConfig>,
  ) {
    this.allowedTools = allowedTools || ['bash', 'read', 'write', 'edit', 'glob', 'grep'];
    this.deniedCommands = deniedCommands || [];
    this.resourceLimits = {
      maxMemoryMb: 512,
      timeoutSeconds: 120,
      maxFileSizeMb: 100,
      maxProcesses: 10,
      ...resourceLimits,
    };
    this.approvalConfig = {
      requiredFor: ['rm -rf', 'sudo', 'chmod', 'chown', '> /etc/', 'mkfs'],
      autoApprove: false,
      timeoutSeconds: 300,
      ...approvalConfig,
    };
  }

  checkCommand(command: string): PolicyResult {
    // Check dangerous patterns
    for (const pattern of ExecutionPolicy.DANGEROUS_PATTERNS) {
      if (pattern.test(command)) {
        return PolicyResult.DENIED;
      }
    }

    // Check denied commands
    for (const denied of this.deniedCommands) {
      if (command.includes(denied)) {
        return PolicyResult.DENIED;
      }
    }

    // Check approval required
    for (const pattern of this.approvalConfig.requiredFor) {
      if (command.includes(pattern)) {
        if (this.approvalConfig.autoApprove) {
          return PolicyResult.ALLOWED;
        }
        return PolicyResult.NEEDS_APPROVAL;
      }
    }

    return PolicyResult.ALLOWED;
  }

  checkTool(toolName: string): PolicyResult {
    if (this.allowedTools.includes(toolName)) {
      return PolicyResult.ALLOWED;
    }
    return PolicyResult.DENIED;
  }

  validateFilePath(filePath: string): PolicyResult {
    const absPath = path.resolve(filePath);
    const cwd = process.cwd();

    const dangerousPaths = ['/etc', '/root', '/boot', '/dev', '/proc', '/sys'];
    for (const dangerous of dangerousPaths) {
      if (absPath.startsWith(dangerous)) {
        return PolicyResult.DENIED;
      }
    }

    if (!absPath.startsWith(cwd)) {
      return PolicyResult.NEEDS_APPROVAL;
    }

    return PolicyResult.ALLOWED;
  }
}

class Guardian {
  private policy: ExecutionPolicy;
  private approvals: Map<string, boolean> = new Map();

  constructor(policy: ExecutionPolicy) {
    this.policy = policy;
  }

  requestApproval(action: string, reason: string): boolean {
    const actionKey = action;

    if (this.approvals.has(actionKey)) {
      return this.approvals.get(actionKey)!;
    }

    console.log(`\n${'='.repeat(50)}`);
    console.log(`Approval Required: ${reason}`);
    console.log(`Action: ${action}`);
    console.log(`${'='.repeat(50)}`);

    // In non-interactive mode, deny
    const approved = false;
    this.approvals.set(actionKey, approved);
    return approved;
  }

  executeWithPolicy(
    command: string,
    onApprove?: (command: string, output: string) => void,
    onDeny?: (command: string) => void,
  ): [PolicyResult, string | null] {
    let result = this.policy.checkCommand(command);

    if (result === PolicyResult.DENIED) {
      if (onDeny) {
        onDeny(command);
      }
      return [result, 'Command denied by policy'];
    }

    if (result === PolicyResult.NEEDS_APPROVAL) {
      const approved = this.requestApproval(command, 'Potentially dangerous command');
      if (!approved) {
        return [PolicyResult.DENIED, 'User denied approval'];
      }
      result = PolicyResult.ALLOWED;
    }

    if (result === PolicyResult.ALLOWED) {
      try {
        const output = childProcess.execSync(command, {
          cwd: process.cwd(),
          encoding: 'utf-8',
          timeout: this.policy.resourceLimits.timeoutSeconds * 1000,
          stdio: ['pipe', 'pipe', 'pipe'],
        });

        if (onApprove) {
          onApprove(command, output);
        }

        return [result, output.trim()];
      } catch (error) {
        if (error instanceof Error) {
          return [PolicyResult.DENIED, error.message];
        }
        return [PolicyResult.DENIED, 'Unknown error'];
      }
    }

    return [result, null];
  }
}

class PolicyBuilder {
  private allowedTools: string[] = [];
  private deniedCommands: string[] = [];
  private resourceLimits: Partial<ResourceLimits> = {};
  private approvalConfig: Partial<ApprovalConfig> = {};

  allowTools(...tools: string[]): PolicyBuilder {
    this.allowedTools.push(...tools);
    return this;
  }

  denyCommands(...commands: string[]): PolicyBuilder {
    this.deniedCommands.push(...commands);
    return this;
  }

  maxMemory(mb: number): PolicyBuilder {
    this.resourceLimits.maxMemoryMb = mb;
    return this;
  }

  timeout(seconds: number): PolicyBuilder {
    this.resourceLimits.timeoutSeconds = seconds;
    return this;
  }

  requireApprovalFor(...patterns: string[]): PolicyBuilder {
    this.approvalConfig.requiredFor = [
      ...(this.approvalConfig.requiredFor || []),
      ...patterns,
    ];
    return this;
  }

  autoApprove(enabled: boolean = true): PolicyBuilder {
    this.approvalConfig.autoApprove = enabled;
    return this;
  }

  build(): ExecutionPolicy {
    return new ExecutionPolicy(
      this.allowedTools.length > 0 ? this.allowedTools : undefined,
      this.deniedCommands.length > 0 ? this.deniedCommands : undefined,
      this.resourceLimits,
      this.approvalConfig,
    );
  }
}

function createDefaultPolicy(): ExecutionPolicy {
  return new PolicyBuilder()
    .allowTools('bash', 'read', 'write', 'edit', 'glob', 'grep')
    .denyCommands('rm -rf /', 'sudo rm')
    .maxMemory(512)
    .timeout(120)
    .requireApprovalFor('rm -rf', 'sudo')
    .build();
}

function createStrictPolicy(): ExecutionPolicy {
  return new PolicyBuilder()
    .allowTools('read', 'glob', 'grep')
    .maxMemory(256)
    .timeout(60)
    .build();
}

function createPermissivePolicy(): ExecutionPolicy {
  return new PolicyBuilder()
    .allowTools('bash', 'read', 'write', 'edit', 'glob', 'grep', 'http')
    .maxMemory(1024)
    .timeout(300)
    .autoApprove()
    .build();
}

function main(): void {
  console.log('s11 Execution Policy');
  console.log('-'.repeat(40));

  const policy = createDefaultPolicy();

  const testCommands = [
    'ls -la',
    'rm -rf /',
    'sudo apt update',
    'cat file.txt',
    'npm install',
  ];

  console.log('Testing command policy:');
  for (const cmd of testCommands) {
    const result = policy.checkCommand(cmd);
    console.log(`  ${cmd.padEnd(30)} -> ${result}`);
  }

  console.log('\nTesting tool policy:');
  for (const tool of ['bash', 'read', 'write', 'http']) {
    const result = policy.checkTool(tool);
    console.log(`  ${tool.padEnd(10)} -> ${result}`);
  }

  console.log('\nTesting file path policy:');
  for (const filePath of ['/etc/passwd', '/home/user/file.txt', './local/file.txt']) {
    const result = policy.validateFilePath(filePath);
    console.log(`  ${filePath.padEnd(30)} -> ${result}`);
  }

  console.log('\nResource limits:');
  console.log(`  Max memory: ${policy.resourceLimits.maxMemoryMb} MB`);
  console.log(`  Timeout: ${policy.resourceLimits.timeoutSeconds} s`);
  console.log(`  Max processes: ${policy.resourceLimits.maxProcesses}`);
}

main();
