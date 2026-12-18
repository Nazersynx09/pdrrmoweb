import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '../_auth';

export async function GET(request: NextRequest) {
  const client = await getAdminClient(request);
  if (!client) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { data, error } = await client
    .from('carousel_slides')
    .select('*')
    .order('display_order', { ascending: true });

  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}

export async function POST(request: NextRequest) {
  const client = await getAdminClient(request);
  if (!client) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { title, type, image, description, cta, cta_link, display_order, is_active } = body;
  if (!title || !image) {
    return NextResponse.json({ success: false, error: 'Title and image are required' }, { status: 400 });
  }

  const { data, error } = await client
    .from('carousel_slides')
    .insert({
      title,
      type: type || '',
      image,
      description: description || '',
      cta: cta || 'Learn More',
      cta_link: cta_link || '/',
      display_order: display_order ?? 1,
      is_active: is_active ?? true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}

export async function PUT(request: NextRequest) {
  const client = await getAdminClient(request);
  if (!client) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const body = await request.json();
  const { id, ...updates } = body;
  if (!id) return NextResponse.json({ success: false, error: 'id is required' }, { status: 400 });

  const { data, error } = await client
    .from('carousel_slides')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true, data });
}

export async function DELETE(request: NextRequest) {
  const client = await getAdminClient(request);
  if (!client) return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ success: false, error: 'id is required' }, { status: 400 });

  const { error } = await client.from('carousel_slides').delete().eq('id', id);
  if (error) return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
