import { describe, it } from 'node:test';
import assert from 'node:assert';
import { isSafeExternalUrl } from './url.ts';

describe('isSafeExternalUrl', () => {
  it('returns true for safe http URLs', () => {
    assert.strictEqual(isSafeExternalUrl('http://example.com'), true);
    assert.strictEqual(isSafeExternalUrl('http://www.google.com'), true);
  });

  it('returns true for safe https URLs', () => {
    assert.strictEqual(isSafeExternalUrl('https://example.com'), true);
    assert.strictEqual(isSafeExternalUrl('https://app.squad.com/path?query=1'), true);
  });

  it('returns true for safe URLs with different casing', () => {
    assert.strictEqual(isSafeExternalUrl('HTTP://example.com'), true);
    assert.strictEqual(isSafeExternalUrl('Https://example.com'), true);
  });

  it('returns true for safe URLs with leading or trailing whitespace', () => {
    assert.strictEqual(isSafeExternalUrl('  https://example.com  '), true);
    assert.strictEqual(isSafeExternalUrl('\nhttp://example.com\t'), true);
  });

  it('returns false for dangerous javascript URLs', () => {
    assert.strictEqual(isSafeExternalUrl('javascript:alert(1)'), false);
    assert.strictEqual(isSafeExternalUrl('  javascript:alert(1)'), false);
    assert.strictEqual(isSafeExternalUrl('JaVaScRiPt:alert(1)'), false);
  });

  it('returns false for dangerous data URLs', () => {
    assert.strictEqual(isSafeExternalUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.strictEqual(isSafeExternalUrl('  data:text/plain,hello'), false);
  });

  it('returns false for other protocols', () => {
    assert.strictEqual(isSafeExternalUrl('ftp://example.com'), false);
    assert.strictEqual(isSafeExternalUrl('mailto:test@example.com'), false);
    assert.strictEqual(isSafeExternalUrl('tel:+1234567890'), false);
    assert.strictEqual(isSafeExternalUrl('file:///etc/passwd'), false);
  });

  it('returns false for relative URLs', () => {
    assert.strictEqual(isSafeExternalUrl('/path/to/resource'), false);
    assert.strictEqual(isSafeExternalUrl('path/to/resource'), false);
    assert.strictEqual(isSafeExternalUrl('../path'), false);
  });

  it('returns false for empty, null, or undefined values', () => {
    assert.strictEqual(isSafeExternalUrl(''), false);
    assert.strictEqual(isSafeExternalUrl(null), false);
    assert.strictEqual(isSafeExternalUrl(undefined), false);
  });
});
