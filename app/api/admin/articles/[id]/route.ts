import { NextRequest, NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET /api/admin/articles/[id] — fetch single article for editing
export async function GET(_request: NextRequest, context: RouteContext) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('articles')
    .select('*')
    .eq('id', id)
    .single();

  if (error || !data) return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  return NextResponse.json(data);
}

// PATCH /api/admin/articles/[id] — update article fields
export async function PATCH(request: NextRequest, context: RouteContext) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  // Only allow updating known fields
  const allowed = ['title', 'slug', 'excerpt', 'content', 'category', 'status', 'featured_image_url'];
  const updates: Record<string, unknown> = {};
  for (const key of allowed) {
    if (key in body) updates[key] = body[key];
  }

  // If publishing for the first time, set the publish date
  if (updates.status === 'published') {
    const supabase = getSupabaseAdmin();
    const { data: existing } = await supabase.from('articles').select('date').eq('id', id).single();
    if (existing && !existing.date) {
      updates.date = new Date().toISOString();
    }
    updates.last_updated = new Date().toISOString();
  }

  if (updates.status === 'draft') {
    updates.last_updated = new Date().toISOString();
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('articles')
    .update(updates)
    .eq('id', id)
    .select('id, slug, status')
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'An article with this slug already exists' }, { status: 409 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// DELETE /api/admin/articles/[id] — delete article permanently
export async function DELETE(_request: NextRequest, context: RouteContext) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id } = await context.params;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('articles').delete().eq('id', id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
