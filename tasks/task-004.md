# Task 004: Form Validation Setup

## Requirement Reference
- **Spec**: REQ-001 (Auth), REQ-002 (Teams), REQ-003 (Roster)
- **Plan**: Components Breakdown - Form validation setup

## Test Specifications (Write First)

```typescript
// tests/forms/validation.test.ts
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

describe('Form Validation', () => {
  const signupSchema = z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    fullName: z.string().min(2, 'Name must be at least 2 characters'),
    role: z.enum(['coach', 'parent']),
  });

  type SignupForm = z.infer<typeof signupSchema>;

  it('should validate email format', async () => {
    const { result } = renderHook(() =>
      useForm<SignupForm>({
        resolver: zodResolver(signupSchema),
        mode: 'onChange',
      })
    );

    result.current.register('email');
    await result.current.setValue('email', 'invalid-email');

    const { error } = await result.current.trigger('email');
    expect(error).toBeTruthy();
    expect(result.current.formState.errors.email?.message).toBe('Invalid email address');
  });

  it('should validate password length', async () => {
    const { result } = renderHook(() =>
      useForm<SignupForm>({
        resolver: zodResolver(signupSchema),
        mode: 'onChange',
      })
    );

    result.current.register('password');
    await result.current.setValue('password', 'short');

    const { error } = await result.current.trigger('password');
    expect(error).toBeTruthy();
    expect(result.current.formState.errors.password?.message).toBe('Password must be at least 8 characters');
  });

  it('should accept valid form data', async () => {
    const { result } = renderHook(() =>
      useForm<SignupForm>({
        resolver: zodResolver(signupSchema),
        mode: 'onChange',
      })
    );

    result.current.register('email');
    result.current.register('password');
    result.current.register('fullName');
    result.current.register('role');

    await result.current.setValue('email', 'test@example.com');
    await result.current.setValue('password', 'password123');
    await result.current.setValue('fullName', 'John Doe');
    await result.current.setValue('role', 'parent');

    const isValid = await result.current.trigger();
    expect(isValid).toBe(true);
  });
});

// tests/components/Input.test.tsx
describe('Input Component', () => {
  it('should display error message when provided', () => {
    render(<Input error="This field is required" />);
    expect(screen.getByText('This field is required')).toBeInTheDocument();
  });

  it('should show error styling when error exists', () => {
    const { container } = render(<Input error="Error" />);
    expect(container.querySelector('input')).toHaveClass('border-red-500');
  });
});
```

## Implementation Guidance

### Step 1: Install Dependencies

```bash
npm install react-hook-form zod @hookform/resolvers
```

### Step 2: Create Form Types Directory

Create file: `src/schemas/auth.schema.ts`

```typescript
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const signupSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  fullName: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters'),
  role: z.enum(['coach', 'parent'], {
    required_error: 'Please select a role',
  }),
});

export type LoginForm = z.infer<typeof loginSchema>;
export type SignupForm = z.infer<typeof signupSchema>;
```

Create file: `src/schemas/team.schema.ts`

```typescript
import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z
    .string()
    .min(2, 'Team name must be at least 2 characters')
    .max(50, 'Team name must be less than 50 characters'),
  sport: z.enum(['softball', 'baseball', 'soccer', 't-ball', 'lacrosse', 'basketball', 'other'], {
    required_error: 'Please select a sport',
  }),
  season: z.string().min(1, 'Please select a season'),
});

export const joinTeamSchema = z.object({
  inviteCode: z
    .string()
    .length(6, 'Invite code must be 6 characters')
    .uppercase(),
});

export const playerSchema = z.object({
  name: z
    .string()
    .min(2, 'Player name must be at least 2 characters')
    .max(50, 'Player name must be less than 50 characters'),
  jerseyNumber: z
    .string()
    .max(3, 'Jersey number must be less than 3 digits')
    .optional()
    .or(z.literal('')),
  position: z.string().optional(),
  dateOfBirth: z.string().optional(),
  notes: z.string().max(500, 'Notes must be less than 500 characters').optional(),
});

export type CreateTeamForm = z.infer<typeof createTeamSchema>;
export type JoinTeamForm = z.infer<typeof joinTeamSchema>;
export type PlayerForm = z.infer<typeof playerSchema>;
```

