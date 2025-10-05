/**
 * Local CRO Registry Service
 * Implements EPIC E2, T2.2 - Local registry with hot reload
 * 
 * AC: Load from .learnpack/ directory, Load from zip files, Index CROs by id,
 * Hot reload on file change, Surface errors in output channel
 */

import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import * as yauzl from 'yauzl';
import { CRO, CROType, ValidationResult } from '@learn/schemas';
import { croValidator } from '@learn/schemas';

export interface CROEntry {
  id: string;
  type: CROType;
  data: CRO;
  source: {
    type: 'directory' | 'zip';
    path: string;
    lastModified: Date;
  };
  validation: ValidationResult;
}

export interface PackManifest {
  id: string;
  title: string;
  description: string;
  version: string;
  author: string;
  created_at: string;
  cros: string[];
  dependencies: string[];
  tags: string[];
}

export class LocalRegistry {
  private croIndex: Map<string, CROEntry> = new Map();
  private packManifests: Map<string, PackManifest> = new Map();
  private fileWatchers: Map<string, vscode.FileSystemWatcher> = new Map();
  private outputChannel: vscode.OutputChannel;
  private settings: vscode.WorkspaceConfiguration;

  constructor() {
    this.outputChannel = vscode.window.createOutputChannel('Learn Pack Registry');
    this.settings = vscode.workspace.getConfiguration('learn');
  }

  /**
   * Initialize the registry by loading all CROs from configured paths
   * AC: Load from .learnpack/ directory, Load from zip files, Index CROs by id
   */
  async initialize(): Promise<void> {
    this.outputChannel.appendLine('Initializing local CRO registry...');
    
    try {
      // Get pack paths from settings
      const packPaths = this.settings.get<string[]>('packPaths', ['packs', 'test-packs']);
      
      // Load from each configured path
      for (const packPath of packPaths) {
        await this.loadFromPath(packPath);
      }
      
      // Set up file watchers for hot reload
      await this.setupFileWatchers();
      
      this.outputChannel.appendLine(`Registry initialized with ${this.croIndex.size} CROs from ${this.packManifests.size} packs`);
    } catch (error) {
      this.outputChannel.appendLine(`Error initializing registry: ${error}`);
      vscode.window.showErrorMessage(`Failed to initialize CRO registry: ${error}`);
    }
  }

