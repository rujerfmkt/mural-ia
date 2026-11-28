import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ txId: string }> }
) {
  const { txId } = await params;

  const payment = db.prepare(
    'SELECT status, paidAt, customerEmail FROM payments WHERE txId = ?'
  ).get(txId) as any;

  if (!payment) {
    return NextResponse.json({ error: 'Pagamento não encontrado' }, { status: 404 });
  }

  return NextResponse.json({
    txId,
    status: payment.status,
    paidAt: payment.paidAt,
    customerEmail: payment.customerEmail,
  });
}
