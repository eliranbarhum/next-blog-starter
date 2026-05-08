import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { getSession } from '@/lib/auth';

export async function POST(request: NextRequest) {
  // Only authenticated admins can trigger revalidation
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: { slug?: string } = {};
  try {
    body = await request.json();
  } catch {
    // No body is fine — revalidate everything
  }

  // Revalidate the specific article page if slug provided
  if (body.slug) {
    revalidatePath(`/insights/${body.slug}`);
  }

  // Always revalidate listing pages and homepage
  revalidatePath('/');
  revalidatePath('/insights');

  return NextResponse.json({ revalidated: true });
}
