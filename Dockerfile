# syntax=docker/dockerfile:1
# Docent backend. Targets:
#   api      FastAPI server for the React UI (port 8000)
#   runtime  Bedrock AgentCore Runtime (port 8080, must be linux/arm64)

FROM ghcr.io/astral-sh/uv:0.14.0 AS uv

FROM python:3.14-slim AS base
COPY --from=uv /uv /usr/local/bin/uv
ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    PATH="/app/.venv/bin:$PATH" \
    PYTHONPATH=/app/src \
    PYTHONUNBUFFERED=1
# Shared libraries used by Docling's image processing
RUN apt-get update \
    && apt-get install -y --no-install-recommends libgl1 libglib2.0-0 \
    && rm -rf /var/lib/apt/lists/*
RUN useradd --create-home --uid 1000 docent
WORKDIR /app
COPY pyproject.toml uv.lock ./
RUN --mount=type=cache,target=/root/.cache/uv uv sync --locked --no-default-groups
COPY src ./src
USER docent

FROM base AS api
EXPOSE 8000
CMD ["uvicorn", "docent.api.main:app", "--host", "0.0.0.0", "--port", "8000"]

FROM base AS runtime
EXPOSE 8080
CMD ["opentelemetry-instrument", "python", "-m", "docent.agentcore.app"]
