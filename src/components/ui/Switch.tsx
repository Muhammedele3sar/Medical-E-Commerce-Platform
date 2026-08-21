import React from 'react';
import { clsx } from 'clsx';

export interface SwitchProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  onCheckedChange?: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  size?: 'sm' | 'md';
  'aria-label'?: string;
}

export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  onCheckedChange,
  label,
  disabled = false,
  size = 'md',
  'aria-label': ariaLabel,
}) => {
  const handleChange = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (disabled) return;
    const newVal = !checked;
    if (onCheckedChange) onCheckedChange(newVal);
    if (onChange) onChange(newVal);
  };

  return (
    <label className={clsx("inline-flex items-center gap-2.5 cursor-pointer select-none", disabled && "opacity-50 cursor-not-allowed")}>
      <button
        type="button"
        role="switch"
        dir="ltr"
        aria-checked={checked}
        aria-label={ariaLabel || label}
        disabled={disabled}
        onClick={handleChange}
        className={clsx(
          "relative inline-flex shrink-0 items-center transition-colors duration-200 ease-in-out rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500/50 p-0.5",
          size === 'sm' ? 'h-5 w-9' : 'h-6 w-11',
          checked 
            ? 'bg-brand-600 shadow-sm shadow-brand-600/30' 
            : 'bg-slate-700 hover:bg-slate-600'
        )}
      >
        <span
          className={clsx(
            "pointer-events-none inline-block rounded-full bg-white shadow-md transform transition-transform duration-200 ease-in-out",
            size === 'sm' ? 'h-4 w-4' : 'h-5 w-5',
            checked 
              ? (size === 'sm' ? 'translate-x-4' : 'translate-x-5') 
              : 'translate-x-0'
          )}
        />
      </button>
      {label && <span className="text-xs font-semibold text-slate-300">{label}</span>}
    </label>
  );
};
