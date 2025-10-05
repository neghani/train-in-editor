/**
 * Theme Hook
 * Implements EPIC E1, T1.2 - Theme-aware components
 */

import { useEffect } from 'react';
import { useWebviewStore } from '../stores/webviewStore';
import { Theme } from '../types';

export function useTheme() {
  const { theme, setTheme } = useWebviewStore();

  useEffect(() => {
    // Listen for VS Code theme changes
    const handleMessage = (event: MessageEvent) => {
      if (event.data.type === 'theme-changed') {
        const newTheme = event.data.theme as Theme;
        setTheme(newTheme);
      }
    };

    window.addEventListener('message', handleMessage);

    // Request initial theme
    if (window.acquireVsCodeApi) {
      const vscode = window.acquireVsCodeApi();
      vscode.postMessage({ type: 'get-theme' });
    }

    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [setTheme]);

  return theme;
}
