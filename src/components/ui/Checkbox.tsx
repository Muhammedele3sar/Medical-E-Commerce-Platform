import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(({
  label,
  error,
  className,
  id,
  ...props
}, ref) => {
  const checkboxId = id || (typeof label === 'string' ? label.replace(/\s+/g, '-').toLowerCase() : undefined);

  return (
    <div className="flex items-start gap-3">
      <input
        type="checkbox"
        ref={ref}
        id={checkboxId}
        className={twMerge(
          clsx(
            'w-4 h-4 mt-0.5 text-brand-600 rounded border-slate-300 focus:ring-brand-500 focus:ring-2 accent-brand-600 cursor-pointer',
            error && 'border-rose-500',
            className
          )
        )}
        {...props}
      />
      {label && (
        <label htmlFor={checkboxId} className="text-sm font-medium text-slate-700 cursor-pointer select-none">
          {label}
        </label>
      )}
    </div>
  );
});

Checkbox.displayName = 'Checkbox';
