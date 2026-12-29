# One image with the server and the built website.

FROM node:24-slim AS build
WORKDIR /app
# Packages first: Docker reuses this slow step until a package file changes.
COPY package.json package-lock.json .npmrc ./
COPY server/package.json server/prisma.config.ts server/
COPY server/prisma server/prisma
COPY web/package.json web/
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-slim
# Prisma needs OpenSSL to run the migrations.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production
WORKDIR /app
COPY package.json package-lock.json .npmrc ./
COPY server/package.json server/prisma.config.ts server/
COPY server/prisma server/prisma
COPY web/package.json web/
# Only what the server needs to run: no test or build tools.
RUN npm ci --omit=dev --workspace server && npm cache clean --force
COPY server/sample-files server/sample-files
COPY --from=build /app/server/dist server/dist
COPY --from=build /app/web/dist web/dist
RUN mkdir storage-local && chown node storage-local

# Do not run as root.
USER node
WORKDIR /app/server
EXPOSE 3000
# Update the database first, then start. "exec" lets the server receive the stop signal.
CMD ["sh", "-c", "node ../node_modules/prisma/build/index.js migrate deploy && exec node dist/main.js"]
