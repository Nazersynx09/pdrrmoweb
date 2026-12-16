import {NextResponse} from 'next/server';
import {createClient} from '@supabase/supabase-js';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(request: Request) {
  const {searchParams} = new URL(request.url);
  const id = searchParams.get('id');
  if (id) {
    const {data, error} = await supabase
      .from('resources')
      .select('id, title, category, file_url, file_type, description, is_active, created_at')
      .eq('id', id)
      .eq('is_active', true)
      .single();
    if (error || !data) {
      return NextResponse.json({success: false, error: 'Not found'}, {status: 404});
    }

    return NextResponse.json({success: true, data});
  }

  const {data, error} = await supabase
    .from('resources')
    .select('id, title, category, file_url, file_type, description, created_at')
    .eq('is_active', true)
    .order('created_at', {ascending: false});

  if (error) return NextResponse.json({success: false, error: error.message}, {status: 500});
  return NextResponse.json({success: true, data});
}


