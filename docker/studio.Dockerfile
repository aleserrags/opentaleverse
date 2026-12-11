FROM ghcr.io/astral-sh/uv:0.9.26 AS uv
FROM python:3.12.16-slim-bookworm
COPY --from=uv /uv /usr/local/bin/uv
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates espeak-ng ffmpeg \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /project/studio
