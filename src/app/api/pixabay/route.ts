import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') || '';
  const type = searchParams.get('type') || 'photo';
  const page = searchParams.get('page') || '1';
  const key = process.env.PIXABAY_API_KEY;

  if (!key) {
    return NextResponse.json({ error: 'PIXABAY_API_KEY가 서버에 설정되지 않았습니다.', hits: [] }, { status: 200 });
  }

  const url = `https://pixabay.com/api/?key=${encodeURIComponent(key)}&q=${encodeURIComponent(q)}&lang=ko&image_type=${encodeURIComponent(type)}&per_page=30&page=${encodeURIComponent(page)}&safesearch=true`;
  const resp = await fetch(url);
  const data = await resp.json();
  return NextResponse.json({ hits: data.hits || [] });
}
