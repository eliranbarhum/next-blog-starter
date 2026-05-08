import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';

// Check if the current user is logged in. Used by the admin UI.
export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, email: session.email });
}
