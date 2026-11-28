import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';
import { savePayment } from '@/lib/db';
import QRCode from 'qrcode';

const PIX_KEY = process.env.NEXT_PUBLIC_PIX_KEY || 'seu-pix@exemplo.com';
const RECEIVER_NAME = process.env.NEXT_PUBLIC_RECEIVER_NAME || 'TOQ.Hub';
const AMOUNT = 19.90;
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

export async function POST(req: Request) {
  try {
    const { email, name } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'E-mail é obrigatório' }, { status: 400 });
    }

    const id = uuidv4();
    const txId = `TOQ${Date.now().toString(36).toUpperCase()}`;
    const now = new Date().toISOString();

    // Gera payload EMVCO Pix (estático com txId único)
    const payload = `00020126580014br.gov.bcb.pix0114${PIX_KEY}520400005303986540${AMOUNT.toFixed(2)}5802BR59${RECEIVER_NAME.length.toString().padStart(2, '0')}${RECEIVER_NAME}6009SAO PAULO62070503***6304`;

    // Salva pagamento no banco
    await savePayment({
      id,
      txId,
      pixKey: PIX_KEY,
      amount: AMOUNT,
      status: 'pending',
      customerEmail: email,
      customerName: name || null,
      createdAt: now,
      paidAt: null,
    });

    // Gera QR Code
    const qrDataUrl = await QRCode.toDataURL(payload, { margin: 2, width: 240 });

    return NextResponse.json({
      id,
      txId,
      amount: AMOUNT,
      pixKey: PIX_KEY,
      receiverName: RECEIVER_NAME,
      qrCode: qrDataUrl,
      checkoutUrl: `${BASE_URL}/checkout?txId=${txId}`,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(), // 30 min
    });
  } catch (error) {
    console.error('Erro ao criar pagamento:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
