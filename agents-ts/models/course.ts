/**
 * Data models for Course management.
 */

export enum CourseStatus {
  Draft = 'draft',
  Review = 'review',
  Published = 'published',
}

export interface ChangeRecord {
  component: string;
  before: string;
  after: string;
}

export interface Course {
  id: string; // pattern: /^s\d{2}$/
  name: string; // max 50 chars
  quote: string; // max 100 chars
  status: CourseStatus;

  problem: string;
  solution: string;
  changes: ChangeRecord[];

  pythonFile: string;
  typescriptFile: string;
  docs: Record<string, string>;

  createdAt: Date;
  updatedAt: Date;
}

export function createCourse(params: {
  id: string;
  name: string;
  quote: string;
  problem: string;
  solution: string;
  pythonFile: string;
  typescriptFile: string;
}): Course {
  return {
    ...params,
    status: CourseStatus.Draft,
    changes: [],
    docs: {},
    createdAt: new Date(),
    updatedAt: new Date(),
  };
}
