#!/bin/bash
# Test AI Program Generation

echo "🧪 Testing AI Program Generation..."
echo ""
echo "📡 Calling API endpoint..."

response=$(curl -s -X POST "http://localhost:3005/rag/generate-program" \
  -H "Content-Type: application/json" \
  -d '{"topic": "Git Basics"}' \
  --max-time 180)

echo ""
echo "📋 Response:"
echo "$response" | jq '.' 2>/dev/null || echo "$response"

if echo "$response" | jq -e '.success' > /dev/null 2>&1; then
  program_title=$(echo "$response" | jq -r '.data.program.title')
  lesson_count=$(echo "$response" | jq -r '.data.lessons | length')
  echo ""
  echo "✅ SUCCESS!"
  echo "   Program: $program_title"
  echo "   Lessons: $lesson_count"
else
  echo ""
  echo "❌ FAILED"
  echo "   Check the server logs for details"
fi

