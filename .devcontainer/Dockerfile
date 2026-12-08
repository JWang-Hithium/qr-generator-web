FROM mcr.microsoft.com/devcontainers/typescript-node:5-26-trixie@sha256:fa6520fb01b8971e78312715c39672e7299f6abdb040e4b444b42ea0b7cd44d9

USER root

RUN apt-get update \
	&& apt-get install -y --no-install-recommends fd-find \
	&& ln -s "$(command -v fdfind)" /usr/local/bin/fd \
	&& rm -rf /var/lib/apt/lists/*

RUN npm install --global pnpm@12.21.0 playwright@1.65.2 \
	&& PLAYWRIGHT_BROWSERS_PATH=/ms-playwright playwright install --with-deps chromium \
	&& chmod -R a+rX /ms-playwright

ENV PLAYWRIGHT_BROWSERS_PATH=/ms-playwright
