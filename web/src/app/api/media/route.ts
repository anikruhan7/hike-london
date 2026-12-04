import { NextResponse } from 'next/server';
import { mkdir, readdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';

const API_ORIGIN = (process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
const ALLOWED_EXTS = new Set(['.jpg', '.jpeg', '.png', '.webp', '.svg']);

function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'hike-london-media';
  if (!url || !key) return null;
  return { url, key, bucket };
}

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

  const isRemote = API_ORIGIN.startsWith('https://');
  const candidates = isRemote
    ? [API_ORIGIN]
    : Array.from(new Set([API_ORIGIN, 'http://127.0.0.1:4000', 'http://localhost:4000']));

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

function supabaseAuthHeaders(key: string, extra?: Record<string, string>) {
  const headers: Record<string, string> = { apikey: key, ...extra };
  if (key.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${key}`;
  }
  return headers;
}

export async function GET(request: Request) {
  try {
    if (!(await verifyAdmin(request))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const sb = getSupabaseConfig();
    if (sb) {
      const res = await fetch(`${sb.url}/storage/v1/object/list/${sb.bucket}`, {
        method: 'POST',
        headers: supabaseAuthHeaders(sb.key, { 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          prefix: '',
          limit: 200,
          sortBy: { column: 'created_at', order: 'desc' },
        }),
        cache: 'no-store',
      });
      if (!res.ok) {
        return NextResponse.json([]);
      }
      const items = (await res.json()) as Array<{
        name: string;
        created_at?: string;
        updated_at?: string;
        metadata?: { size?: number };
      }>;

      const assets = items
        .filter((it) => ALLOWED_EXTS.has(path.extname(it.name).toLowerCase()))
        .map((it) => {
          const publicUrl = `${sb.url}/storage/v1/object/public/${sb.bucket}/${encodeURIComponent(it.name)}`;
          return {
            filename: it.name,
            url: publicUrl,
            downloadUrl: `${publicUrl}?download=${encodeURIComponent(it.name)}`,
            sizeBytes: Number(it.metadata?.size || 0),
            uploadedAt: it.updated_at || it.created_at || new Date().toISOString(),
          };
        });
      return NextResponse.json(assets);
    }

    // Local disk fallback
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

    const sb = getSupabaseConfig();
    if (sb) {
      const delRes = await fetch(`${sb.url}/storage/v1/object/${sb.bucket}/${encodeURIComponent(base)}`, {
        method: 'DELETE',
        headers: supabaseAuthHeaders(sb.key),
      });
      if (!delRes.ok) {
        return NextResponse.json({ error: 'Could not delete file from Supabase Storage' }, { status: 500 });
      }
      return NextResponse.json({ deleted: true, filename: base });
    }

    const fullPath = path.join(process.cwd(), 'uploads', base);
    await unlink(fullPath);
    return NextResponse.json({ deleted: true, filename: base });
  } catch {
    return NextResponse.json({ error: 'File not found or could not be deleted' }, { status: 404 });
  }
}
