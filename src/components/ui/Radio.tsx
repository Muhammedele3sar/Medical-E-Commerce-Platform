import React, { forwardRef } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface RadioProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: React.ReactNode;
  description?: React.ReactNode;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(({
  label,
  description,
  className,
  id,
  ...props
}, ref) => {
  const radioId = id || (typeof label === 'string' ? label.replace(/\s+/g, '-').toLowerCase() : undefined);

  return (
    <div className="flex items-start gap-3">
      <input
        type="radio"
        ref={ref}
        id={radioId}
        className={twMerge(
          clsx(
            'w-4 h-4 mt-0.5 text-brand-600 border-slate-300 focus:ring-brand-500 focus:ring-2 accent-brand-600 cursor-pointer',
            className
          )
        )}
        {...props}
      />
      <div className="text-right">
        {label && (
          <label htmlFor={radioId} className="text-sm font-semibold text-slate-800 cursor-pointer select-none">
            {label}
          </label>
        )}
        {description && (
          <p className="text-xs text-slate-500 mt-0.5">{description}</p>
        )}
      </div>
    </div>
  );
});

Radio.displayName = 'Radio';
