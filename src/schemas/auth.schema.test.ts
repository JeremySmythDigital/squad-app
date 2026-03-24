import { describe, it } from 'node:test';
import assert from 'node:assert';
import { signupSchema } from './auth.schema.ts';

describe('signupSchema', () => {
  const validSignupData = {
    email: 'test@example.com',
    password: 'ValidPassword123',
    fullName: 'John Doe',
    role: 'parent',
  };

  it('should pass with valid data', () => {
    const result = signupSchema.safeParse(validSignupData);
    assert.strictEqual(result.success, true);
  });

  describe('password validation', () => {
    it('should fail if password is less than 8 characters', () => {
      const result = signupSchema.safeParse({
        ...validSignupData,
        password: 'Short1a',
      });
      assert.strictEqual(result.success, false);
      if (!result.success) {
        const passwordError = result.error.issues.find((e) => e.path.includes('password'));
        assert.ok(passwordError);
        assert.strictEqual(passwordError.message, 'Password must be at least 8 characters');
      }
    });

    it('should fail if password does not contain an uppercase letter', () => {
      const result = signupSchema.safeParse({
        ...validSignupData,
        password: 'nocapital123',
      });
      assert.strictEqual(result.success, false);
      if (!result.success) {
        const passwordError = result.error.issues.find((e) => e.path.includes('password'));
        assert.ok(passwordError);
        assert.strictEqual(passwordError.message, 'Password must contain at least one uppercase letter');
      }
    });

    it('should fail if password does not contain a lowercase letter', () => {
      const result = signupSchema.safeParse({
        ...validSignupData,
        password: 'NOLOWERCASE123',
      });
      assert.strictEqual(result.success, false);
      if (!result.success) {
        const passwordError = result.error.issues.find((e) => e.path.includes('password'));
        assert.ok(passwordError);
        assert.strictEqual(passwordError.message, 'Password must contain at least one lowercase letter');
      }
    });

    it('should fail if password does not contain a number', () => {
      const result = signupSchema.safeParse({
        ...validSignupData,
        password: 'NoNumberPassword',
      });
      assert.strictEqual(result.success, false);
      if (!result.success) {
        const passwordError = result.error.issues.find((e) => e.path.includes('password'));
        assert.ok(passwordError);
        assert.strictEqual(passwordError.message, 'Password must contain at least one number');
      }
    });
  });
});
