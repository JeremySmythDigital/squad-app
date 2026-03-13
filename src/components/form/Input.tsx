import React from 'react';
import { useFormContext, Controller, FieldPath, FieldValues } from 'react-hook-form';

interface InputProps<T extends FieldValues> {
  name: FieldPath<T>;
  label?: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'number' | 'url' | 'datetime-local' | 'date' | 'time';
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function Input<T extends FieldValues>({
  name,
  label,
  type = 'text',
  placeholder,
  disabled,
  className = '',
}: InputProps<T>) {
  const {
    control,
    formState: { errors },
  } = useFormContext<T>();

  const error = errors[name]?.message as string | undefined;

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
          <input
            {...field}
            id={name}
            type={type}
            placeholder={placeholder}
            disabled={disabled}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors ${
              error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
            } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          />
        )}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}