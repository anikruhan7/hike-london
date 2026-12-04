import { NextResponse } from 'next/server';
import { mkdir, readdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';

const API_ORIGIN = process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000';
const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);

async function verifyAdmin(request: Request): Promise<boolean> {
  const forwardHeaders: Record<string, string> = {};
  const authHeader = request.headers.get('authorization');
  const cookieHeader = request.headers.get('cookie');
  if (authHeader && authHeader.startsWith('Bearer ')) {
    forwardHeaders.Authorization = authHeader;
  }
  if (cookieHeader) {
    forwardHeaders.Cookie = cookieHeader;
  }
  if (!forwardHeaders.Authorization && !forwardHeaders.Cookie) return false;

  const candidates = Array.from(
    new Set([API_ORIGIN, 'http://127.0.0.1:4000', 'http://localhost:4000'])
  );
  for (const origin of candidates) {
    try {
      const res = await fetch(`${origin}/api/v1/auth/me`, {
        headers: forwardHeaders,
        cache: 'no-store',
      });
      if (res.ok) {
        const data = (await res.json()) as { authenticated?: boolean; user?: { role?: string } };
        return Boolean(data.authenticated && data.user?.role === 'ADMIN');
      }
      if (res.status === 401 || res.status === 403) return false;
    } catch {
      // Try next origin
    }
  }
  return false;
}

export async function GET(request: Request) {
  try {
    if (!(await verifyAdmin(request))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const uploadsDir = path.join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });
    const entries = await readdir(uploadsDir);

    const assets = [];
    for (const filename of entries) {
      const ext = path.extname(filename).toLowerCase();
      if (!ALLOWED_EXTS.has(ext)) continue;
      const fullPath = path.join(uploadsDir, filename);
      const info = await stat(fullPath);
      if (!info.isFile()) continue;
      assets.push({
        filename,
        url: `/api/uploads/${filename}`,
        downloadUrl: `/api/uploads/${filename}?download=1`,
        sizeBytes: info.size,
        uploadedAt: info.mtime.toISOString(),
      });
    }

    assets.sort((a, b) => (a.uploadedAt < b.uploadedAt ? 1 : -1));
    return NextResponse.json(assets);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not list media files' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    if (!(await verifyAdmin(request))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const url = new URL(request.url);
    const filename = url.searchParams.get('file') || '';
    const base = path.basename(filename);
    const ext = path.extname(base).toLowerCase();

    if (!base || base !== filename || !ALLOWED_EXTS.has(ext)) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
    }

    const fullPath = path.join(process.cwd(), 'uploads', base);
    await unlink(fullPath);
    return NextResponse.json({ deleted: true, filename: base });
  } catch {
    return NextResponse.json({ error: 'File not found or could not be deleted' }, { status: 404 });
  }
}
