import { useState } from 'react';

/**
 * FormField - a reusable labelled input with validation error display.
 * Supports text, email, tel, date, select and textarea types.
 */
export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  placeholder,
  options,
  required = true,
  min,
  rows = 4,
}) {
  const [focused, setFocused] = useState(false);

  const base = 'field-input';
  const stateClasses = error ? 'is-error' : focused ? 'is-focused' : '';

  const sharedProps = {
    id: name,
    name,
    value,
    onChange,
    onFocus: () => setFocused(true),
    onBlur: () => setFocused(false),
    placeholder,
    'aria-invalid': !!error,
    'aria-describedby': error ? `${name}-error` : undefined,
  };

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="field-label">
        {label} {required && <span className="text-accent">*</span>}
      </label>

      {type === 'select' ? (
        <select
          {...sharedProps}
          className={`${base} ${stateClasses} field-select`}
        >
          <option value="">Select an option</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea
          {...sharedProps}
          rows={rows}
          className={`${base} ${stateClasses} resize-y min-h-[110px]`}
        />
      ) : (
        <input
          {...sharedProps}
          type={type}
          min={min}
          className={`${base} ${stateClasses}`}
        />
      )}

      {error && (
        <p id={`${name}-error`} className="field-error-text">
          {error}
        </p>
      )}
    </div>
  );
}
