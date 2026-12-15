import { describe, it, expect } from 'vitest';
import { resolveLoginRedirect } from './safeRedirect';

describe('resolveLoginRedirect', () => {
  // 화이트리스트 통과
  it('allows a nested path', () => {
    expect(resolveLoginRedirect('/admin/posts/1')).toBe('/admin/posts/1');
  });

  // The /insights app was folded into /resources, which needs no sign-in.
  it('no longer allows /insights/admin', () => {
    expect(resolveLoginRedirect('/insights/admin')).toBeNull();
  });

  it('allows /dashboard', () => {
    expect(resolveLoginRedirect('/dashboard')).toBe('/dashboard');
  });

  it('allows /quote', () => {
    expect(resolveLoginRedirect('/quote')).toBe('/quote');
  });

  it('allows /admin', () => {
    expect(resolveLoginRedirect('/admin')).toBe('/admin');
  });

  it('preserves query string on whitelisted path', () => {
    expect(resolveLoginRedirect('/admin?tab=stats')).toBe('/admin?tab=stats');
  });

  it('preserves hash fragment on whitelisted path', () => {
    expect(resolveLoginRedirect('/dashboard#section')).toBe('/dashboard#section');
  });

  // open redirect 차단
  it('rejects absolute https URL', () => {
    expect(resolveLoginRedirect('https://evil.com')).toBeNull();
  });

  it('rejects absolute http URL', () => {
    expect(resolveLoginRedirect('http://evil.com')).toBeNull();
  });

  it('rejects protocol-relative URL', () => {
    expect(resolveLoginRedirect('//evil.com')).toBeNull();
  });

  it('rejects protocol-relative URL with whitelist-looking path', () => {
    expect(resolveLoginRedirect('//evil.com/admin')).toBeNull();
  });

  it('rejects javascript: scheme', () => {
    expect(resolveLoginRedirect('javascript:alert(1)')).toBeNull();
  });

  it('rejects data: scheme', () => {
    expect(resolveLoginRedirect('data:text/html,<script>')).toBeNull();
  });

  it('rejects vbscript: scheme', () => {
    expect(resolveLoginRedirect('vbscript:msgbox')).toBeNull();
  });

  // 비화이트리스트 path
  it('rejects unknown path', () => {
    expect(resolveLoginRedirect('/totally/random')).toBeNull();
  });

  it('rejects path that only resembles whitelist (no boundary)', () => {
    expect(resolveLoginRedirect('/adminabc')).toBeNull();
  });

  it('rejects relative path without leading slash', () => {
    expect(resolveLoginRedirect('dashboard')).toBeNull();
  });

  // edge cases
  it('rejects empty string', () => {
    expect(resolveLoginRedirect('')).toBeNull();
  });

  it('rejects null', () => {
    expect(resolveLoginRedirect(null)).toBeNull();
  });

  it('rejects undefined', () => {
    expect(resolveLoginRedirect(undefined)).toBeNull();
  });

  it('rejects non-string types', () => {
    expect(resolveLoginRedirect(123 as unknown)).toBeNull();
    expect(resolveLoginRedirect({} as unknown)).toBeNull();
  });

  it('rejects backslash-prefix (Windows-style path traversal)', () => {
    expect(resolveLoginRedirect('\\evil.com')).toBeNull();
  });
});
