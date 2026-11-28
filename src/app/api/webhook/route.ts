import { NextResponse } from 'next/server';
import { randomUUID } from 'crypto';
import {
  getPaymentByTxId,
  updatePayment,
  savePayment,
  saveAccess,
  getAccessByPaymentId,
} from '@/lib/db';
import { getResend } from '@/lib/resend';

const ACCESS_EXPIRES_DAYS = 365;
const WEBHOOK_SECRET = process.env.CAKTO_WEBHOOK_SECRET;

function generateAccessCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    // A Cakto envia o segredo no campo `secret` do corpo (e uma assinatura X-Cakto-Signature).
    const secret =
      (typeof body?.secret === 'string' ? body.secret : undefined) ||
      req.headers.get('x-webhook-secret') ||
      req.headers.get('webhook-secret') ||
      undefined;
    if (WEBHOOK_SECRET && secret !== WEBHOOK_SECRET) {
      return NextResponse.json({ error: 'Secret inválido' }, { status: 401 });
    }

    const event = body.event;

    // Só processa compra aprovada
    if (event !== 'purchase_approved') {
      return NextResponse.json({ ok: true, message: `Evento ignorado: ${event}` });
    }

    // Webhook V2 pode entregar `data` como array (pega o pedido principal)
    const data = Array.isArray(body.data) ? body.data[0] : body.data;

    const txId = data?.id;
    const customerEmail = data?.customer?.email;
    const customerName = data?.customer?.name;

    if (!txId || !customerEmail) {
      return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 });
    }

    // Busca ou cria o pagamento
    let payment = await getPaymentByTxId(txId);

    if (!payment) {
      const id = randomUUID();
      const now = new Date().toISOString();
      payment = {
        id,
        txId,
        pixKey: 'cakto',
        amount: 19.9,
        status: 'paid',
        customerEmail,
        customerName: customerName || null,
        createdAt: now,
        paidAt: now,
      };
      await savePayment(payment);
    } else if (payment.status === 'paid') {
      // segue para checar/criar acesso (idempotente)
    } else {
      const now = new Date().toISOString();
      await updatePayment(txId, { status: 'paid', paidAt: now });
      payment = { ...payment, status: 'paid', paidAt: now };
    }

    // Verifica se já existe acesso para este pagamento
    const existingAccess = await getAccessByPaymentId(payment.id);
    if (existingAccess) {
      return NextResponse.json({
        ok: true,
        message: 'Acesso já liberado',
        code: existingAccess.code,
      });
    }

    // Gera código de acesso
    const accessCode = generateAccessCode();
    const now = new Date().toISOString();
    const expiresAt = new Date(
      Date.now() + ACCESS_EXPIRES_DAYS * 24 * 60 * 60 * 1000
    ).toISOString();

    await saveAccess({
      id: randomUUID(),
      code: accessCode,
      email: customerEmail,
      paymentId: payment.id,
      createdAt: now,
      expiresAt,
    });

    // Envia e-mail de confirmação (se Resend configurado)
    const resendInstance = getResend();
    if (resendInstance && customerEmail) {
      try {
        await resendInstance.emails.send({
          from: process.env.RESEND_FROM || 'Muralia <onboarding@resend.dev>',
          to: [customerEmail],
          subject: 'Seu acesso ao Muralia foi liberado 🎉',
          html: `
            <div style="font-family: system-ui, sans-serif; background: #0a0a0a; color: #fff; padding: 32px;">
              <h1 style="color: #f97316;">Muralia — Acesso liberado!</h1>
              <p>Olá${customerName ? `, ${customerName}` : ''},</p>
              <p>Seu pagamento foi confirmado e seu acesso ao Muralia está liberado.</p>
              <div style="background: #111; border: 1px solid #333; border-radius: 12px; padding: 20px; margin: 24px 0; text-align: center;">
                <p style="margin: 0; color: #666; font-size: 14px;">Seu código de acesso:</p>
                <p style="margin: 8px 0 0; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #fff;">${accessCode}</p>
              </div>
              <p><a href="${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/membro" style="color: #f97316; text-decoration: none; font-weight: bold;">Acessar a área de membros →</a></p>
              <p style="color: #666; font-size: 12px; margin-top: 24px;">Prompts de vídeo IA recriados do zero.</p>
            </div>
          `,
        });
      } catch (emailError) {
        console.error('Erro ao enviar e-mail:', emailError);
        // Não falha o webhook por causa do e-mail
      }
    }

    return NextResponse.json({ ok: true, accessCode });
  } catch (error) {
    console.error('Erro no webhook:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
