/**
 * Tests for ActionsEngine
 * Tests all action types: open, insert, run, applyPatch
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { ActionsEngine, createActionsEngine } from '../services/ActionsEngine';
import { Action } from '@learn/schemas';

describe('ActionsEngine', () => {
  let tempDir: string;
  let actionsEngine: ActionsEngine;

  beforeEach(() => {
    // Create temporary directory for tests
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'actions-engine-test-'));
    actionsEngine = createActionsEngine(tempDir, { dryRun: false, timeout: 5000 });
  });

  afterEach(() => {
    // Clean up temporary directory
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
  });

  describe('executeAction', () => {
    it('should execute open action and create file', async () => {
      const action: Action = {
        type: 'open',
        path: 'test-file.txt'
      };

      const result = await actionsEngine.executeAction(action);

      expect(result.success).toBe(true);
      expect(result.message).toContain('Opened file');
      expect(fs.existsSync(path.join(tempDir, 'test-file.txt'))).toBe(true);
    });

    it('should execute insert action and add content', async () => {
      const filePath = path.join(tempDir, 'test-file.txt');
      fs.writeFileSync(filePath, 'Hello ');

      const action: Action = {
        type: 'insert',
        path: 'test-file.txt',
        content: 'World!'
      };

      const result = await actionsEngine.executeAction(action);

      expect(result.success).toBe(true);
      expect(result.message).toContain('Inserted content');
      
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content).toBe('Hello World!');
    });

    it('should execute cmd action and run command', async () => {
      const action: Action = {
        type: 'cmd',
        cmd: 'echo "Hello from command"'
      };

      const result = await actionsEngine.executeAction(action);

      expect(result.success).toBe(true);
      expect(result.message).toContain('Command executed successfully');
      expect(result.data).toHaveProperty('stdout');
      expect((result.data as any).stdout).toContain('Hello from command');
    }, 15000);

    it('should execute applyPatch action', async () => {
      const filePath = path.join(tempDir, 'test-file.txt');
      fs.writeFileSync(filePath, 'Line 1\nLine 2\nLine 3');

      const patch = `@@ -1,3 +1,4 @@
 Line 1
+New line
 Line 2
 Line 3`;

      const action: Action = {
        type: 'applyPatch',
        path: 'test-file.txt',
        patch: patch
      };

      const result = await actionsEngine.executeAction(action);

      expect(result.success).toBe(true);
      expect(result.message).toContain('Applied patch');
      
      const content = fs.readFileSync(filePath, 'utf8');
      expect(content).toContain('New line');
    });

    it('should handle dry run mode', async () => {
      actionsEngine.setDryRun(true);

      const action: Action = {
        type: 'open',
        path: 'dry-run-test.txt'
      };

      const result = await actionsEngine.executeAction(action);

      expect(result.success).toBe(true);
      expect(result.message).toContain('[DRY RUN]');
      expect(fs.existsSync(path.join(tempDir, 'dry-run-test.txt'))).toBe(false);
    });

    it('should handle invalid action type', async () => {
      const action = {
        type: 'invalid' as any,
        path: 'test.txt'
      };

      const result = await actionsEngine.executeAction(action);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Unknown action type');
    });

    it('should handle missing required parameters', async () => {
      const action: Action = {
        type: 'open'
        // Missing path
      };

      const result = await actionsEngine.executeAction(action);

      expect(result.success).toBe(false);
      expect(result.message).toContain('Path is required');
    });
  });

  describe('executeActions', () => {
    it('should execute multiple actions in sequence', async () => {
      const actions: Action[] = [
        {
          type: 'open',
          path: 'multi-test.txt'
        },
        {
          type: 'insert',
          path: 'multi-test.txt',
          content: 'First line\n'
        },
        {
          type: 'insert',
          path: 'multi-test.txt',
          content: 'Second line\n'
        }
      ];

      const results = await actionsEngine.executeActions(actions);

      expect(results).toHaveLength(3);
      expect(results.every(r => r.success)).toBe(true);
      
      const content = fs.readFileSync(path.join(tempDir, 'multi-test.txt'), 'utf8');
      expect(content).toBe('First line\nSecond line\n');
    });

    it('should stop on first failure for critical actions', async () => {
      const actions: Action[] = [
        {
          type: 'open',
          path: 'test.txt'
        },
        {
          type: 'insert'
          // Missing required parameters - should fail
        },
        {
          type: 'insert',
          path: 'test.txt',
          content: 'This should not execute'
        }
      ];

      const results = await actionsEngine.executeActions(actions);

      expect(results).toHaveLength(2); // Should stop after second action fails
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
    });
  });

  describe('rollbackLastPatch', () => {
    it('should rollback the last applied patch', async () => {
      const filePath = path.join(tempDir, 'rollback-test.txt');
      fs.writeFileSync(filePath, 'Original content');

      // Apply a patch
      const action: Action = {
        type: 'insert',
        path: 'rollback-test.txt',
        content: 'Modified content'
      };

      await actionsEngine.executeAction(action);
      expect(fs.readFileSync(filePath, 'utf8')).toBe('Original contentModified content');

      // Rollback
      const rollbackResult = await actionsEngine.rollbackLastPatch();
      expect(rollbackResult.success).toBe(true);
      expect(fs.readFileSync(filePath, 'utf8')).toBe('Original content');
    });

    it('should handle rollback when no patches exist', async () => {
      const result = await actionsEngine.rollbackLastPatch();
      expect(result.success).toBe(false);
      expect(result.message).toContain('No patches to rollback');
    });
  });

  describe('patch history', () => {
    it('should track patch history', async () => {
      const filePath = path.join(tempDir, 'history-test.txt');
      fs.writeFileSync(filePath, 'Original');

      // Apply multiple patches
      await actionsEngine.executeAction({
        type: 'insert',
        path: 'history-test.txt',
        content: '1'
      });

      await actionsEngine.executeAction({
        type: 'insert',
        path: 'history-test.txt',
        content: '2'
      });

      const history = actionsEngine.getPatchHistory();
      expect(history).toHaveLength(2);
      expect(history[0].path).toContain('history-test.txt');
      expect(history[1].path).toContain('history-test.txt');
    });

    it('should clear patch history', async () => {
      const filePath = path.join(tempDir, 'clear-test.txt');
      fs.writeFileSync(filePath, 'Original');

      await actionsEngine.executeAction({
        type: 'insert',
        path: 'clear-test.txt',
        content: 'Modified'
      });

      expect(actionsEngine.getPatchHistory()).toHaveLength(1);

      actionsEngine.clearPatchHistory();
      expect(actionsEngine.getPatchHistory()).toHaveLength(0);
    });
  });

  describe('context management', () => {
    it('should update dry run mode', () => {
      expect(actionsEngine.getContext().dryRun).toBe(false);
      
      actionsEngine.setDryRun(true);
      expect(actionsEngine.getContext().dryRun).toBe(true);
    });

    it('should update timeout', () => {
      expect(actionsEngine.getContext().timeout).toBe(5000);
      
      actionsEngine.setTimeout(10000);
      expect(actionsEngine.getContext().timeout).toBe(10000);
    });
  });

  describe('createActionsEngine', () => {
    it('should create engine with default options', () => {
      const engine = createActionsEngine(tempDir);
      const context = engine.getContext();
      
      expect(context.workspaceRoot).toBe(tempDir);
      expect(context.dryRun).toBe(false);
      expect(context.timeout).toBe(30000);
    });

    it('should create engine with custom options', () => {
      const engine = createActionsEngine(tempDir, {
        dryRun: true,
        timeout: 15000
      });
      const context = engine.getContext();
      
      expect(context.workspaceRoot).toBe(tempDir);
      expect(context.dryRun).toBe(true);
      expect(context.timeout).toBe(15000);
    });
  });
});