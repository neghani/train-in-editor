/**
 * Card Component
 * Implements EPIC E1, T1.2 - Theme-aware, resize-safe components
 */

import React from 'react';
import { CardProps } from '../types';
import { useTheme } from '../hooks/useTheme';

export const Card: React.FC<CardProps> = ({
  children,
  title,
  subtitle,
  actions,
  className = '',
  ...props
}) => {
  const theme = useTheme();

  const cardStyles: React.CSSProperties = {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.border}`,
    borderRadius: '8px',
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.md,
    boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
    ...props
  };

  const headerStyles: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: title || subtitle ? theme.spacing.md : 0
  };

  const titleStyles: React.CSSProperties = {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: '600',
    color: theme.colors.text,
    margin: 0,
    marginBottom: subtitle ? theme.spacing.xs : 0
  };

  const subtitleStyles: React.CSSProperties = {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    margin: 0
  };

  return (
    <div style={cardStyles} className={`card ${className}`} {...props}>
      {(title || subtitle || actions) && (
        <div style={headerStyles}>
          <div>
            {title && <h3 style={titleStyles}>{title}</h3>}
            {subtitle && <p style={subtitleStyles}>{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      {children}
    </div>
  );
};
