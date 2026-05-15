"""
Data models for Course management.

This module defines the core data structures for courses, including
course metadata, status tracking, and change records.
"""

from enum import Enum
from typing import List, Dict, Optional
from pydantic import BaseModel, Field
from datetime import datetime


class CourseStatus(str, Enum):
    """Course publication status."""
    DRAFT = "draft"
    REVIEW = "review"
    PUBLISHED = "published"


class ChangeRecord(BaseModel):
    """Record of changes between course versions."""
    component: str = Field(..., description="Changed component name")
    before: str = Field(..., description="State before change")
    after: str = Field(..., description="State after change")
    
    class Config:
        json_schema_extra = {
            "example": {
                "component": "tools",
                "before": "bash only",
                "after": "bash + read + write"
            }
        }


class Course(BaseModel):
    """Course model representing a single lesson in the tutorial."""
    id: str = Field(..., pattern=r"^s\d{2}$", description="Course ID (s01-s12)")
    name: str = Field(..., max_length=50, description="Course name in English")
    quote: str = Field(..., max_length=100, description="Core quote/motto")
    status: CourseStatus = Field(default=CourseStatus.DRAFT)
    
    problem: str = Field(..., description="Problem description")
    solution: str = Field(..., description="Solution description")
    changes: List[ChangeRecord] = Field(default_factory=list)
    
    python_file: str = Field(..., description="Python implementation path")
    typescript_file: str = Field(..., description="TypeScript implementation path")
    docs: Dict[str, str] = Field(default_factory=dict, description="Multi-language docs")
    
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    
    class Config:
        json_schema_extra = {
            "example": {
                "id": "s01",
                "name": "the-agent-loop",
                "quote": "One loop & Bash is all you need",
                "status": "published",
                "problem": "Language models cannot directly interact with the real world",
                "solution": "Use a loop to continuously call tools until done",
                "python_file": "agents/s01_agent_loop.py",
                "typescript_file": "agents-ts/s01-agent-loop.ts"
            }
        }
