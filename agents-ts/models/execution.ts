/**
 * Data models for code execution results.
 */

export interface ExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  duration: number; // seconds
  memoryUsed?: number; // MB
}

export function isSuccess(result: ExecutionResult): boolean {
  return result.exitCode === 0;
}

export function getOutput(result: ExecutionResult): string {
  return result.stdout + result.stderr;
}

export function createExecutionResult(params: {
  stdout?: string;
  stderr?: string;
  exitCode: number;
  duration: number;
  memoryUsed?: number;
}): ExecutionResult {
  return {
    stdout: params.stdout ?? '',
    stderr: params.stderr ?? '',
    exitCode: params.exitCode,
    duration: params.duration,
    memoryUsed: params.memoryUsed,
  };
}
