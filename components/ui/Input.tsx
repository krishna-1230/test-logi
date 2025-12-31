'use client';

import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, helperText, id, style, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s/g, '-');

    // Parse className for padding overrides
    const hasPaddingLeft = className.includes('pl-');
    const hasPaddingRight = className.includes('pr-');
    
    const computedStyle: React.CSSProperties = {
      ...style,
      ...(hasPaddingLeft && className.includes('pl-10') ? { paddingLeft: '2.5rem' } : {}),
      ...(hasPaddingRight && className.includes('pr-10') ? { paddingRight: '2.5rem' } : {}),
    };

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-[var(--foreground)] mb-1.5">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={`input ${error ? 'input-error' : ''} ${className}`}
          style={computedStyle}
          {...props}
        />
        {error && <p className="mt-1 text-xs text-[var(--error)]">{error}</p>}
        {helperText && !error && <p className="mt-1 text-xs text-[var(--muted)]">{helperText}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';

export default Input;
