/**
 * Lesson Player Component
 * Implements EPIC E1, T1.2 - Lesson Player panel
 */

import React, { useState, useEffect } from 'react';
import { LessonPlayerProps } from '../types';
import { useTheme } from '../hooks/useTheme';
import { useVSCodeAPI } from '../hooks/useVSCodeAPI';
import { Card } from './Card';
import { Button } from './Button';
import { CodeBlock } from './CodeBlock';

export const LessonPlayer: React.FC<LessonPlayerProps> = ({
  lesson,
  currentStep,
  onStepChange,
  onCheckRun,
  onNextStep
}) => {
  const theme = useTheme();
  const { postMessage } = useVSCodeAPI();
  const [selectedStep, setSelectedStep] = useState(currentStep || lesson.steps[0]?.id);
  const [stepStatus, setStepStatus] = useState<Record<string, 'pending' | 'completed' | 'failed'>>({});
  const [runningCheck, setRunningCheck] = useState(false);

  const currentStepData = lesson.steps.find(step => step.id === selectedStep);

  useEffect(() => {
    if (currentStep) {
      setSelectedStep(currentStep);
    }
  }, [currentStep]);

  const handleStepSelect = (stepId: string) => {
    setSelectedStep(stepId);
    onStepChange(stepId);
  };

  const handleRunCheck = async () => {
    if (!selectedStep) return;

    setRunningCheck(true);
    try {
      const success = await onCheckRun(selectedStep);
      setStepStatus(prev => ({
        ...prev,
        [selectedStep]: success ? 'completed' : 'failed'
      }));
    } catch (error) {
      setStepStatus(prev => ({
        ...prev,
        [selectedStep]: 'failed'
      }));
    } finally {
      setRunningCheck(false);
    }
  };

  const handleNextStep = () => {
    const currentIndex = lesson.steps.findIndex(step => step.id === selectedStep);
    if (currentIndex < lesson.steps.length - 1) {
      const nextStep = lesson.steps[currentIndex + 1];
      handleStepSelect(nextStep.id);
    }
    onNextStep();
  };

  const getStepIcon = (stepId: string) => {
    const status = stepStatus[stepId] || 'pending';
    switch (status) {
      case 'completed':
        return '✓';
      case 'failed':
        return '✗';
      default:
        return '○';
    }
  };

  const getStepColor = (stepId: string) => {
    const status = stepStatus[stepId] || 'pending';
    switch (status) {
      case 'completed':
        return theme.colors.success;
      case 'failed':
        return theme.colors.error;
      default:
        return theme.colors.textSecondary;
    }
  };

  return (
    <div style={{ display: 'flex', height: '100%', gap: theme.spacing.md }}>
      {/* Steps Sidebar */}
      <div style={{
        width: '300px',
        backgroundColor: theme.colors.surface,
        borderRight: `1px solid ${theme.colors.border}`,
        padding: theme.spacing.md,
        overflowY: 'auto'
      }}>
        <h3 style={{
          fontSize: theme.typography.fontSize.lg,
          fontWeight: '600',
          color: theme.colors.text,
          margin: `0 0 ${theme.spacing.md} 0`
        }}>
          {lesson.title}
        </h3>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.sm }}>
          {lesson.steps.map((step, index) => (
            <div
              key={step.id}
              style={{
                padding: theme.spacing.sm,
                backgroundColor: selectedStep === step.id ? theme.colors.primary : 'transparent',
                color: selectedStep === step.id ? '#ffffff' : theme.colors.text,
                borderRadius: '4px',
                cursor: 'pointer',
                border: `1px solid ${selectedStep === step.id ? theme.colors.primary : theme.colors.border}`,
                transition: 'all 0.2s ease'
              }}
              onClick={() => handleStepSelect(step.id)}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: theme.spacing.sm }}>
                <span style={{
                  color: selectedStep === step.id ? '#ffffff' : getStepColor(step.id),
                  fontWeight: 'bold'
                }}>
                  {getStepIcon(step.id)}
                </span>
                <span style={{ fontSize: theme.typography.fontSize.sm }}>
                  {index + 1}. {step.kind === 'instruction' ? '📖' : '📝'} {step.text}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div style={{ flex: 1, padding: theme.spacing.md, overflowY: 'auto' }}>
        {currentStepData ? (
          <Card title={`Step ${lesson.steps.findIndex(s => s.id === selectedStep) + 1}`}>
            <div style={{ marginBottom: theme.spacing.lg }}>
              <h4 style={{
                fontSize: theme.typography.fontSize.md,
                fontWeight: '500',
                color: theme.colors.text,
                margin: `0 0 ${theme.spacing.sm} 0`
              }}>
                {currentStepData.text}
              </h4>
              
              {currentStepData.actions && currentStepData.actions.length > 0 && (
                <div style={{ marginBottom: theme.spacing.md }}>
                  <h5 style={{
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.textSecondary,
                    margin: `0 0 ${theme.spacing.sm} 0`
                  }}>
                    Actions:
                  </h5>
                  {currentStepData.actions.map((action, index) => (
                    <div key={index} style={{
                      padding: theme.spacing.sm,
                      backgroundColor: theme.colors.background,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: '4px',
                      marginBottom: theme.spacing.sm
                    }}>
                      <CodeBlock
                        language={action.type}
                        code={action.cmd || action.content || action.patch || ''}
                        showLineNumbers={false}
                      />
                    </div>
                  ))}
                </div>
              )}

              {currentStepData.checks && currentStepData.checks.length > 0 && (
                <div style={{ marginBottom: theme.spacing.md }}>
                  <h5 style={{
                    fontSize: theme.typography.fontSize.sm,
                    fontWeight: '500',
                    color: theme.colors.textSecondary,
                    margin: `0 0 ${theme.spacing.sm} 0`
                  }}>
                    Checks:
                  </h5>
                  {currentStepData.checks.map((check, index) => (
                    <div key={index} style={{
                      padding: theme.spacing.sm,
                      backgroundColor: theme.colors.background,
                      border: `1px solid ${theme.colors.border}`,
                      borderRadius: '4px',
                      marginBottom: theme.spacing.sm
                    }}>
                      <CodeBlock
                        language={check.type}
                        code={check.cmd || check.pattern || check.url || ''}
                        showLineNumbers={false}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: theme.spacing.sm, justifyContent: 'flex-end' }}>
              <Button
                variant="outline"
                onClick={handleRunCheck}
                loading={runningCheck}
                disabled={runningCheck}
              >
                {runningCheck ? 'Running...' : 'Run Check'}
              </Button>
              
              <Button
                variant="primary"
                onClick={handleNextStep}
                disabled={selectedStep === lesson.steps[lesson.steps.length - 1]?.id}
              >
                Next Step
              </Button>
            </div>
          </Card>
        ) : (
          <Card>
            <p style={{ color: theme.colors.textSecondary }}>
              Select a step to begin the lesson.
            </p>
          </Card>
        )}
      </div>
    </div>
  );
};
