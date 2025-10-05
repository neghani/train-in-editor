/**
 * @learn/types - Shared TypeScript types for Train-in-Editor
 * 
 * This package provides:
 * - API request/response types
 * - VS Code extension types
 * - Common interfaces and enums
 * - Type guards and utilities
 * 
 * Based on implementation_plan.md and PRINCIPLES.md
 */

export * from './api';
export * from './vscode';

// Re-export commonly used types
export type { User, Program, ApiResponse, ApiError } from './api';
export type { VSCodeCommand, VSCodeContext, ExtensionState } from './vscode';
