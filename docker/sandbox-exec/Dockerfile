# Multi-stage Dockerfile for Sandbox Execution Service
FROM node:18-alpine AS base

# Install system dependencies
RUN apk add --no-cache \
    docker \
    docker-compose \
    python3 \
    py3-pip \
    openjdk11-jre \
    openjdk11-jdk \
    gcc \
    g++ \
    make \
    git

# Install Python packages
RUN pip3 install --no-cache-dir \
    numpy \
    pandas \
    matplotlib

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/sandbox-exec/package*.json ./apps/sandbox-exec/
COPY packages/*/package*.json ./packages/*/

# Install dependencies
RUN npm ci --only=production && npm cache clean --force

# Build stage
FROM base AS builder
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY apps/sandbox-exec/package*.json ./apps/sandbox-exec/
COPY packages/*/package*.json ./packages/*/

# Install all dependencies (including dev dependencies)
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build --workspace=apps/sandbox-exec

# Production stage
FROM base AS runner
WORKDIR /app

# Create non-root user
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodejs

# Copy built application
COPY --from=builder --chown=nodejs:nodejs /app/apps/sandbox-exec/dist ./dist
COPY --from=deps --chown=nodejs:nodejs /app/node_modules ./node_modules
COPY --from=deps --chown=nodejs:nodejs /app/apps/sandbox-exec/node_modules ./apps/sandbox-exec/node_modules

# Copy package files
COPY --from=builder --chown=nodejs:nodejs /app/package*.json ./
COPY --from=builder --chown=nodejs:nodejs /app/apps/sandbox-exec/package*.json ./apps/sandbox-exec/

# Create directories for code execution
RUN mkdir -p /tmp/sandbox && chown -R nodejs:nodejs /tmp/sandbox

USER nodejs

EXPOSE 3001

ENV NODE_ENV=production
ENV SANDBOX_PORT=3001

CMD ["node", "dist/main.js"]

