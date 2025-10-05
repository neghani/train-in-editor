/**
 * @learn/schemas - Content Resource Objects (CRO) schemas and validation
 * 
 * This package provides:
 * - TypeScript types for all CRO types
 * - JSON Schema validation using AJV
 * - Version validation with semantic versioning
 * - Batch validation utilities
 * 
 * Based on implementation_plan.md EPIC E2 specifications
 */

export * from './types';
export * from './validator';

// Re-export commonly used items for convenience
export { croValidator } from './validator';
export type { CRO, CROType, ValidationResult, ValidationError } from './types';
