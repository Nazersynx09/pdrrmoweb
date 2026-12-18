import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get('slug');

  if (slug) {
    const { data: slugMatch, error: slugError } = await supabase
      .from('news')
      .select('id, title, slug, content, excerpt, featured_image, published_at')
      .eq('slug', slug)
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (slugError) {
      return NextResponse.json({ success: false, error: slugError.message }, { status: 500 });
    }

    if (slugMatch) {
      return NextResponse.json({ success: true, data: slugMatch });
    }

    const { data, error } = await supabase
      .from('news')
      .select('id, title, slug, content, excerpt, featured_image, published_at')
      .eq('id', slug)
      .eq('status', 'published')
      .maybeSingle();

    if (error || !data) {
      return NextResponse.json({ success: false, error: 'Not found' }, { status: 404 });
    }
    return NextResponse.json({ success: true, data });
  }

  const { data, error } = await supabase
    .from('news')
    .select('id, title, slug, excerpt, featured_image, published_at')
    .eq('status', 'published')
    .order('published_at', { ascending: false });

  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}
