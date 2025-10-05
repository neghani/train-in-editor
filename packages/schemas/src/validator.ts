/**
 * CRO Validator using AJV
 * Implements EPIC E2, T2.1 acceptance criteria
 */

import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { CROType, ValidationResult, ValidationError } from './types';

export class CROValidator {
  private ajv: Ajv;

  constructor() {
    this.ajv = new Ajv({ allErrors: true, strict: true });
    addFormats(this.ajv);
    this.registerSchemas();
  }

  private registerSchemas(): void {
    // Base CRO schema
    const baseCROSchema = {
      type: 'object',
      properties: {
        id: { type: 'string', minLength: 1 },
        type: { 
          type: 'string', 
          enum: ['Program', 'Lesson', 'Quiz', 'DSAProblem', 'Assessment', 'Reference'] 
        },
        version: { type: 'string', pattern: '^\\d+\\.\\d+\\.\\d+(-[a-zA-Z0-9.-]+)?(\\+[a-zA-Z0-9.-]+)?$' },
        title: { type: 'string', minLength: 1 },
        description: { type: 'string' },
        created_at: { type: 'string', format: 'date-time' },
        updated_at: { type: 'string', format: 'date-time' }
      },
      required: ['type', 'version', 'title', 'description', 'created_at', 'updated_at'],
      additionalProperties: false
    };

    // Program CRO schema
    const programCROSchema = {
      allOf: [
        { $ref: '#/definitions/baseCRO' },
        {
          type: 'object',
          properties: {
            type: { const: 'Program' },
            lessons: { 
              type: 'array', 
              items: { type: 'string' }, 
              minItems: 1 
            },
            prerequisites: { 
              type: 'array', 
              items: { type: 'string' }, 
              nullable: true 
            },
            estimated_duration: { type: 'number', minimum: 1 },
            difficulty: { 
              type: 'string', 
              enum: ['beginner', 'intermediate', 'advanced'] 
            },
            tags: { 
              type: 'array', 
              items: { type: 'string' } 
            }
          },
          required: ['lessons', 'estimated_duration', 'difficulty', 'tags']
        }
      ]
    };

    // Lesson CRO schema
    const lessonCROSchema = {
      allOf: [
        { $ref: '#/definitions/baseCRO' },
        {
          type: 'object',
          properties: {
            type: { const: 'Lesson' },
            steps: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  kind: { type: 'string', enum: ['instruction', 'task'] },
                  text: { type: 'string' },
                  actions: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        type: { type: 'string', enum: ['open', 'insert', 'run', 'applyPatch'] },
                        target: { type: 'string' },
                        value: { type: 'string' }
                      },
                      required: ['type', 'target']
                    }
                  },
                  checks: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        type: { type: 'string', enum: ['file', 'ast', 'cli', 'http'] },
                        predicate: { type: 'string' },
                        expected: { type: 'string' }
                      },
                      required: ['type', 'predicate']
                    }
                  }
                },
                required: ['id', 'kind', 'text']
              },
              minItems: 1
            },
            knowledgeChecks: {
              type: 'array',
              items: { type: 'string' }
            },
            references: {
              type: 'array',
              items: { type: 'string' }
            }
          },
          required: ['steps']
        }
      ]
    };

    // DSA Problem CRO schema
    const dsaProblemCROSchema = {
      allOf: [
        { $ref: '#/definitions/baseCRO' },
        {
          type: 'object',
          properties: {
            type: { const: 'DSAProblem' },
            statement: { type: 'string' },
            langs: { 
              type: 'array', 
              items: { type: 'string' }, 
              minItems: 1 
            },
            io: {
              type: 'object',
              properties: {
                input: { type: 'string' },
                output: { type: 'string' },
                examples: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      input: { type: 'string' },
                      output: { type: 'string' }
                    },
                    required: ['input', 'output']
                  }
                }
              },
              required: ['input', 'output'],
              additionalProperties: false
            },
            constraints: { type: 'string' },
            hints: {
              type: 'array',
              items: { type: 'string' }
            },
            difficulty: { 
              type: 'string', 
              enum: ['easy', 'medium', 'hard'] 
            },
            tags: { 
              type: 'array', 
              items: { type: 'string' } 
            }
          },
          required: ['statement', 'langs', 'io', 'difficulty', 'tags']
        }
      ]
    };

    // Assessment CRO schema
    const assessmentCROSchema = {
      allOf: [
        { $ref: '#/definitions/baseCRO' },
        {
          type: 'object',
          properties: {
            type: { const: 'Assessment' },
            problems: { 
              type: 'array', 
              items: { type: 'string' }, 
              minItems: 1 
            },
            time_limit: { type: 'number', minimum: 1 },
            passing_score: { type: 'number', minimum: 0, maximum: 100 },
            attempts_allowed: { type: 'number', minimum: 1 },
            integrity_checks: {
              type: 'object',
              properties: {
                plagiarism_detection: { type: 'boolean' },
                time_tracking: { type: 'boolean' },
                screen_recording: { type: 'boolean' }
              }
            }
          },
          required: ['problems', 'time_limit', 'passing_score', 'attempts_allowed', 'integrity_checks']
        }
      ]
    };

    // Reference CRO schema
    const referenceCROSchema = {
      allOf: [
        { $ref: '#/definitions/baseCRO' },
        {
          type: 'object',
          properties: {
            type: { const: 'Reference' },
            url: { type: 'string', format: 'uri' },
            author: { type: 'string', nullable: true },
            date: { type: 'string', format: 'date', nullable: true },
            license: { type: 'string' },
            concepts: {
              type: 'array',
              items: { type: 'string' }
            },
            quotes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  text: { type: 'string' },
                  page: { type: 'number' }
                },
                required: ['text']
              }
            },
            embedding: {
              type: 'object',
              properties: {
                model: { type: 'string' },
                vector: { type: 'array', items: { type: 'number' } }
              }
            }
          },
          required: ['url', 'license', 'concepts']
        }
      ]
    };

    // Quiz CRO schema
    const quizCROSchema = {
      allOf: [
        { $ref: '#/definitions/baseCRO' },
        {
          type: 'object',
          properties: {
            type: { const: 'Quiz' },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  kind: { type: 'string', enum: ['mcq', 'short-answer', 'code'] },
                  prompt: { type: 'string' },
                  choices: {
                    type: 'array',
                    items: { type: 'string' }
                  },
                  answerIndex: { type: 'number' },
                  answer: { type: 'string' },
                  rationale: { type: 'string' }
                },
                required: ['id', 'kind', 'prompt']
              },
              minItems: 1
            },
            time_limit: { type: 'number', minimum: 1 },
            passing_score: { type: 'number', minimum: 0, maximum: 100 }
          },
          required: ['questions']
        }
      ]
    };

    // Register all schemas
    this.ajv.addSchema(baseCROSchema, 'baseCRO');
    this.ajv.addSchema(programCROSchema, 'programCRO');
    this.ajv.addSchema(lessonCROSchema, 'lessonCRO');
    this.ajv.addSchema(dsaProblemCROSchema, 'dsaProblemCRO');
    this.ajv.addSchema(assessmentCROSchema, 'assessmentCRO');
    this.ajv.addSchema(referenceCROSchema, 'referenceCRO');
    this.ajv.addSchema(quizCROSchema, 'quizCRO');
  }

  /**
   * Validate a CRO against its schema
   * AC: Validates CRO structure and content
   */
  validateCRO(cro: unknown): ValidationResult {
    try {
      const croObj = cro as Record<string, unknown>;
      const croType = croObj['type'] as CROType;
      
      if (!croType) {
        return {
          valid: false,
          errors: [{ message: 'CRO type is required', path: 'type' }]
        };
      }

      const schemaName = this.getSchemaName(croType);
      const validate = this.ajv.getSchema(schemaName);
      
      if (!validate) {
        return {
          valid: false,
          errors: [{ message: `Schema not found for type: ${croType}`, path: 'type' }]
        };
      }

      const valid = validate(cro);
      
      if (valid) {
        return { valid: true, errors: [] };
      } else {
        const errors: ValidationError[] = (validate.errors || []).map(error => ({
          message: error.message || 'Validation error',
          path: error.instancePath || error.schemaPath || 'unknown'
        }));
        
        return { valid: false, errors };
      }
    } catch (error) {
      return {
        valid: false,
        errors: [{ 
          message: `Validation error: ${error instanceof Error ? error.message : 'Unknown error'}`, 
          path: 'unknown' 
        }]
      };
    }
  }

  /**
   * Get schema name for CRO type
   */
  private getSchemaName(type: CROType): string {
    const schemaMap: Record<CROType, string> = {
      'Program': 'programCRO',
      'Lesson': 'lessonCRO',
      'DSAProblem': 'dsaProblemCRO',
      'Assessment': 'assessmentCRO',
      'Reference': 'referenceCRO',
      'Quiz': 'quizCRO'
    };
    
    return schemaMap[type] || 'baseCRO';
  }

  /**
   * Validate multiple CROs
   * AC: Batch validation support
   */
  validateCROs(cros: unknown[]): ValidationResult[] {
    return cros.map(cro => this.validateCRO(cro));
  }

  /**
   * Get validation errors for a specific path
   * AC: Detailed error reporting
   */
  getErrorsForPath(cro: unknown, path: string): ValidationError[] {
    const result = this.validateCRO(cro);
    return result.errors.filter(error => error.path.includes(path));
  }
}

// Export singleton instance
export const croValidator = new CROValidator();