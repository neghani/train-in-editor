#!/usr/bin/env node

/**
 * Test script for Ollama integration
 * Verifies that Ollama is working correctly with the Train-in-Editor API
 */

const fetch = require('node-fetch');

const API_BASE = 'http://localhost:3000';
const OLLAMA_BASE = 'http://localhost:11434';

async function testOllamaConnection() {
  console.log('🔍 Testing Ollama connection...');
  
  try {
    const response = await fetch(`${OLLAMA_BASE}/api/tags`);
    const data = await response.json();
    
    const models = data.models || [];
    const gemmaModel = models.find(m => m.name.includes('gemma2:9b'));
    const embedModel = models.find(m => m.name.includes('nomic-embed-text'));
    
    if (gemmaModel) {
      console.log('✅ Gemma2:9b model found');
    } else {
      console.log('❌ Gemma2:9b model not found. Run: ollama pull gemma2:9b');
    }
    
    if (embedModel) {
      console.log('✅ nomic-embed-text model found');
    } else {
      console.log('❌ nomic-embed-text model not found. Run: ollama pull nomic-embed-text');
    }
    
    return gemmaModel && embedModel;
  } catch (error) {
    console.log('❌ Ollama connection failed:', error.message);
    return false;
  }
}

async function testAPIConnection() {
  console.log('🔍 Testing API server connection...');
  
  try {
    const response = await fetch(`${API_BASE}/healthz`);
    const data = await response.json();
    
    if (data.services.ai === 'up') {
      console.log('✅ API server with Ollama integration is healthy');
      return true;
    } else {
      console.log('❌ API server AI service is down');
      return false;
    }
  } catch (error) {
    console.log('❌ API server connection failed:', error.message);
    return false;
  }
}

async function testAICoach() {
  console.log('🔍 Testing AI Coach functionality...');
  
  try {
    const response = await fetch(`${API_BASE}/rag/coach/answer`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        question: 'What is Git and how does it work?',
        repoState: {
          workspace: 'test-project',
          currentFile: 'README.md'
        }
      })
    });
    
    const data = await response.json();
    
    if (data.success && data.data.explanation) {
      console.log('✅ AI Coach is working');
      console.log('📝 Sample response:', data.data.explanation.substring(0, 100) + '...');
      return true;
    } else {
      console.log('❌ AI Coach failed:', data.error || 'Unknown error');
      return false;
    }
  } catch (error) {
    console.log('❌ AI Coach test failed:', error.message);
    return false;
  }
}

async function testRAGSearch() {
  console.log('🔍 Testing RAG search functionality...');
  
  try {
    const response = await fetch(`${API_BASE}/rag/search?q=git%20basics`);
    const data = await response.json();
    
    if (data.success && data.data.hits) {
      console.log('✅ RAG search is working');
      console.log('📚 Found', data.data.hits.length, 'results');
      return true;
    } else {
      console.log('❌ RAG search failed:', data.error || 'Unknown error');
      return false;
    }
  } catch (error) {
    console.log('❌ RAG search test failed:', error.message);
    return false;
  }
}

async function testDiagramSynthesis() {
  console.log('🔍 Testing diagram synthesis...');
  
  try {
    const response = await fetch(`${API_BASE}/rag/diagram/synthesize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        repoSummary: {
          structure: 'Simple React application',
          components: ['App', 'Header', 'Footer'],
          dependencies: ['react', 'typescript']
        }
      })
    });
    
    const data = await response.json();
    
    if (data.success && data.data.mermaid) {
      console.log('✅ Diagram synthesis is working');
      console.log('📊 Generated diagram preview:', data.data.mermaid.substring(0, 100) + '...');
      return true;
    } else {
      console.log('❌ Diagram synthesis failed:', data.error || 'Unknown error');
      return false;
    }
  } catch (error) {
    console.log('❌ Diagram synthesis test failed:', error.message);
    return false;
  }
}

async function main() {
  console.log('🚀 Testing Ollama Integration for Train-in-Editor\n');
  
  const tests = [
    { name: 'Ollama Connection', fn: testOllamaConnection },
    { name: 'API Connection', fn: testAPIConnection },
    { name: 'AI Coach', fn: testAICoach },
    { name: 'RAG Search', fn: testRAGSearch },
    { name: 'Diagram Synthesis', fn: testDiagramSynthesis }
  ];
  
  const results = [];
  
  for (const test of tests) {
    console.log(`\n--- ${test.name} ---`);
    const passed = await test.fn();
    results.push({ name: test.name, passed });
  }
  
  console.log('\n📊 Test Results Summary:');
  console.log('========================');
  
  let allPassed = true;
  for (const result of results) {
    const status = result.passed ? '✅ PASS' : '❌ FAIL';
    console.log(`${status} ${result.name}`);
    if (!result.passed) allPassed = false;
  }
  
  console.log('\n' + '='.repeat(40));
  if (allPassed) {
    console.log('🎉 All tests passed! Ollama integration is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the output above for details.');
    console.log('\nTroubleshooting:');
    console.log('1. Make sure Ollama is running: ollama serve');
    console.log('2. Check if models are installed: ollama list');
    console.log('3. Verify API server is running: curl http://localhost:3000/healthz');
  }
}

// Run the tests
main().catch(console.error);
