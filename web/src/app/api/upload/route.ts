import { NextResponse } from 'next/server';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';

const API_ORIGIN = (process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000').replace(/\/+$/, '');
const MAX_BYTES = 5 * 1024 * 1024; // 5 MB

const MIME_BY_EXT: Record<'.jpg' | '.png' | '.webp', string> = {
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/**
 * Verifies real binary magic bytes (prevents spoofed Content-Type / disguised scripts).
 */
function detectSafeRasterExtension(buf: Buffer): '.jpg' | '.png' | '.webp' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return '.jpg';
  }
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return '.png';
  }
  if (
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return '.webp';
  }
  return null;
}

async function verifyAdminSession(headersToForward: Record<string, string>): Promise<boolean> {
  const isRemote = API_ORIGIN.startsWith('https://');
  const candidates = isRemote
    ? [API_ORIGIN]
    : Array.from(new Set([API_ORIGIN, 'http://127.0.0.1:4000', 'http://localhost:4000']));

  for (let attempt = 0; attempt < 2; attempt++) {
    for (const origin of candidates) {
      try {
        const res = await fetch(`${origin}/api/v1/auth/me`, {
          headers: headersToForward,
          cache: 'no-store',
        });
        if (res.ok) {
          const data = (await res.json()) as { authenticated?: boolean; user?: { role?: string } };
          return Boolean(data.authenticated && data.user?.role === 'ADMIN');
        }
        if (res.status === 401 || res.status === 403) return false;
      } catch {
        // Retry next origin / attempt
      }
    }
    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }
  throw new Error('Authentication service is temporarily unavailable. Please try again.');
}

async function uploadToSupabaseStorage(
  safeName: string,
  bytes: Buffer,
  contentType: string
): Promise<string | null> {
  const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/+$/, '');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) return null;

  const bucket = process.env.SUPABASE_STORAGE_BUCKET || 'hike-london-media';
  const headers: Record<string, string> = {
    apikey: serviceKey,
    'Content-Type': contentType,
    'x-upsert': 'true',
  };
  if (serviceKey.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${serviceKey}`;
  }
  const uploadRes = await fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${safeName}`, {
    method: 'POST',
    headers,
    body: new Uint8Array(bytes),
  });

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => '');
    throw new Error(`Supabase Storage upload failed (${uploadRes.status}): ${errText || 'Check bucket permissions'}`);
  }

  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${safeName}`;
}

export async function POST(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const cookieHeader = request.headers.get('cookie');
    const forwardHeaders: Record<string, string> = {};
    if (authHeader && authHeader.startsWith('Bearer ')) {
      forwardHeaders.Authorization = authHeader;
    }
    if (cookieHeader) {
      forwardHeaders.Cookie = cookieHeader;
    }

    if (!forwardHeaders.Authorization && !forwardHeaders.Cookie) {
      return NextResponse.json(
        { error: 'Unauthorized: please sign in to upload files.' },
        { status: 401 }
      );
    }

    const isAuthed = await verifyAdminSession(forwardHeaders);
    if (!isAuthed) {
      return NextResponse.json(
        { error: 'Session expired or unauthorized.' },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 });
    }

    if (file.size === 0 || file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: 'File must be between 1 byte and 5 MB.' },
        { status: 400 }
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    const verifiedExt = detectSafeRasterExtension(bytes);
    if (!verifiedExt) {
      return NextResponse.json(
        { error: 'Invalid image file. Only genuine JPG, PNG, or WebP images are permitted.' },
        { status: 400 }
      );
    }

    const safeName = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${verifiedExt}`;

    // Prefer Supabase Storage when configured (required for persistent uploads on Vercel)
    const supabasePublicUrl = await uploadToSupabaseStorage(
      safeName,
      bytes,
      MIME_BY_EXT[verifiedExt]
    );
    if (supabasePublicUrl) {
      return NextResponse.json({ url: supabasePublicUrl }, { status: 201 });
    }

    // Fallback: local disk uploads for local Mac/server development
    const uploadsDir = path.join(process.cwd(), 'uploads');
    await mkdir(uploadsDir, { recursive: true });
    await writeFile(path.join(uploadsDir, safeName), bytes);

    return NextResponse.json({ url: `/api/uploads/${safeName}` }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Image upload failed' },
      { status: 500 }
    );
  }
}
