"""
todo-app: Simple todo list application for Codex demo.

Usage:
    codex "Add a delete method to the TodoList class"
    codex "Add persistence to save todos to a JSON file"
"""

class TodoList:
    def __init__(self):
        self.todos = []

    def add(self, task: str) -> None:
        self.todos.append({"task": task, "done": False})

    def complete(self, index: int) -> None:
        if 0 <= index < len(self.todos):
            self.todos[index]["done"] = True

    def list_all(self) -> list:
        return self.todos

if __name__ == "__main__":
    app = TodoList()
    app.add("Learn Codex CLI")
    app.add("Write a SKILL.md")
    app.complete(0)
    for t in app.list_all():
        status = "✓" if t["done"] else "○"
        print(f"  {status} {t['task']}")
