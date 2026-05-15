"""
rest-api: Minimal REST API project for Codex demo.

Usage:
    codex "Add PUT and DELETE endpoints"
    codex "Add request validation with pydantic"
    codex "Add authentication middleware"
"""

from http.server import HTTPServer, BaseHTTPRequestHandler
import json

TODOS = [{"id": 1, "title": "Learn Codex", "done": False}]

class APIHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/todos":
            self._json_response(200, TODOS)
        else:
            self._json_response(404, {"error": "Not found"})

    def do_POST(self):
        if self.path == "/todos":
            body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
            todo = {"id": len(TODOS) + 1, "title": body.get("title", ""), "done": False}
            TODOS.append(todo)
            self._json_response(201, todo)

    def _json_response(self, status, data):
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(json.dumps(data).encode())

if __name__ == "__main__":
    server = HTTPServer(("localhost", 8080), APIHandler)
    print("API running at http://localhost:8080")
    server.serve_forever()
