import React from 'react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md';
  className?: string;
  withIndicator?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  className,
  withIndicator = false,
}) => {
  const baseClasses = 'badge';
  
  const variants = {
    neutral: 'badge-neutral',
    primary: 'badge-primary',
    success: 'badge-success',
    warning: 'badge-warning',
    danger: 'badge-danger',
  };
  
  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
  };

  const indicatorColors = {
    neutral: 'status-inactive',
    primary: 'bg-primary-500',
    success: 'status-active',
    warning: 'status-pending',
    danger: 'status-error',
  };

  return (
    <span
      className={cn(
        baseClasses,
        variants[variant],
        sizes[size],
        className
      )}
    >
      {withIndicator && (
        <span className={cn('status-indicator', indicatorColors[variant])} />
      )}
      {children}
    </span>
  );
};