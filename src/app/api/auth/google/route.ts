import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const apiKey = searchParams.get('apiKey');
  const email = searchParams.get('email');
  const redirectUrl = searchParams.get('redirectUrl');
  
  if (!apiKey) {
    return NextResponse.json({ error: 'API key is required' }, { status: 400 });
  }

  // Get the API URL from environment variables
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
  
  // Build the Google OAuth URL
  const params = new URLSearchParams({
    apiKey,
    ...(email && { email }),
    ...(redirectUrl && { redirectUrl }),
  });
  
  const googleAuthUrl = `${apiUrl}/api/auth/google?${params.toString()}`;
  
  // Redirect to the backend Google OAuth endpoint
  return NextResponse.redirect(googleAuthUrl);
}