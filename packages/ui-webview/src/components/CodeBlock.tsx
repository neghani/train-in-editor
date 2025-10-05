/**
 * Code Block Component
 * Implements EPIC E1, T1.2 - Theme-aware, resize-safe components
 */

import React, { useState } from 'react';
import { CodeBlockProps } from '../types';
import { useTheme } from '../hooks/useTheme';

export const CodeBlock: React.FC<CodeBlockProps> = ({
  language,
  code,
  showLineNumbers = false,
  maxHeight = '300px',
  className = '',
  ...props
}) => {
  const theme = useTheme();
  const [copied, setCopied] = useState(false);

  const containerStyles: React.CSSProperties = {
    backgroundColor: theme.colors.background,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '4px',
    overflow: 'hidden',
    maxHeight,
    ...props
  };

  const headerStyles: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
    backgroundColor: theme.colors.surface,
    borderBottom: `1px solid ${theme.colors.border}`,
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary
  };

  const codeStyles: React.CSSProperties = {
    fontFamily: 'var(--vscode-editor-font-family, "Consolas", "Monaco", "Courier New", monospace)',
    fontSize: theme.typography.fontSize.sm,
    lineHeight: '1.5',
    padding: theme.spacing.md,
    margin: 0,
    overflow: 'auto',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word'
  };

  const copyButtonStyles: React.CSSProperties = {
    background: 'none',
    border: 'none',
    color: theme.colors.primary,
    cursor: 'pointer',
    fontSize: theme.typography.fontSize.sm,
    padding: theme.spacing.xs,
    borderRadius: '2px',
    transition: 'background-color 0.2s ease'
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy code:', err);
    }
  };

  const formatCode = (code: string, showLineNumbers: boolean) => {
    if (!showLineNumbers) return code;
    
    const lines = code.split('\n');
    return lines
      .map((line, index) => `${(index + 1).toString().padStart(3, ' ')} | ${line}`)
      .join('\n');
  };

  return (
    <div style={containerStyles} className={`code-block ${className}`}>
      <div style={headerStyles}>
        <span>{language}</span>
        <button
          style={copyButtonStyles}
          onClick={handleCopy}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = theme.colors.surface;
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre style={codeStyles}>
        <code>{formatCode(code, showLineNumbers)}</code>
      </pre>
    </div>
  );
};
