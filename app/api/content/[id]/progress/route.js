import { NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request, { params }) {
  try {
    const { id } = await params;
    const existing = await db.getContentById(id);
    if (!existing) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    const body = await request.json();
    const progress = parseInt(body.progress || 0, 10);

    // Save watch progress to database
    await db.updateContent(id, {
      is_continue_watching: true,
      watch_progress: progress
    });

    return NextResponse.json({ success: true, progress });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
