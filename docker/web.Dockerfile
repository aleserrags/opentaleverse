FROM node:24.21.0-bookworm-slim
ENV PLAYWRIGHT_BROWSERS_PATH=/opt/playwright
RUN npm install --global pnpm@10.27.0 \
    && npx --yes playwright@1.57.0 install --with-deps --only-shell chromium \
    && apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/* /root/.npm
WORKDIR /project/apps/web
