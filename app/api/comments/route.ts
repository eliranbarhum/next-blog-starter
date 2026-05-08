import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase env vars not configured');
  return createClient(url, key);
}

export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('slug');
  if (!slug) return NextResponse.json({ error: 'slug is required' }, { status: 400 });

  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('comments')
    .select('id, user_name, content, created_at')
    .eq('slug', slug)
    .order('created_at', { ascending: true });

  if (error) return NextResponse.json({ error: 'Failed to fetch comments' }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  let body: { slug?: string; name?: string; email?: string; content?: string; honeypot?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Honeypot: bots fill this hidden field, humans don't
  if (body.honeypot) return NextResponse.json({ ok: true });

  const { slug, name, email, content } = body;

  if (!slug || !name?.trim() || !content?.trim()) {
    return NextResponse.json({ error: 'slug, name, and content are required' }, { status: 400 });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email || !emailRegex.test(email)) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
  }

  if (content.trim().length > 2000) {
    return NextResponse.json({ error: 'Comment too long' }, { status: 400 });
  }

  const supabase = getSupabase();
  const { error } = await supabase
    .from('comments')
    .insert([{ slug, user_name: name.trim(), user_email: email, content: content.trim() }]);

  if (error) return NextResponse.json({ error: 'Failed to post comment' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
