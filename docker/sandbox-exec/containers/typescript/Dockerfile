# TypeScript/Node.js Sandbox Container
FROM node:18-alpine

# Install TypeScript and ts-node globally
RUN npm install -g typescript ts-node @types/node

# Install common packages for DS&A problems
RUN npm install -g \
    lodash \
    @types/lodash \
    jest \
    @types/jest

# Create sandbox user
RUN adduser -D -s /bin/sh sandbox

# Set working directory
WORKDIR /sandbox

# Copy common test utilities
COPY --chown=sandbox:sandbox ./test-utils /sandbox/test-utils

# Switch to sandbox user
USER sandbox

# Set resource limits (handled by Docker)
ENV NODE_OPTIONS="--max-old-space-size=128"

# Default command
CMD ["node"]

