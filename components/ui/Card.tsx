'use client';

import { ReactNode, CSSProperties } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  style?: CSSProperties;
}

export default function Card({ children, className = '', hover = false, padding = 'md', style }: CardProps) {
  const paddingValues = {
    none: '0',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
  };

  const computedStyle: CSSProperties = {
    ...style,
    padding: paddingValues[padding],
  };

  return (
    <div className={`card ${hover ? 'card-hover' : ''} ${className}`} style={computedStyle}>
      {children}
    </div>
  );
}
