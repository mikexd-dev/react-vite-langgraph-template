# Backend-only Dockerfile (no frontend build)
# Builds and serves FastAPI app + LangGraph graph

FROM docker.io/langchain/langgraph-api:3.11

# Optional: install UV for deterministic installs
RUN apt-get update && apt-get install -y curl && \
    curl -LsSf https://astral.sh/uv/install.sh | sh && \
    apt-get clean && rm -rf /var/lib/apt/lists/*
ENV PATH="/root/.local/bin:$PATH"

# Copy backend source only
WORKDIR /deps/backend
ADD backend/ /deps/backend

# Install backend deps with UV (respect base image constraints)
RUN uv pip install --system pip setuptools wheel && \
    PYTHONDONTWRITEBYTECODE=1 UV_SYSTEM_PYTHON=1 uv pip install --system -c /api/constraints.txt -e .

# Set app entrypoints for langgraph-api runtime
ENV LANGGRAPH_HTTP='{"app": "/deps/backend/src/agent/app.py:app"}'
ENV LANGSERVE_GRAPHS='{"agent": "/deps/backend/src/agent/graph.py:graph"}'

# Provide a default DB so the server boots (override via env in Render)
# For persistence across deploys, mount a Render Persistent Disk at /data
RUN mkdir -p /data
ENV DATABASE_URI=sqlite+aiosqlite:////data/langgraph.db

# Expose the port used by langgraph-api
EXPOSE 8123

# Default workdir
WORKDIR /deps/backend
