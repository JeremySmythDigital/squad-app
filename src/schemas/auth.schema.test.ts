import test from 'node:test';
import assert from 'node:assert';
import { loginSchema } from './auth.schema.ts';

test('loginSchema', async (t) => {
  await t.test('accepts valid email and password', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com', password: 'password123' });
    assert.strictEqual(result.success, true);
  });

  await t.test('rejects invalid email', () => {
    const result = loginSchema.safeParse({ email: 'invalid-email', password: 'password123' });
    assert.strictEqual(result.success, false);
    if (!result.success) {
      assert.strictEqual(result.error.issues[0].message, 'Please enter a valid email address');
    }
  });

  await t.test('rejects empty password', () => {
    const result = loginSchema.safeParse({ email: 'test@example.com', password: '' });
    assert.strictEqual(result.success, false);
    if (!result.success) {
      assert.strictEqual(result.error.issues[0].message, 'Password is required');
    }
  });
});
