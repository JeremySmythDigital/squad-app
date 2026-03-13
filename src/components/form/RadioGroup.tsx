import React from 'react';
import { useFormContext, Controller, FieldPath, FieldValues } from 'react-hook-form';

interface RadioOption {
  value: string;
  label: string;
  description?: string;
}

interface RadioGroupProps<T extends FieldValues> {
  name: FieldPath<T>;
  label?: string;
  options: RadioOption[];
  disabled?: boolean;
  className?: string;
}

export function RadioGroup<T extends FieldValues>({
  name,
  label,
  options,
  disabled,
  className = '',
}: RadioGroupProps<T>) {
  const {
    control,
    formState: { errors },
  } = useFormContext<T>();

  const error = errors[name]?.message as string | undefined;

  return (
    <div className={`space-y-2 ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700">{label}</label>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <div className="space-y-2">
            {options.map((option) => (
              <label
                key={option.value}
                className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${
                  field.value === option.value
                    ? 'border-primary bg-primary/5'
                    : 'border-gray-200 hover:border-gray-300'
                } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <input
                  type="radio"
                  value={option.value}
                  checked={field.value === option.value}
                  onChange={() => field.onChange(option.value)}
                  disabled={disabled}
                  className="w-4 h-4 text-primary focus:ring-primary"
                />
                <div className="flex-1">
                  <span className="font-medium text-gray-900">{option.label}</span>
                  {option.description && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">{option.description}</p>
                  )}
                </div>
              </label>
            ))}
          </div>
        )}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}