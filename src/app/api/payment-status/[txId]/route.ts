import { NextResponse } from 'next/server';
import { getPaymentByTxId } from '@/lib/db';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ txId: string }> }
) {
  const { txId } = await params;

  const payment = await getPaymentByTxId(txId);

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
