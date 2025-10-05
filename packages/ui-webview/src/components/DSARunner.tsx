/**
 * DS&A Runner Component
 * Implements EPIC E1, T1.2 - DS&A Runner panel
 */

import React, { useState, useEffect } from 'react';
import { DSARunnerProps } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useVSCodeAPI } from '../hooks/useVSCodeAPI';
import { Card } from './Card';
import { Button } from './Button';
import { CodeBlock } from './CodeBlock';

export const DSARunner: React.FC<DSARunnerProps> = ({
  problem,
  language,
  onLanguageChange,
  onRunSample,
  onSubmit
}) => {
  const theme = useTheme();
  const { postMessage } = useVSCodeAPI();
  const [code, setCode] = useState('');
  const [selectedExample, setSelectedExample] = useState(0);
  const [output, setOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verdict, setVerdict] = useState<string>('');

  useEffect(() => {
    // Initialize with starter code for the selected language
    setCode(getStarterCode(language));
  }, [language]);

  const getStarterCode = (lang: string): string => {
    const starterCodes: Record<string, string> = {
      'ts': `function solution(input: number[]): number[] {
  // Your solution here
  return [];
}`,
      'py': `def solution(input):
    # Your solution here
    return []`,
      'java': `public class Solution {
    public int[] solution(int[] input) {
        // Your solution here
        return new int[0];
    }
}`,
      'cpp': `#include <vector>
using namespace std;

vector<int> solution(vector<int>& input) {
    // Your solution here
    return {};
}`
    };
    return starterCodes[lang] || starterCodes['ts'];
  };

  const handleRunSample = async () => {
    if (!problem.examples[selectedExample]) return;

    setIsRunning(true);
    setOutput('');
    
    try {
      const result = await onRunSample(problem.examples[selectedExample].in);
      setOutput(JSON.stringify(result, null, 2));
    } catch (error) {
      setOutput(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    setVerdict('');
    
    try {
      const result = await onSubmit(code);
      setVerdict(JSON.stringify(result, null, 2));
    } catch (error) {
      setVerdict(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getVerdictColor = (verdict: string) => {
    if (verdict.includes('AC')) return theme.colors.success;
    if (verdict.includes('WA')) return theme.colors.error;
    if (verdict.includes('TLE')) return theme.colors.warning;
    if (verdict.includes('RE')) return theme.colors.error;
    if (verdict.includes('CE')) return theme.colors.error;
    return theme.colors.text;
  };

  return (
    <div style={{ display: 'flex', height: '100%', gap: theme.spacing.md }}>
      {/* Problem Description */}
      <div style={{
        width: '400px',
        backgroundColor: theme.colors.surface,
        borderRight: `1px solid ${theme.colors.border}`,
        padding: theme.spacing.md,
        overflowY: 'auto'
      }}>
        <h3 style={{
          fontSize: theme.typography.fontSize.lg,
          fontWeight: '600',
          color: theme.colors.text,
          margin: `0 0 ${theme.spacing.md} 0`
        }}>
          {problem.title}
        </h3>

        <Card title="Problem Statement">
          <p style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.text,
            lineHeight: '1.5',
            margin: 0
          }}>
            {problem.statement}
          </p>
        </Card>

        <Card title="Examples">
          {problem.examples.map((example, index) => (
            <div key={index} style={{
              marginBottom: theme.spacing.md,
              padding: theme.spacing.sm,
              backgroundColor: theme.colors.background,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '4px'
            }}>
              <div style={{ display: 'flex', gap: theme.spacing.sm, marginBottom: theme.spacing.sm }}>
                <Button
                  size="sm"
                  variant={selectedExample === index ? 'primary' : 'outline'}
                  onClick={() => setSelectedExample(index)}
                >
                  Example {index + 1}
                </Button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: theme.spacing.sm }}>
                <div>
                  <strong>Input:</strong>
                  <CodeBlock
                    language="text"
                    code={example.in}
                    showLineNumbers={false}
                    maxHeight="100px"
                  />
                </div>
                <div>
                  <strong>Output:</strong>
                  <CodeBlock
                    language="text"
                    code={example.out}
                    showLineNumbers={false}
                    maxHeight="100px"
                  />
                </div>
              </div>
            </div>
          ))}
        </Card>

        <Card title="Constraints">
          <div style={{ fontSize: theme.typography.fontSize.sm, color: theme.colors.text }}>
            <p><strong>Input:</strong> {problem.io.input}</p>
            <p><strong>Output:</strong> {problem.io.output}</p>
            <p><strong>Difficulty:</strong> {problem.difficulty}</p>
          </div>
        </Card>
      </div>

      {/* Code Editor and Output */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
        {/* Language Selector */}
        <div style={{ display: 'flex', gap: theme.spacing.sm, alignItems: 'center' }}>
          <label style={{
            fontSize: theme.typography.fontSize.sm,
            color: theme.colors.text,
            fontWeight: '500'
          }}>
            Language:
          </label>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value)}
            style={{
              padding: theme.spacing.sm,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '4px',
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              fontSize: theme.typography.fontSize.sm
            }}
          >
            {problem.langs.map(lang => (
              <option key={lang} value={lang}>
                {lang.toUpperCase()}
              </option>
            ))}
          </select>
        </div>

        {/* Code Editor */}
        <Card title="Code Editor">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            style={{
              width: '100%',
              height: '300px',
              fontFamily: 'var(--vscode-editor-font-family, "Consolas", "Monaco", "Courier New", monospace)',
              fontSize: theme.typography.fontSize.sm,
              padding: theme.spacing.sm,
              border: `1px solid ${theme.colors.border}`,
              borderRadius: '4px',
              backgroundColor: theme.colors.background,
              color: theme.colors.text,
              resize: 'vertical'
            }}
            placeholder="Write your solution here..."
          />
        </Card>

        {/* Actions */}
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <Button
            variant="outline"
            onClick={handleRunSample}
            loading={isRunning}
            disabled={isRunning}
          >
            {isRunning ? 'Running...' : 'Run Sample'}
          </Button>
          
          <Button
            variant="primary"
            onClick={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting || !code.trim()}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </Button>
        </div>

        {/* Output */}
        {(output || verdict) && (
          <Card title="Output">
            {output && (
              <div style={{ marginBottom: theme.spacing.md }}>
                <h5 style={{
                  fontSize: theme.typography.fontSize.sm,
                  fontWeight: '500',
                  color: theme.colors.textSecondary,
                  margin: `0 0 ${theme.spacing.sm} 0`
                }}>
                  Sample Output:
                </h5>
                <CodeBlock
                  language="json"
                  code={output}
                  showLineNumbers={false}
                  maxHeight="150px"
                />
              </div>
            )}
            
            {verdict && (
              <div>
                <h5 style={{
                  fontSize: theme.typography.fontSize.sm,
                  fontWeight: '500',
                  color: theme.colors.textSecondary,
                  margin: `0 0 ${theme.spacing.sm} 0`
                }}>
                  Verdict:
                </h5>
                <div style={{
                  padding: theme.spacing.sm,
                  backgroundColor: theme.colors.background,
                  border: `1px solid ${theme.colors.border}`,
                  borderRadius: '4px',
                  color: getVerdictColor(verdict),
                  fontFamily: 'monospace',
                  fontSize: theme.typography.fontSize.sm
                }}>
                  <pre style={{ margin: 0, whiteSpace: 'pre-wrap' }}>{verdict}</pre>
                </div>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
};
