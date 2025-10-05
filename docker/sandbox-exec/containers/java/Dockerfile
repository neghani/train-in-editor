# Java Sandbox Container
FROM openjdk:11-jre-alpine

# Install additional tools
RUN apk add --no-cache bash

# Create sandbox user
RUN adduser -D -s /bin/sh sandbox

# Set working directory
WORKDIR /sandbox

# Copy common test utilities
COPY --chown=sandbox:sandbox ./test-utils /sandbox/test-utils

# Switch to sandbox user
USER sandbox

# Set Java options for resource limits
ENV JAVA_OPTS="-Xmx128m -Xms64m"

# Default command
CMD ["java"]

