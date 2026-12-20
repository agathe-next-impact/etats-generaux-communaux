import { NextRequest, NextResponse } from 'next/server';
import { draftMode } from 'next/headers';
import { PREVIEW_COOKIE } from '@/lib/preview';

/**
 * API Route: Exit Preview Mode
 * 
 * This endpoint disables draft mode and redirects the user
 * to the homepage or a specified URL.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const requested = searchParams.get('redirect') || '/';
  // N'autoriser que des chemins internes (évite la redirection ouverte : //evil.com, /\evil.com, https://…)
  const redirectTo =
    requested.startsWith('/') && !requested.startsWith('//') && !requested.startsWith('/\\')
      ? requested
      : '/';

  // Disable Draft Mode
  const draft = await draftMode();
  draft.disable();

  const response = NextResponse.redirect(new URL(redirectTo, request.url));
  response.cookies.delete(PREVIEW_COOKIE);
  return response;
}
