"""
Data models for code execution results.

This module defines structures for capturing execution output,
including stdout, stderr, timing, and resource usage.
"""

from typing import Optional
from pydantic import BaseModel, Field


class ExecutionResult(BaseModel):
    """Result of code execution."""
    stdout: str = Field(default="", description="Standard output")
    stderr: str = Field(default="", description="Standard error")
    exit_code: int = Field(..., description="Exit code")
    duration: float = Field(..., description="Execution duration in seconds")
    memory_used: Optional[int] = Field(None, description="Memory used in MB")
    
    @property
    def success(self) -> bool:
        """Check if execution succeeded."""
        return self.exit_code == 0
    
    @property
    def output(self) -> str:
        """Get combined output."""
        return self.stdout + self.stderr
    
    class Config:
        json_schema_extra = {
            "example": {
                "stdout": "Hello, World!",
                "stderr": "",
                "exit_code": 0,
                "duration": 0.05,
                "memory_used": 15
            }
        }