Create file: `src/schemas/event.schema.ts`

```typescript
import { z } from 'zod';

export const eventSchema = z.object({
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters')
    .max(100, 'Title must be less than 100 characters'),
  type: z.enum(['game', 'practice', 'other'], {
    required_error: 'Please select an event type',
  }),
  startTime: z.string().min(1, 'Start time is required'),
  endTime: z.string().optional(),
  location: z.string().optional(),
  locationUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  notes: z.string().max(1000, 'Notes must be less than 1000 characters').optional(),
  rsvpDeadline: z.string().optional(),
});

export type EventForm = z.infer<typeof eventSchema>;
```

Create file: `src/schemas/announcement.schema.ts`

```typescript
import { z } from 'zod';

export const announcementSchema = z.object({
  title: z
    .string()
    .min(2, 'Title must be at least 2 characters')
    .max(100, 'Title must be less than 100 characters'),
  body: z
    .string()
    .min(1, 'Announcement body is required')
    .max(5000, 'Body must be less than 5000 characters'),
  priority: z.boolean().default(false),
});

export type AnnouncementForm = z.infer<typeof announcementSchema>;
```

Create file: `src/schemas/index.ts`

```typescript
export * from './auth.schema';
export * from './team.schema';
export * from './event.schema';
export * from './announcement.schema';
```

### Step 3: Create Form Input Components

Create file: `src/components/form/Input.tsx`

```typescript
import React from 'react';
import { useFormContext, Controller, FieldPath, FieldValues } from 'react-hook-form';

interface InputProps<T extends FieldValues> {
  name: FieldPath<T>;
  label?: string;
  type?: 'text' | 'email' | 'password' | 'tel' | 'number';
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
```

Create file: `src/components/form/Select.tsx`

```typescript
import React from 'react';
import { useFormContext, Controller, FieldPath, FieldValues } from 'react-hook-form';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps<T extends FieldValues> {
  name: FieldPath<T>;
  label?: string;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

export function Select<T extends FieldValues>({
  name,
  label,
  options,
  placeholder = 'Select an option',
  disabled,
  className = '',
}: SelectProps<T>) {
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
          <select
            {...field}
            id={name}
            disabled={disabled}
            className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-primary focus:border-primary transition-colors ${
              error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
            } ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}`}
          >
            <option value="">{placeholder}</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      />
      {error && <p className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
```

Create file: `src/components/form/Textarea.tsx`

```typescript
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
```

Create file: `src/components/form/RadioGroup.tsx`

```typescript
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
                    <p className="text-sm text-gray-500">{option.description}</p>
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
```

Create file: `src/components/form/Form.tsx`

```typescript
import React from 'react';
import { FormProvider, UseFormReturn } from 'react-hook-form';
import { Button } from '../ui/Button';

interface FormProps<T> {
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
```

Create file: `src/components/form/index.ts`

```typescript
export { Input } from './Input';
export { Select } from './Select';
export { Textarea } from './Textarea';
export { RadioGroup } from './RadioGroup';
export { Form } from './Form';
```

### Step 4: Update UI Index to Export Form Components

```typescript
// src/components/ui/index.ts
export * from './Button';
export * from './Card';
export * from './Badge';
// Add form exports
export * from '../form';
```

## Acceptance Criteria
- [ ] react-hook-form and zod installed
- [ ] Schemas created for auth, team, event, announcement forms
- [ ] Input component with error handling
- [ ] Select component with options
- [ ] Textarea with character count
- [ ] RadioGroup for role selection
- [ ] Form wrapper with FormProvider
- [ ] Zod resolver integration for validation
- [ ] Tests pass for form validation

## Dependencies
- Requires: None
- Blocks: task-006 (signup form), task-009 (team creation)