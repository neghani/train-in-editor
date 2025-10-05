# Python Sandbox Container
FROM python:3.11-alpine

# Install common packages for DS&A problems
RUN pip install --no-cache-dir \
    numpy \
    pandas \
    matplotlib \
    pytest \
    black \
    flake8

# Create sandbox user
RUN adduser -D -s /bin/sh sandbox

# Set working directory
WORKDIR /sandbox

# Copy common test utilities
COPY --chown=sandbox:sandbox ./test-utils /sandbox/test-utils

# Switch to sandbox user
USER sandbox

# Set Python path
ENV PYTHONPATH=/sandbox
ENV PYTHONUNBUFFERED=1

# Default command
CMD ["python3"]

