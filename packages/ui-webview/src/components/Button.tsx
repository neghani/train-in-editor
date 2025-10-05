/**
 * Button Component
 * Implements EPIC E1, T1.2 - Theme-aware, resize-safe components
 */

import React from 'react';
import { ButtonProps } from '../types';
import { useTheme } from '../hooks/useTheme';

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  disabled = false,
  onClick,
  loading = false,
  className = '',
  ...props
}) => {
  const theme = useTheme();

  const baseStyles: React.CSSProperties = {
    fontFamily: theme.typography.fontFamily,
    fontSize: theme.typography.fontSize[size],
    padding: `${theme.spacing.sm} ${theme.spacing.md}`,
    border: 'none',
    borderRadius: '4px',
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    opacity: disabled || loading ? 0.6 : 1,
    transition: 'all 0.2s ease',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: theme.spacing.sm,
    minHeight: size === 'sm' ? '28px' : size === 'lg' ? '40px' : '32px',
    ...props
  };

  const variantStyles: Record<ButtonProps['variant'], React.CSSProperties> = {
    primary: {
      backgroundColor: theme.colors.primary,
      color: '#ffffff',
      '&:hover': {
        backgroundColor: theme.colors.primary,
        opacity: 0.9
      }
    },
    secondary: {
      backgroundColor: theme.colors.secondary,
      color: '#ffffff',
      '&:hover': {
        backgroundColor: theme.colors.secondary,
        opacity: 0.9
      }
    },
    outline: {
      backgroundColor: 'transparent',
      color: theme.colors.primary,
      border: `1px solid ${theme.colors.primary}`,
      '&:hover': {
        backgroundColor: theme.colors.primary,
        color: '#ffffff'
      }
    },
    ghost: {
      backgroundColor: 'transparent',
      color: theme.colors.text,
      '&:hover': {
        backgroundColor: theme.colors.surface
      }
    }
  };

  const handleClick = () => {
    if (!disabled && !loading && onClick) {
      onClick();
    }
  };

  return (
    <button
      style={{
        ...baseStyles,
        ...variantStyles[variant]
      }}
      onClick={handleClick}
      disabled={disabled || loading}
      className={`btn btn-${variant} btn-${size} ${className}`}
      {...props}
    >
      {loading && (
        <div
          style={{
            width: '16px',
            height: '16px',
            border: `2px solid ${theme.colors.border}`,
            borderTop: `2px solid ${theme.colors.primary}`,
            borderRadius: '50%',
            animation: 'spin 1s linear infinite'
          }}
        />
      )}
      {children}
    </button>
  );
};
