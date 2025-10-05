#!/bin/bash

# Setup script for Ollama with Gemma3 for Train-in-Editor
# This script helps you set up Ollama with the correct model

echo "🚀 Setting up Ollama for Train-in-Editor..."

# Check if Ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "❌ Ollama is not installed. Please install it first:"
    echo "   Visit: https://ollama.ai/download"
    echo "   Or run: curl -fsSL https://ollama.ai/install.sh | sh"
    exit 1
fi

echo "✅ Ollama is installed"

# Check if Ollama service is running
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "⚠️  Ollama service is not running. Starting it..."
    ollama serve &
    sleep 5
fi

echo "✅ Ollama service is running"

# Pull the Gemma2 model (9B parameter version)
echo "📥 Pulling Gemma2:9b model (this may take a while)..."
ollama pull gemma2:9b

# Pull the embedding model
echo "📥 Pulling nomic-embed-text model for embeddings..."
ollama pull nomic-embed-text

echo "✅ Models downloaded successfully!"

# Test the setup
echo "🧪 Testing the setup..."
if ollama list | grep -q "gemma2:9b"; then
    echo "✅ Gemma2:9b model is available"
else
    echo "❌ Failed to verify Gemma2:9b model"
    exit 1
fi

if ollama list | grep -q "nomic-embed-text"; then
    echo "✅ nomic-embed-text model is available"
else
    echo "❌ Failed to verify nomic-embed-text model"
    exit 1
fi

echo ""
echo "🎉 Ollama setup complete!"
echo ""
echo "Your Ollama configuration:"
echo "  - Base URL: http://localhost:11434"
echo "  - Main Model: gemma2:9b"
echo "  - Embedding Model: nomic-embed-text"
echo ""
echo "You can now start the Train-in-Editor API server with:"
echo "  cd apps/api-server && npm run dev"
echo ""
echo "The AI coach and RAG features will now use your local Ollama instance!"
