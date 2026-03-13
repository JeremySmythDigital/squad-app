import React from 'react';
import { useFormContext, Controller, FieldPath, FieldValues } from 'react-hook-form';

interface TextareaProps<T extends FieldValues> {
  name: FieldPath<T>;
  label?: string;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  className?: string;
  maxLength?: number;
}

export function Textarea<T extends FieldValues>({
  name,
  label,
  placeholder,
  rows = 4,
  disabled,
  className = '',
  maxLength,
}: TextareaProps<T>) {
  const {
    control,
    formState: { errors },
    watch,
  } = useFormContext<T>();

  const error = errors[name]?.message as string | undefined;
  const value = watch(name) as string;
  const charCount = value?.length || 0;

  return (
    <div className={`space-y-1 ${className}`}>
      {label && (
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <textarea
            {...field}
            id={name}
            placeholder={placeholder}
            rows={rows}
            disabled={disabled}
            maxLength={maxLength}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors resize-none ${
              error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
            } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
        )}
      />
      <div className="flex justify-between">
        {error && <p className="text-sm text-red-600">{error}</p>}
        {maxLength && (
          <p className="text-xs text-gray-500 ml-auto">
            {charCount}/{maxLength}
          </p>
        )}
      </div>
    </div>
  );
}