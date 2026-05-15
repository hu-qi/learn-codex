"""
Data models for Task management.

This module defines task structures for tracking work items,
including status, dependencies, and file persistence.
"""

from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class TaskStatus(str, Enum):
    """Task execution status."""
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class Task(BaseModel):
    """Task model for tracking work items."""
    id: str = Field(..., description="Unique task ID")
    title: str = Field(..., description="Task title")
    description: Optional[str] = Field(None, description="Task description")
    status: TaskStatus = Field(default=TaskStatus.PENDING)
    
    dependencies: List[str] = Field(default_factory=list, description="Task IDs this depends on")
    
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    assignee: Optional[str] = Field(None, description="Assigned agent/person")
    
    file_path: Optional[str] = Field(None, description="Persistence file path")
    
    def mark_in_progress(self) -> None:
        """Mark task as in progress."""
        self.status = TaskStatus.IN_PROGRESS
        self.updated_at = datetime.now()
    
    def mark_completed(self) -> None:
        """Mark task as completed."""
        self.status = TaskStatus.COMPLETED
        self.updated_at = datetime.now()
    
    def mark_failed(self) -> None:
        """Mark task as failed."""
        self.status = TaskStatus.FAILED
        self.updated_at = datetime.now()
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "task-001",
                "title": "Implement agent loop",
                "description": "Create basic agent loop with bash tool",
                "status": "pending",
                "dependencies": []
            }
        }
