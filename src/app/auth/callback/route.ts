import { NextResponse } from 'next/server';
import { type EmailOtpType } from '@supabase/supabase-js';
import { createClient } from '../../../lib/supabase/server';
import { isValidSupabaseConfig } from '../../../lib/config/env';
import { sanitizeRedirectUrl } from '../../../lib/security/auth-guards';

export type CallbackErrorCode =
  | 'auth-access-denied'
  | 'auth-code-error'
  | 'pkce-verifier-missing'
  | 'otp-verification-error'
  | 'invalid-auth-request'
  | 'supabase-unconfigured';

function normalizeUpstreamQueryError(
  errorParam: string | null,
  errorDescriptionParam: string | null
): CallbackErrorCode {
  const combined = `${errorParam || ''} ${errorDescriptionParam || ''}`.toLowerCase();
  if (combined.includes('access_denied') || combined.includes('access denied')) {
    return 'auth-access-denied';
  }
  return 'auth-code-error';
}

function classifyCodeExchangeError(errorMessage?: string | null): CallbackErrorCode {
  const normalized = (errorMessage || '').toLowerCase();
  if (normalized.includes('code verifier') || normalized.includes('pkce')) {
    return 'pkce-verifier-missing';
  }
  return 'auth-code-error';
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const tokenHash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const rawNext = searchParams.get('next');
  const rawErrorParam = searchParams.get('error');
  const rawErrorDescription = searchParams.get('error_description');

  // Handle OAuth or verification errors from Supabase without exposing raw error text in URL
  if (rawErrorDescription || rawErrorParam) {
    const reasonCode = normalizeUpstreamQueryError(rawErrorParam, rawErrorDescription);
    console.warn('[auth/callback] Upstream auth callback rejected', { reasonCode });
    return NextResponse.redirect(`${origin}/login?error=${reasonCode}`);
  }

  // Sanitize next parameter against open redirect attacks (CWE-601)
  const isRecoveryFlow = type === 'recovery' || rawNext === '/reset-password';
  const defaultFallback = isRecoveryFlow ? '/reset-password' : '/';
  const safeNext = sanitizeRedirectUrl(rawNext, defaultFallback);

  if (!code && !(tokenHash && type)) {
    return NextResponse.redirect(`${origin}/login?error=invalid-auth-request`);
  }

  if (!isValidSupabaseConfig()) {
    return NextResponse.redirect(`${origin}/login?error=supabase-unconfigured`);
  }

  const supabase = await createClient();

  // Flow 1: PKCE Authorization Code Exchange (Google OAuth, PKCE Magic Links/Recovery)
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      const destination = isRecoveryFlow ? '/reset-password' : safeNext;
      return NextResponse.redirect(`${origin}${destination}`);
    }
    const reasonCode = classifyCodeExchangeError(error.message);
    console.warn('[auth/callback] Authorization code exchange failed', { reasonCode });
    return NextResponse.redirect(`${origin}/login?error=${reasonCode}`);
  }

  // Flow 2: Token Hash OTP Verification (Email Confirmation, Token-based Recovery)
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });
    if (!error) {
      const destination = isRecoveryFlow ? '/reset-password' : safeNext;
      return NextResponse.redirect(`${origin}${destination}`);
    }
    console.warn('[auth/callback] OTP verification failed', {
      reasonCode: 'otp-verification-error',
    });
    return NextResponse.redirect(`${origin}/login?error=otp-verification-error`);
  }

  // Return the user to login if no valid code or token hash is present
  return NextResponse.redirect(`${origin}/login?error=invalid-auth-request`);
}
