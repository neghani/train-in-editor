/**
 * Jest test setup
 * Configures test environment for VS Code extension testing
 */

// Mock VS Code API
const vscode = {
  window: {
    showInformationMessage: jest.fn(),
    showErrorMessage: jest.fn(),
    showWarningMessage: jest.fn(),
    showTextDocument: jest.fn(),
    withProgress: jest.fn(),
  },
  workspace: {
    workspaceFolders: [
      {
        uri: {
          fsPath: '/test/workspace'
        }
      }
    ],
    openTextDocument: jest.fn(),
    fs: {
      writeFile: jest.fn(),
      delete: jest.fn(),
    },
  },
  commands: {
    executeCommand: jest.fn(),
  },
  TreeItemCollapsibleState: {
    None: 0,
    Collapsed: 1,
    Expanded: 2,
  },
  ThemeIcon: jest.fn(),
  ProgressLocation: {
    Notification: 1,
  },
  Uri: {
    file: jest.fn((path: string) => ({ fsPath: path })),
  },
  extensions: {
    getExtension: jest.fn(),
  },
};

// Mock the vscode module
jest.mock('vscode', () => vscode, { virtual: true });

// Mock child_process
jest.mock('child_process', () => ({
  exec: jest.fn(),
}));

// Global test timeout
jest.setTimeout(15000);