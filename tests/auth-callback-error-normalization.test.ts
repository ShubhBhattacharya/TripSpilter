import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockExchangeCodeForSession = vi.fn();
const mockVerifyOtp = vi.fn();
const mockIsValidSupabaseConfig = vi.fn();
let mockUrlErrorParam: string | null = null;

vi.mock('../src/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: {
      exchangeCodeForSession: mockExchangeCodeForSession,
      verifyOtp: mockVerifyOtp,
    },
  })),
}));

vi.mock('../src/lib/config/env', () => ({
  isValidSupabaseConfig: () => mockIsValidSupabaseConfig(),
  isSupabaseConfigured: true,
}));

vi.mock('next/link', () => ({
  default: ({ href, children, ...rest }: { href: string; children: React.ReactNode }) =>
    React.createElement('a', { href, ...rest }, children),
}));

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }),
  useSearchParams: () => ({
    get: (key: string) => {
      if (key === 'error') return mockUrlErrorParam;
      return null;
    },
  }),
}));

vi.mock('../src/components/auth/AuthProvider', () => ({
  useAuth: () => ({
    user: null,
    profile: null,
    isLoading: false,
    isConfigured: true,
    setShowOnboarding: vi.fn(),
    signOut: vi.fn(),
    signInAsDemo: vi.fn(),
    updateProfile: vi.fn(),
  }),
}));

vi.mock('../src/lib/supabase/client', () => ({
  isSupabaseConfigured: true,
  createClient: () => null,
}));

describe('AUTH-06: Auth Callback Error Normalization', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockIsValidSupabaseConfig.mockReturnValue(true);
    mockUrlErrorParam = null;
  });

  it('redirects missing PKCE code verifier to safe pkce-verifier-missing code without raw SDK text', async () => {
    mockExchangeCodeForSession.mockResolvedValue({
      error: {
        message:
          'PKCE code verifier not found in storage. This can happen if the auth flow was initiated in a different browser or device, or if the storage was cleared. For SSR frameworks (Next.js, SvelteKit, etc.), use @supabase/ssr on both the server and client to store the code verifier in cookies.',
      },
    });

    const { GET } = await import('../src/app/auth/callback/route');
    const res = await GET(
      new Request('https://preview.example.com/auth/callback?code=invalid-expired-code')
    );

    expect(res.status).toBe(307);
    const location = res.headers.get('location') || '';
    expect(location).toBe('https://preview.example.com/login?error=pkce-verifier-missing');
    expect(location).not.toContain('PKCE');
    expect(location).not.toContain('storage');
    expect(location).not.toContain('@supabase/ssr');
  });

  it('redirects generic invalid or expired authorization code to auth-code-error without leaking raw message', async () => {
    mockExchangeCodeForSession.mockResolvedValue({
      error: {
        message: 'Token has expired or is invalid (internal detail)',
      },
    });

    const { GET } = await import('../src/app/auth/callback/route');
    const res = await GET(
      new Request('https://preview.example.com/auth/callback?code=expired-123')
    );

    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'https://preview.example.com/login?error=auth-code-error'
    );
  });

  it('redirects verifyOtp failure to otp-verification-error without exposing raw SDK error', async () => {
    mockVerifyOtp.mockResolvedValue({
      error: {
        message: 'Email link is invalid or has expired (otp hash detail)',
      },
    });

    const { GET } = await import('../src/app/auth/callback/route');
    const res = await GET(
      new Request('https://preview.example.com/auth/callback?token_hash=badhash&type=email')
    );

    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'https://preview.example.com/login?error=otp-verification-error'
    );
  });

  it('normalizes arbitrary upstream query error and error_description params safely', async () => {
    const { GET } = await import('../src/app/auth/callback/route');

    const deniedRes = await GET(
      new Request(
        'https://preview.example.com/auth/callback?error=access_denied&error_description=User+denied+access+raw+text'
      )
    );
    expect(deniedRes.status).toBe(307);
    expect(deniedRes.headers.get('location')).toBe(
      'https://preview.example.com/login?error=auth-access-denied'
    );

    const unknownRes = await GET(
      new Request(
        'https://preview.example.com/auth/callback?error=server_error&error_description=internal+stack+trace'
      )
    );
    expect(unknownRes.status).toBe(307);
    const location = unknownRes.headers.get('location') || '';
    expect(location).toBe('https://preview.example.com/login?error=auth-code-error');
    expect(location).not.toContain('internal');
  });

  it('keeps missing parameters fail-closed with invalid-auth-request and preserves open-redirect sanitization on valid callback', async () => {
    const { GET } = await import('../src/app/auth/callback/route');

    const missingRes = await GET(new Request('https://preview.example.com/auth/callback'));
    expect(missingRes.status).toBe(307);
    expect(missingRes.headers.get('location')).toBe(
      'https://preview.example.com/login?error=invalid-auth-request'
    );

    mockExchangeCodeForSession.mockResolvedValue({ error: null });
    const validRes = await GET(
      new Request(
        'https://preview.example.com/auth/callback?code=valid-code&next=https://evil.example'
      )
    );
    expect(validRes.status).toBe(307);
    expect(validRes.headers.get('location')).toBe('https://preview.example.com/');

    const recoveryRes = await GET(
      new Request(
        'https://preview.example.com/auth/callback?code=valid-recovery&next=/reset-password'
      )
    );
    expect(recoveryRes.status).toBe(307);
    expect(recoveryRes.headers.get('location')).toBe(
      'https://preview.example.com/reset-password'
    );
  });

  it('redirects unconfigured server cleanly to supabase-unconfigured', async () => {
    mockIsValidSupabaseConfig.mockReturnValue(false);
    const { GET } = await import('../src/app/auth/callback/route');
    const res = await GET(
      new Request('https://preview.example.com/auth/callback?code=anything')
    );

    expect(res.status).toBe(307);
    expect(res.headers.get('location')).toBe(
      'https://preview.example.com/login?error=supabase-unconfigured'
    );
  });
});

describe('AUTH-06: AuthExperience Login UI Error Allowlist', () => {
  it('renders friendly message for normalized codes and blocks arbitrary ?error= injection', async () => {
    const { AuthExperience } = await import('../src/components/auth/AuthExperience');

    mockUrlErrorParam = 'pkce-verifier-missing';
    const pkceHtml = renderToStaticMarkup(React.createElement(AuthExperience));
    expect(pkceHtml).toContain(
      'This verification link expired or was opened in a different browser. Please sign in or request a new link in this browser.'
    );

    mockUrlErrorParam = 'auth-code-error';
    const codeHtml = renderToStaticMarkup(React.createElement(AuthExperience));
    expect(codeHtml).toContain('Authentication code expired or invalid. Please sign in again.');

    mockUrlErrorParam = 'otp-verification-error';
    const otpHtml = renderToStaticMarkup(React.createElement(AuthExperience));
    expect(otpHtml).toContain(
      'Verification link expired or invalid. Please request a new verification link or sign in again.'
    );

    mockUrlErrorParam = 'invalid-auth-request';
    const invalidHtml = renderToStaticMarkup(React.createElement(AuthExperience));
    expect(invalidHtml).toContain('Invalid authentication session. Please try again.');

    mockUrlErrorParam = 'PKCE code verifier leaked raw technical text';
    const injectedHtml = renderToStaticMarkup(React.createElement(AuthExperience));
    expect(injectedHtml).toContain('Authentication could not be completed. Please try again.');
    expect(injectedHtml).not.toContain('PKCE code verifier leaked raw technical text');
  });
});