  /**
   * Load CROs from a specific path (directory or zip file)
   */
  public async loadFromPath(packPath: string): Promise<void> {
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
    if (!workspaceRoot) {
      this.outputChannel.appendLine('No workspace folder found');
      return;
    }

    const fullPath = path.resolve(workspaceRoot, packPath);
    
    if (!fs.existsSync(fullPath)) {
      this.outputChannel.appendLine(`Path does not exist: ${fullPath}`);
      return;
    }

    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      // Check if this directory contains pack subdirectories
      const entries = fs.readdirSync(fullPath, { withFileTypes: true });
      const subdirs = entries.filter(entry => entry.isDirectory());
      
      // If there are subdirectories, scan each one as a potential pack
      if (subdirs.length > 0) {
        for (const subdir of subdirs) {
          const subdirPath = path.join(fullPath, subdir.name);
          await this.loadFromDirectory(subdirPath);
        }
      } else {
        // No subdirectories, treat this as a pack directory itself
        await this.loadFromDirectory(fullPath);
      }
    } else if (stat.isFile() && path.extname(fullPath) === '.zip') {
      await this.loadFromZip(fullPath);
    } else {
      this.outputChannel.appendLine(`Unsupported file type: ${fullPath}`);
    }
  }

  /**
   * Load CROs from a directory
   * AC: Load from .learnpack/ directory
   */
  private async loadFromDirectory(dirPath: string): Promise<void> {
    this.outputChannel.appendLine(`Loading CROs from directory: ${dirPath}`);
    
    try {
      // Look for manifest.json
      const manifestPath = path.join(dirPath, 'manifest.json');
      let manifest: PackManifest | null = null;
      
      if (fs.existsSync(manifestPath)) {
        const manifestData = fs.readFileSync(manifestPath, 'utf8');
        manifest = JSON.parse(manifestData) as PackManifest;
        this.packManifests.set(manifest.id, manifest);
        this.outputChannel.appendLine(`Loaded pack manifest: ${manifest.title} v${manifest.version}`);
      }

      // Load CROs from cros/ directory
      const crosDir = path.join(dirPath, 'cros');
      if (fs.existsSync(crosDir)) {
        const files = fs.readdirSync(crosDir).filter((file: string) => file.endsWith('.json'));
        
        for (const file of files) {
          const filePath = path.join(crosDir, file);
          await this.loadCROFromFile(filePath, 'directory', dirPath);
        }
      }

      // Load CROs from root directory (fallback)
      const files = fs.readdirSync(dirPath).filter((file: string) => 
        file.endsWith('.json') && file !== 'manifest.json'
      );
      
      for (const file of files) {
        const filePath = path.join(dirPath, file);
        await this.loadCROFromFile(filePath, 'directory', dirPath);
      }
      
    } catch (error) {
      this.outputChannel.appendLine(`Error loading directory ${dirPath}: ${error}`);
    }
  }

  /**
   * Load CROs from a zip file
   * AC: Load from zip files
   */
  private async loadFromZip(zipPath: string): Promise<void> {
    this.outputChannel.appendLine(`Loading CROs from zip: ${zipPath}`);
    
    return new Promise<void>((resolve, reject) => {
      yauzl.open(zipPath, { lazyEntries: true }, (err: Error | null, zipfile: yauzl.ZipFile | undefined) => {
        if (err) {
          this.outputChannel.appendLine(`Error opening zip ${zipPath}: ${err}`);
          reject(err);
          return;
        }

        if (!zipfile) {
          reject(new Error('Failed to open zip file'));
          return;
        }

        let manifest: PackManifest | null = null;
        const crosToLoad: Array<{ name: string; data: Buffer }> = [];

        zipfile.readEntry();
        zipfile.on('entry', (entry: yauzl.Entry) => {
          if (entry.fileName === 'manifest.json') {
            zipfile.openReadStream(entry, (err: Error | null, readStream: NodeJS.ReadableStream | undefined) => {
              if (err) {
                this.outputChannel.appendLine(`Error reading manifest: ${err}`);
                zipfile.readEntry();
                return;
              }

              let data = '';
              readStream?.on('data', (chunk: Buffer) => { data += chunk.toString(); });
              readStream?.on('end', () => {
                try {
                  manifest = JSON.parse(data) as PackManifest;
                  this.packManifests.set(manifest!.id, manifest!);
                  this.outputChannel.appendLine(`Loaded pack manifest: ${manifest!.title} v${manifest!.version}`);
                } catch (parseErr) {
                  this.outputChannel.appendLine(`Error parsing manifest: ${parseErr}`);
                }
                zipfile.readEntry();
              });
            });
          } else if (entry.fileName.startsWith('cros/') && entry.fileName.endsWith('.json')) {
            zipfile.openReadStream(entry, (err: Error | null, readStream: NodeJS.ReadableStream | undefined) => {
              if (err) {
                this.outputChannel.appendLine(`Error reading CRO: ${err}`);
                zipfile.readEntry();
                return;
              }

              let data = Buffer.alloc(0);
              readStream?.on('data', (chunk: Buffer) => { data = Buffer.concat([data, chunk]); });
              readStream?.on('end', () => {
                crosToLoad.push({ name: entry.fileName, data });
                zipfile.readEntry();
              });
            });
          } else {
            zipfile.readEntry();
          }
        });

        zipfile.on('end', async () => {
          // Load all CROs
          for (const { name, data } of crosToLoad) {
            try {
              const croData = JSON.parse(data.toString()) as CRO;
              const validation = croValidator.validateCRO(croData);
              
              const entry: CROEntry = {
                id: croData.id,
                type: croData.type,
                data: croData,
                source: {
                  type: 'zip',
                  path: zipPath,
                  lastModified: new Date()
                },
                validation
              };

              this.croIndex.set(croData.id, entry);
              
              if (!validation.valid) {
                this.outputChannel.appendLine(`Validation errors for ${croData.id}: ${validation.errors.map(e => e.message).join(', ')}`);
              }
            } catch (error) {
              this.outputChannel.appendLine(`Error parsing CRO ${name}: ${error}`);
            }
          }
          
          resolve();
        });

        zipfile.on('error', (err: Error) => {
          this.outputChannel.appendLine(`Zip file error: ${err}`);
          reject(err);
        });
      });
    });
  }

  /**
   * Load a single CRO from a file
   */
  private async loadCROFromFile(filePath: string, sourceType: 'directory' | 'zip', sourcePath: string): Promise<void> {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      const croData = JSON.parse(data) as CRO;
      const validation = croValidator.validateCRO(croData);
      
      const entry: CROEntry = {
        id: croData.id,
        type: croData.type,
        data: croData,
        source: {
          type: sourceType,
          path: sourcePath,
          lastModified: fs.statSync(filePath).mtime
        },
        validation
      };

      this.croIndex.set(croData.id, entry);
      
      if (!validation.valid) {
        this.outputChannel.appendLine(`Validation errors for ${croData.id}: ${validation.errors.map(e => e.message).join(', ')}`);
      }
    } catch (error) {
      this.outputChannel.appendLine(`Error loading CRO from ${filePath}: ${error}`);
    }
  }

  /**
   * Set up file watchers for hot reload
   * AC: Hot reload on file change
   */
  private async setupFileWatchers(): Promise<void> {
    const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri;
    if (!workspaceRoot) return;

    const packPaths = this.settings.get<string[]>('packPaths', ['.learnpack']);
    
    for (const packPath of packPaths) {
      const fullPath = vscode.Uri.joinPath(workspaceRoot, packPath);
      
      // Watch for changes in the pack directory
      const watcher = vscode.workspace.createFileSystemWatcher(
        new vscode.RelativePattern(fullPath, '**/*.json')
      );

      watcher.onDidChange(async (uri: vscode.Uri) => {
        this.outputChannel.appendLine(`File changed: ${uri.fsPath}`);
        await this.reloadCRO(uri.fsPath);
      });

      watcher.onDidCreate(async (uri: vscode.Uri) => {
        this.outputChannel.appendLine(`File created: ${uri.fsPath}`);
        await this.reloadCRO(uri.fsPath);
      });

      watcher.onDidDelete((uri: vscode.Uri) => {
        this.outputChannel.appendLine(`File deleted: ${uri.fsPath}`);
        this.removeCRO(uri.fsPath);
      });

      this.fileWatchers.set(packPath, watcher);
    }
  }

  /**
   * Reload a specific CRO file
   */
  private async reloadCRO(filePath: string): Promise<void> {
    try {
      // Determine source type and path
      const workspaceRoot = vscode.workspace.workspaceFolders?.[0]?.uri.fsPath;
      if (!workspaceRoot) return;

      const isZip = path.extname(filePath) === '.zip';
      
      if (isZip) {
        // Reload entire zip file
        await this.loadFromZip(filePath);
      } else {
        // Reload single CRO file
        const sourcePath = path.dirname(filePath);
        await this.loadCROFromFile(filePath, 'directory', sourcePath);
      }
      
      // Notify views to refresh
      this.notifyViewsRefresh();
    } catch (error) {
      this.outputChannel.appendLine(`Error reloading CRO ${filePath}: ${error}`);
    }
  }

  /**
   * Remove a CRO from the index
   */
  private removeCRO(filePath: string): void {
    // Find and remove CROs from this file
    for (const [id, entry] of this.croIndex.entries()) {
      if (entry.source.path === filePath || filePath.includes(entry.source.path)) {
        this.croIndex.delete(id);
        this.outputChannel.appendLine(`Removed CRO: ${id}`);
      }
    }
    
    this.notifyViewsRefresh();
  }

  /**
   * Notify all views to refresh
   */
  private notifyViewsRefresh(): void {
    // This would typically trigger a refresh of all tree views
    // For now, we'll just log it
    this.outputChannel.appendLine('Notifying views to refresh...');
  }

  /**
   * Get a CRO by ID
   * AC: Index CROs by id
   */
  getCRO(id: string): CROEntry | undefined {
    return this.croIndex.get(id);
  }

  /**
   * Get all CROs of a specific type
   */
  getCROsByType(type: CROType): CROEntry[] {
    return Array.from(this.croIndex.values()).filter(entry => entry.type === type);
  }

  /**
   * Get all CROs
   */
  getAllCROs(): CROEntry[] {
    return Array.from(this.croIndex.values());
  }

  /**
   * Get all pack manifests
   */
  getPackManifests(): PackManifest[] {
    return Array.from(this.packManifests.values());
  }

  /**
   * Get CROs from a specific pack
   */
  getCROsFromPack(packId: string): CROEntry[] {
    const manifest = this.packManifests.get(packId);
    if (!manifest) return [];

    return manifest.cros
      .map(croId => this.croIndex.get(croId))
      .filter((entry): entry is CROEntry => entry !== undefined);
  }

  /**
   * Search CROs by title or description
   */
  searchCROs(query: string): CROEntry[] {
    const lowercaseQuery = query.toLowerCase();
    return Array.from(this.croIndex.values()).filter(entry => 
      entry.data.title.toLowerCase().includes(lowercaseQuery) ||
      (entry.data.description && entry.data.description.toLowerCase().includes(lowercaseQuery))
    );
  }

  /**
   * Get validation errors for all CROs
   */
  getValidationErrors(): Array<{ id: string; errors: string[] }> {
    return Array.from(this.croIndex.values())
      .filter(entry => !entry.validation.valid)
      .map(entry => ({
        id: entry.id,
        errors: entry.validation.errors.map(e => e.message)
      }));
  }

  /**
   * Dispose of resources
   */
  dispose(): void {
    // Dispose of all file watchers
    for (const watcher of this.fileWatchers.values()) {
      watcher.dispose();
    }
    this.fileWatchers.clear();
    
    // Clear the registry
    this.croIndex.clear();
    this.packManifests.clear();
    
    // Dispose of output channel
    this.outputChannel.dispose();
  }
}
