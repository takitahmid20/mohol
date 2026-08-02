import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const is_trending = searchParams.get('is_trending');
    const is_top10 = searchParams.get('is_top10');
    const is_featured = searchParams.get('is_featured');
    const limit = searchParams.get('limit');

    const filters = {};
    if (category) filters.category = category;
    if (is_trending === 'true') filters.is_trending = 1;
    if (is_top10 === 'true') filters.is_top10 = 1;
    if (is_featured === 'true') filters.is_featured = 1;
    if (limit) filters.limit = parseInt(limit, 10);

    const data = await db.getAllContent(filters);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const authHeader = request.headers.get('Authorization');
    if (!authHeader || authHeader !== `Bearer ${process.env.ADMIN_PASSWORD}`) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const result = await db.addContent(body);
    
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
