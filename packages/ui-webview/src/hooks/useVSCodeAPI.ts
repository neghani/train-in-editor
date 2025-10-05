/**
 * VS Code API Hook
 * Implements EPIC E1, T1.2 - Message passing with acquireVsCodeApi
 */

import { useEffect, useRef } from 'react';
import { VSCodeAPI, WebviewMessage, WebviewResponse } from '../types';

declare global {
  interface Window {
    acquireVsCodeApi: () => VSCodeAPI;
  }
}

export function useVSCodeAPI() {
  const vscodeRef = useRef<VSCodeAPI | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.acquireVsCodeApi) {
      vscodeRef.current = window.acquireVsCodeApi();
    }
  }, []);

  const postMessage = (message: WebviewMessage) => {
    if (vscodeRef.current) {
      vscodeRef.current.postMessage(message);
    }
  };

  const setState = (state: unknown) => {
    if (vscodeRef.current) {
      vscodeRef.current.setState(state);
    }
  };

  const getState = () => {
    if (vscodeRef.current) {
      return vscodeRef.current.getState();
    }
    return null;
  };

  return {
    postMessage,
    setState,
    getState,
    isAvailable: vscodeRef.current !== null
  };
}
