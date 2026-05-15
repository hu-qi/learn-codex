/**
 * Data models for Task management.
 */

export enum TaskStatus {
  Pending = 'pending',
  InProgress = 'in_progress',
  Completed = 'completed',
  Failed = 'failed',
  Cancelled = 'cancelled',
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;

  dependencies: string[];

  createdAt: Date;
  updatedAt: Date;
  assignee?: string;

  filePath?: string;
}

export function createTask(params: {
  id: string;
  title: string;
  description?: string;
  dependencies?: string[];
  assignee?: string;
}): Task {
  return {
    ...params,
    dependencies: params.dependencies ?? [],
    status: TaskStatus.Pending,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}

export function markInProgress(task: Task): Task {
  return {
    ...task,
    status: TaskStatus.InProgress,
    updatedAt: new Date(),
  };
}

export function markCompleted(task: Task): Task {
  return {
    ...task,
    status: TaskStatus.Completed,
    updatedAt: new Date(),
  };
}

export function markFailed(task: Task): Task {
  return {
    ...task,
    status: TaskStatus.Failed,
    updatedAt: new Date(),
  };
}
