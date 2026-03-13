import React from 'react';
import { FormProvider, UseFormReturn } from 'react-hook-form';
import { Button } from '../ui/Button';

interface FormProps<T extends Record<string, unknown>> {
  form: UseFormReturn<T>;
  onSubmit: (data: T) => Promise<void> | void;
  children: React.ReactNode;
  submitLabel?: string;
  isLoading?: boolean;
  className?: string;
}

export function Form<T extends Record<string, unknown>>({
  form,
  onSubmit,
  children,
  submitLabel = 'Submit',
  isLoading = false,
  className = '',
}: FormProps<T>) {
  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className={`space-y-4 ${className}`}>
        {children}
        <Button type="submit" className="w-full" disabled={isLoading} isLoading={isLoading}>
          {submitLabel}
        </Button>
      </form>
    </FormProvider>
  );
}