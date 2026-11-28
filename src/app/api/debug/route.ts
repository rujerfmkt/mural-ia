import { NextResponse } from 'next/server';
import { getStore } from '@netlify/blobs';

export async function GET() {
  const info: any = {
    env: {
      NETLIFY: process.env.NETIFY || process.env.NETLIFY || null,
      hasCtx: Boolean(process.env.NETLIFY_BLOBS_CONTEXT),
      hasSite: Boolean(process.env.NETLIFY_BLOBS_SITE_ID),
    },
  };
  try {
    const store = getStore('muralia');
    await store.setJSON('debug/ping', { at: Date.now() });
    const back = await store.get('debug/ping', { type: 'json' });
    info.blobs = { ok: true, back };
  } catch (e: any) {
    info.blobs = { ok: false, message: e?.message || String(e), stack: (e?.stack || '').slice(0, 400) };
  }
  try {
    info.env.NETLIFY2 = process.env.NETLIFY || null;
    info.cwd = process.cwd();
  } catch {}
  return NextResponse.json(info, { status: 200 });
}
