import { NextResponse } from 'next/server';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

export async function GET(
  request: Request,
  context: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await context.params;
    const base = path.basename(filename);
    const ext = path.extname(base).toLowerCase();
    const contentType = MIME_BY_EXT[ext];

    if (!contentType || base !== filename) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
    }

    const filePath = path.join(process.cwd(), 'uploads', base);
    const data = await readFile(filePath);
    const url = new URL(request.url);
    const asDownload = url.searchParams.get('download') === '1';

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    };
    if (asDownload) {
      headers['Content-Disposition'] = `attachment; filename="${base}"`;
    }

    return new NextResponse(data, {
      status: 200,
      headers,
    });
  } catch {
    return NextResponse.json({ error: 'File not found' }, { status: 404 });
  }
}
