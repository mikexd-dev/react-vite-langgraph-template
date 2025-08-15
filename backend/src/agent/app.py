# mypy: disable - error - code = "no-untyped-def,misc"
import pathlib
import os
from fastapi import FastAPI, Response
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Dict, Any, List
from datetime import datetime

# Define the FastAPI app
app = FastAPI()

# CORS: allow Vercel (or other) origins via env var CORS_ALLOWED_ORIGINS (comma-separated)
_allowed = os.getenv("CORS_ALLOWED_ORIGINS")
allow_origins = (
    [o.strip() for o in _allowed.split(",") if o.strip()] if _allowed else ["*"]
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health():
    return {"ok": True}


# Mock API Endpoints for Testing Custom Routes
class TestInput(BaseModel):
    message: str
    data: Dict[str, Any] = {}


@app.get("/api/mock-data")
async def get_mock_data():
    """Test endpoint to verify custom routes work alongside LangGraph API."""
    return {
        "status": "success",
        "message": "This is a custom mock endpoint working alongside LangGraph!",
        "timestamp": datetime.now().isoformat(),
        "data": {
            "test_items": ["item1", "item2", "item3"],
            "version": "1.0.0",
            "is_custom_endpoint": True
        }
    }


@app.post("/api/test-echo")
async def test_echo(input_data: TestInput):
    """Echo endpoint to test POST requests with custom routes."""
    return {
        "status": "success",
        "echo": {
            "message": input_data.message,
            "data": input_data.data
        },
        "timestamp": datetime.now().isoformat(),
        "processed_by": "custom_endpoint"
    }


@app.get("/api/info")
async def get_api_info():
    """Provides information about available custom endpoints."""
    return {
        "custom_endpoints": [
            {
                "path": "/api/mock-data",
                "method": "GET",
                "description": "Returns mock test data"
            },
            {
                "path": "/api/test-echo", 
                "method": "POST",
                "description": "Echoes back the input data"
            },
            {
                "path": "/api/info",
                "method": "GET",
                "description": "This endpoint - lists all custom endpoints"
            }
        ],
        "note": "These custom endpoints coexist with LangGraph's default API routes like /threads, /assistants, and /runs"
    }


def create_frontend_router(build_dir="../frontend/dist"):
    """Creates a router to serve the React frontend.

    Args:
        build_dir: Path to the React build directory relative to this file.

    Returns:
        A Starlette application serving the frontend.
    """
    build_path = pathlib.Path(__file__).parent.parent.parent / build_dir

    if not build_path.is_dir() or not (build_path / "index.html").is_file():
        print(
            f"WARN: Frontend build directory not found or incomplete at {build_path}. Serving frontend will likely fail."
        )
        # Return a dummy router if build isn't ready
        from starlette.routing import Route

        async def dummy_frontend(request):
            return Response(
                "Frontend not built. Run 'npm run build' in the frontend directory.",
                media_type="text/plain",
                status_code=503,
            )

        return Route("/{path:path}", endpoint=dummy_frontend)

    return StaticFiles(directory=build_path, html=True)


# Mount the frontend under /app to not conflict with the LangGraph API routes
app.mount(
    "/app",
    create_frontend_router(),
    name="frontend",
)
