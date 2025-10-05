/**
 * Train-in-Editor VS Code Extension
 * 
 * Implements EPIC E1 - VS Code Extension Shell
 * Based on implementation_plan.md specifications
 */

import * as vscode from 'vscode';
import { VSCodeCommand, ExtensionState, ExtensionSettings } from '@learn/types';
import { CommandManager } from './commands/CommandManager';
import { ViewProvider } from './providers/ViewProvider';
import { StateManager } from './providers/StateManager';
import { ApiClient } from './utils/ApiClient';
import { LocalRegistry } from './services/LocalRegistry';

let extensionContext: vscode.ExtensionContext;
let commandManager: CommandManager;
let viewProvider: ViewProvider;
let stateManager: StateManager;
let apiClient: ApiClient;
let localRegistry: LocalRegistry;

export async function activate(context: vscode.ExtensionContext): Promise<void> {
  extensionContext = context;

  // Initialize core services
  stateManager = new StateManager(context);
  apiClient = new ApiClient('http://localhost:3005');
  localRegistry = new LocalRegistry();
  commandManager = new CommandManager(stateManager, apiClient, localRegistry);
  viewProvider = new ViewProvider(stateManager, apiClient, localRegistry);

  // Register commands
  await registerCommands(context);

  // Register views
  await registerViews(context);

  // Initialize local registry
  await localRegistry.initialize();

  // Initialize state
  await initializeState();

  // Initialize status bar
  updateStatusBar();

  // Register configuration change listener
  registerConfigurationListener(context);

  // Show welcome message
  vscode.window.showInformationMessage('Train-in-Editor is now active!');

  console.log('Train-in-Editor extension activated');
}

export function deactivate(): void {
  // Dispose of local registry
  if (localRegistry) {
    localRegistry.dispose();
  }
  
  console.log('Train-in-Editor extension deactivated');
}

/**
 * Register all VS Code commands
 * AC: Commands appear, views render mock data, state persisted in context.globalState
 */
async function registerCommands(context: vscode.ExtensionContext): Promise<void> {
  const commands: VSCodeCommand[] = [
    'learn.generateProgram',
    'learn.syncPrograms',
    'learn.selectProgram',
    'learn.startLesson',
    'learn.runCheck',
    'learn.nextStep',
    'learn.askCoach',
    'learn.applyPatch',
    'learn.startDSA',
    'learn.runSample',
    'learn.submit',
    'learn.renderDiagram',
    'learn.importPack',
    'learn.exportPack'
  ];

  for (const command of commands) {
    const disposable = vscode.commands.registerCommand(command, (...args: any[]) => {
      return commandManager.executeCommand(command, ...args);
    });
    context.subscriptions.push(disposable);
  }
}

/**
 * Register all views
 * AC: Views render mock data
 */
async function registerViews(context: vscode.ExtensionContext): Promise<void> {
  // Programs view
  const programsProvider = viewProvider.createProgramsProvider();
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('learn.programs', programsProvider)
  );

  // Lessons view
  const lessonsProvider = viewProvider.createLessonsProvider();
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('learn.lessons', lessonsProvider)
  );

  // Progress view
  const progressProvider = viewProvider.createProgressProvider();
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('learn.progress', progressProvider)
  );

  // DS&A view
  const dsaProvider = viewProvider.createDSAProvider();
  context.subscriptions.push(
    vscode.window.registerTreeDataProvider('learn.dsa', dsaProvider)
  );
}

/**
 * Initialize extension state
 * AC: State persisted in context.globalState
 */
async function initializeState(): Promise<void> {
  // Load settings
  const settings = getExtensionSettings();
  await stateManager.updateSettings(settings);

  // Set initial context
  await vscode.commands.executeCommand('setContext', 'learn.hasProgram', false);
  await vscode.commands.executeCommand('setContext', 'learn.inLesson', false);
  await vscode.commands.executeCommand('setContext', 'learn.canSubmit', false);
  await vscode.commands.executeCommand('setContext', 'learn.inAssessment', false);

  // Load saved state
  const savedState = extensionContext.globalState.get<ExtensionState>('extensionState');
  if (savedState) {
    await stateManager.restoreState(savedState);
  }
}

/**
 * Get extension settings from VS Code configuration
 * AC: Reads/writes config; status bar shows connection state
 */
function getExtensionSettings(): ExtensionSettings {
  const config = vscode.workspace.getConfiguration('learn');
  
  return {
    apiBaseUrl: config.get<string>('apiBaseUrl') || 'http://localhost:3000',
    telemetryOptIn: config.get<boolean>('telemetryOptIn') || false,
    packPaths: config.get<string[]>('packPaths') || ['.learnpack'],
    theme: 'auto', // Will be set based on VS Code theme
    language: 'en'
  };
}

/**
 * Update status bar with connection state
 */
function updateStatusBar(): void {
  const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
  
  // Check API connection
  apiClient.checkHealth().then(healthy => {
    if (healthy) {
      statusBarItem.text = '$(check) Learn API Connected';
      statusBarItem.color = 'green';
    } else {
      statusBarItem.text = '$(error) Learn API Disconnected';
      statusBarItem.color = 'red';
    }
  });

  statusBarItem.show();
}

/**
 * Register configuration change listener
 * AC: Reads/writes config; status bar shows connection state
 */
function registerConfigurationListener(context: vscode.ExtensionContext): void {
  // Listen for configuration changes
  const configChangeListener = vscode.workspace.onDidChangeConfiguration((event: vscode.ConfigurationChangeEvent) => {
    if (event.affectsConfiguration('learn')) {
      // Update settings when configuration changes
      const settings = getExtensionSettings();
      stateManager.updateSettings(settings);
      
      // Update API client base URL if changed
      if (event.affectsConfiguration('learn.apiBaseUrl')) {
        apiClient.setBaseUrl(settings.apiBaseUrl);
        // Update status bar to reflect new connection
        updateStatusBar();
      }
      
      console.log('Learn configuration updated:', settings);
    }
  });

  context.subscriptions.push(configChangeListener);
}
