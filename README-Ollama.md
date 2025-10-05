# Ollama Integration for Train-in-Editor

This document explains how to set up and use Ollama with Gemma3 for the Train-in-Editor project, replacing the previous OpenAI implementation.

## Overview

The Train-in-Editor project now uses Ollama as the AI backend for:
- **AI Coach**: Answering programming questions with context-aware responses
- **RAG (Retrieval-Augmented Generation)**: Searching knowledge base and providing citations
- **Diagram Synthesis**: Generating Mermaid diagrams from repository summaries
- **Code Analysis**: Understanding code context and suggesting improvements

## Prerequisites

1. **Ollama installed** on your system
2. **Gemma2:9b model** downloaded
3. **nomic-embed-text model** for embeddings
4. **Node.js 18+** and **pnpm** for the API server

## Quick Setup

### 1. Install Ollama

Visit [ollama.ai](https://ollama.ai/download) and install Ollama for your platform.

### 2. Run the Setup Script

```bash
# Make the setup script executable
chmod +x scripts/setup-ollama.sh

# Run the setup script
./scripts/setup-ollama.sh
```

This script will:
- Check if Ollama is installed
- Start the Ollama service
- Download the required models (Gemma2:9b and nomic-embed-text)
- Verify the setup

### 3. Configure Environment

Copy the environment file and update the Ollama settings:

```bash
# For API server
cp apps/api-server/env.example apps/api-server/.env

# For root environment
cp env.example .env
```

Update the following variables in your `.env` files:

```env
# Ollama Configuration
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=gemma2:9b
EMBEDDING_MODEL=nomic-embed-text
```

### 4. Install Dependencies and Start

```bash
# Install dependencies
pnpm install

# Start the API server
cd apps/api-server
pnpm run dev
```

## Configuration Options

### Ollama Models

The system is configured to use:
- **Main Model**: `gemma2:9b` - For text generation, coaching, and diagram synthesis
- **Embedding Model**: `nomic-embed-text` - For RAG search and similarity matching

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `OLLAMA_BASE_URL` | `http://localhost:11434` | Ollama server URL |
| `OLLAMA_MODEL` | `gemma2:9b` | Main language model |
| `EMBEDDING_MODEL` | `nomic-embed-text` | Embedding model for RAG |

### Alternative Models

You can use different models by updating the environment variables:

```env
# For a smaller, faster model
OLLAMA_MODEL=gemma2:2b

# For a larger, more capable model
OLLAMA_MODEL=gemma2:27b

# For different embedding models
EMBEDDING_MODEL=all-minilm
```

## API Endpoints

The following endpoints now use Ollama:

### RAG Search
```http
GET /rag/search?q=your-query&track=optional-track
```

### AI Coach
```http
POST /rag/coach/answer
Content-Type: application/json

{
  "question": "How do I fix this Git merge conflict?",
  "croId": "optional-content-id",
  "repoState": {
    "workspace": "my-project",
    "currentFile": "src/main.js",
    "gitStatus": {
      "branch": "feature-branch",
      "changes": 3
    }
  }
}
```

### Diagram Synthesis
```http
POST /rag/diagram/synthesize
Content-Type: application/json

{
  "repoSummary": {
    "structure": "React app with TypeScript",
    "components": ["App", "Header", "Footer"],
    "dependencies": ["react", "typescript"]
  }
}
```

## VS Code Extension Integration

The VS Code extension automatically uses the Ollama-powered API when you:

1. **Ask the AI Coach**: Use the command palette (`Ctrl+Shift+P`) and search for "Ask AI Coach"
2. **Search Knowledge Base**: Use the RAG search functionality
3. **Generate Diagrams**: Request diagram synthesis from repository analysis

## Health Monitoring

Check the API health to see Ollama status:

```bash
curl http://localhost:3000/healthz
```

Response includes AI service status:
```json
{
  "status": "healthy",
  "services": {
    "database": "up",
    "email": "up", 
    "storage": "up",
    "ai": "up"
  }
}
```

## Troubleshooting

### Ollama Not Running
```bash
# Start Ollama service
ollama serve

# Check if running
curl http://localhost:11434/api/tags
```

### Model Not Found
```bash
# List available models
ollama list

# Pull the required model
ollama pull gemma2:9b
ollama pull nomic-embed-text
```

### API Connection Issues
1. Verify Ollama is running on port 11434
2. Check the `OLLAMA_BASE_URL` environment variable
3. Ensure the API server can reach Ollama (no firewall blocking)

### Performance Issues
- Use a smaller model like `gemma2:2b` for faster responses
- Increase system RAM if using larger models
- Consider using GPU acceleration if available

## Development

### Adding New AI Features

To add new AI-powered features:

1. **Extend the OllamaService** in `apps/api-server/src/services/ollama.ts`
2. **Add new API endpoints** in the routes
3. **Update the VS Code extension** to use the new endpoints

### Customizing Prompts

The system uses structured prompts for different tasks. You can customize them in the OllamaService:

- **Coach prompts**: Focus on educational explanations
- **Diagram prompts**: Emphasize Mermaid syntax
- **RAG prompts**: Optimize for search relevance

## Security Considerations

- Ollama runs locally, so your data stays on your machine
- No API keys or external services required
- Models are downloaded once and cached locally
- Consider network security if exposing Ollama over the network

## Performance Tips

1. **Use appropriate model sizes** for your hardware
2. **Enable GPU acceleration** if available
3. **Monitor memory usage** with larger models
4. **Cache frequently used responses** in the application layer

## Migration from OpenAI

If migrating from OpenAI:

1. **Remove OpenAI API keys** from environment files
2. **Update environment variables** to use Ollama settings
3. **Test all AI features** to ensure they work with Ollama
4. **Update any hardcoded OpenAI references** in the code

## Support

For issues with:
- **Ollama installation**: Check [Ollama documentation](https://ollama.ai/docs)
- **Model downloads**: Use `ollama pull <model-name>`
- **API integration**: Check the Train-in-Editor logs and health endpoint
- **VS Code extension**: Verify API connectivity and Ollama service status

## Next Steps

1. **Set up vector database** for proper RAG implementation
2. **Add model fine-tuning** for domain-specific responses
3. **Implement response caching** for better performance
4. **Add model switching** in the UI for different use cases
