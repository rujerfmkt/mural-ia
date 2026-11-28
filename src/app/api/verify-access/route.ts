import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const code = searchParams.get('code');
  const email = searchParams.get('email');

  if (!code && !email) {
    return NextResponse.json({ authorized: false }, { status: 400 });
  }

  let access: any;

  if (code) {
    access = db.prepare('SELECT * FROM accesses WHERE code = ?').get(code);
  } else if (email) {
    access = db.prepare('SELECT * FROM accesses WHERE email = ? ORDER BY createdAt DESC LIMIT 1').get(email);
  }

  if (!access) {
    return NextResponse.json({ authorized: false });
  }

  const now = new Date();
  const expiresAt = access.expiresAt ? new Date(access.expiresAt) : null;
  const isExpired = expiresAt ? now > expiresAt : false;

  return NextResponse.json({
    authorized: !isExpired,
    code: access.code,
    email: access.email,
    createdAt: access.createdAt,
    expiresAt: access.expiresAt,
  });
}
