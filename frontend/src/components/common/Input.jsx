import { forwardRef } from 'react';
import { classNames } from '../../utils/helpers';

const Input = forwardRef(({
  label, error, hint, icon, iconRight,
  className, containerClass, ...props
}, ref) => {
  return (
    <div className={classNames('flex flex-col gap-1.5', containerClass)}>
      {label && (
        <label className="text-sm font-medium text-dark-200">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute left-3 top-1/2 -translate-y-1/2 text-dark-400">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          className={classNames(
            'w-full bg-dark-800 border border-dark-600 text-dark-100',
            'placeholder-dark-500 rounded-lg px-4 py-2.5 text-sm',
            'focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30',
            'transition-all duration-150',
            error && 'border-red-500 focus:border-red-500 focus:ring-red-500/30',
            icon && 'pl-10',
            iconRight && 'pr-10',
            className
          )}
          {...props}
        />
        {iconRight && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-dark-400">
            {iconRight}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-400">{error}</p>}
      {hint && !error && <p className="text-xs text-dark-500">{hint}</p>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;
