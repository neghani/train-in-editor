#!/bin/bash
# Launch VS Code Extension in Development Mode

echo "🚀 Launching Train-in-Editor Extension in Development Mode..."
echo ""

# Build the extension first
echo "📦 Building extension..."
cd /Users/ganeshkumar/Projects/integrated-teaching-model/apps/vscode-ext
pnpm run build

if [ $? -eq 0 ]; then
  echo "✅ Build successful!"
  echo ""
  echo "🔧 Launching VS Code Extension Host..."
  echo ""
  
  # Launch VS Code with extension development mode
  code --extensionDevelopmentPath=/Users/ganeshkumar/Projects/integrated-teaching-model/apps/vscode-ext \
       /Users/ganeshkumar/Projects/integrated-teaching-model
  
  echo ""
  echo "✨ Extension launched!"
  echo ""
  echo "In the new VS Code window:"
  echo "  1. Press Cmd+Shift+P"
  echo "  2. Type: Learn: Generate Learning Program with AI"
  echo "  3. Enter a topic (e.g., 'Python Basics')"
  echo "  4. Wait for AI to generate your program!"
else
  echo "❌ Build failed!"
  exit 1
fi

