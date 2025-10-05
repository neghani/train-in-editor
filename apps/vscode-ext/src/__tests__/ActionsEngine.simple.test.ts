/**
 * Simple tests for ActionsEngine
 * Focus on core functionality without complex mocking
 */

import { ActionsEngine, createActionsEngine } from '../services/ActionsEngine';
import { Action } from '@learn/schemas';

describe('ActionsEngine - Core Functionality', () => {
  let actionsEngine: ActionsEngine;

  beforeEach(() => {
    // Create engine with a test workspace
    actionsEngine = createActionsEngine('/tmp/test-workspace', { 
      dryRun: true, // Use dry run to avoid file system operations
      timeout: 5000 
    });
  });

  describe('Action Validation', () => {
    it('should validate action parameters correctly', async () => {
      const action: Action = {
        type: 'open'
        // Missing required path parameter
      };

      const result = await actionsEngine.executeAction(action);
      expect(result.success).toBe(false);
      expect(result.message).toContain('Path is required');
    });

    it('should handle invalid action types', async () => {
      const action = {
        type: 'invalid' as any,
        path: 'test.txt'
      };

      const result = await actionsEngine.executeAction(action);
      expect(result.success).toBe(false);
      expect(result.message).toContain('Unknown action type');
    });
  });

  describe('Dry Run Mode', () => {
    it('should execute actions in dry run mode', async () => {
      const action: Action = {
        type: 'open',
        path: 'test-file.txt'
      };

      const result = await actionsEngine.executeAction(action);
      expect(result.success).toBe(true);
      expect(result.message).toContain('[DRY RUN]');
    });

    it('should execute cmd actions in dry run mode', async () => {
      const action: Action = {
        type: 'cmd',
        cmd: 'echo "test"'
      };

      const result = await actionsEngine.executeAction(action);
      expect(result.success).toBe(true);
      expect(result.message).toContain('[DRY RUN]');
    });
  });

  describe('Context Management', () => {
    it('should update dry run mode', () => {
      expect(actionsEngine.getContext().dryRun).toBe(true);
      
      actionsEngine.setDryRun(false);
      expect(actionsEngine.getContext().dryRun).toBe(false);
    });

    it('should update timeout', () => {
      expect(actionsEngine.getContext().timeout).toBe(5000);
      
      actionsEngine.setTimeout(10000);
      expect(actionsEngine.getContext().timeout).toBe(10000);
    });
  });

  describe('Patch History', () => {
    it('should track patch history', () => {
      const history = actionsEngine.getPatchHistory();
      expect(Array.isArray(history)).toBe(true);
      expect(history).toHaveLength(0);
    });

    it('should clear patch history', () => {
      actionsEngine.clearPatchHistory();
      const history = actionsEngine.getPatchHistory();
      expect(history).toHaveLength(0);
    });

    it('should handle rollback when no patches exist', async () => {
      const result = await actionsEngine.rollbackLastPatch();
      expect(result.success).toBe(false);
      expect(result.message).toContain('No patches to rollback');
    });
  });

  describe('Multiple Actions', () => {
    it('should execute multiple actions in sequence', async () => {
      const actions: Action[] = [
        {
          type: 'open',
          path: 'test1.txt'
        },
        {
          type: 'open',
          path: 'test2.txt'
        }
      ];

      const results = await actionsEngine.executeActions(actions);
      expect(results).toHaveLength(2);
      expect(results.every(r => r.success)).toBe(true);
    });

    it('should stop on first failure for critical actions', async () => {
      const actions: Action[] = [
        {
          type: 'open',
          path: 'test.txt'
        },
        {
          type: 'open'
          // Missing required parameters - should fail
        },
        {
          type: 'open',
          path: 'test2.txt'
        }
      ];

      const results = await actionsEngine.executeActions(actions);
      expect(results).toHaveLength(2); // Should stop after second action fails
      expect(results[0].success).toBe(true);
      expect(results[1].success).toBe(false);
    });
  });

  describe('Factory Function', () => {
    it('should create engine with default options', () => {
      const engine = createActionsEngine('/test/workspace');
      const context = engine.getContext();
      
      expect(context.workspaceRoot).toBe('/test/workspace');
      expect(context.dryRun).toBe(false);
      expect(context.timeout).toBe(30000);
    });

    it('should create engine with custom options', () => {
      const engine = createActionsEngine('/test/workspace', {
        dryRun: true,
        timeout: 15000
      });
      const context = engine.getContext();
      
      expect(context.workspaceRoot).toBe('/test/workspace');
      expect(context.dryRun).toBe(true);
      expect(context.timeout).toBe(15000);
    });
  });
});
