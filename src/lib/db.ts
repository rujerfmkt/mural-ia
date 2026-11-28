import { getStore } from '@netlify/blobs';

/**
 * Camada de persistência do Muralia.
 *
 * Em produção (Netlify) usa Netlify Blobs (armazenamento nativo, sem filesystem).
 * Localmente (dev) usa memória, para não exigir nada instalado.
 *
 * O SQLite antigo (better-sqlite3) não funciona no Netlify Functions porque o
 * filesystem é somente leitura em tempo de execução.
 */

export type Payment = {
  id: string;
  txId: string;
  pixKey: string;
  amount: number;
  status: 'pending' | 'paid' | 'failed';
  customerEmail: string | null;
  customerName: string | null;
  createdAt: string;
  paidAt: string | null;
};

export type Access = {
  id: string;
  code: string;
  email: string;
  paymentId: string;
  createdAt: string;
  expiresAt: string | null;
};

const STORE_NAME = 'muralia';

function hasBlobs(): boolean {
  return Boolean(
    process.env.NETLIFY_BLOBS_CONTEXT ||
      (process.env.NETLIFY_BLOBS_SITE_ID && process.env.NETLIFY_BLOBS_TOKEN)
  );
}

function store() {
  if (process.env.NETLIFY_BLOBS_CONTEXT) {
    return getStore(STORE_NAME);
  }
  return getStore({
    name: STORE_NAME,
    siteID: process.env.NETLIFY_BLOBS_SITE_ID as string,
    token: process.env.NETLIFY_BLOBS_TOKEN as string,
  });
}

// ---- fallback em memória (dev) ----
const memPayments = new Map<string, Payment>(); // key: txId
const memCodes = new Map<string, Access>(); // key: code
const memEmailToCode = new Map<string, string>(); // email -> code
const memPaymentAccess = new Map<string, Access>(); // paymentId -> access

function paymentKey(txId: string) {
  return `payments/${txId}`;
}
function codeKey(code: string) {
  return `codes/${code}`;
}
function emailKey(email: string) {
  return `email-codes/${encodeURIComponent(email.toLowerCase())}`;
}
function paymentAccessKey(paymentId: string) {
  return `payment-access/${paymentId}`;
}

async function setJSON(key: string, value: unknown) {
  if (hasBlobs()) {
    await store().setJSON(key, value);
  }
}

async function getJSON<T>(key: string): Promise<T | null> {
  if (hasBlobs()) {
    const v = await store().get(key, { type: 'json' });
    return (v as T) ?? null;
  }
  return null;
}

// ---------------- Payments ----------------

export async function savePayment(payment: Payment): Promise<void> {
  if (hasBlobs()) {
    await setJSON(paymentKey(payment.txId), payment);
    return;
  }
  memPayments.set(payment.txId, payment);
}

export async function getPaymentByTxId(txId: string): Promise<Payment | null> {
  if (hasBlobs()) {
    return getJSON<Payment>(paymentKey(txId));
  }
  return memPayments.get(txId) ?? null;
}

export async function updatePayment(
  txId: string,
  patch: Partial<Payment>
): Promise<Payment | null> {
  const current = await getPaymentByTxId(txId);
  if (!current) return null;
  const updated: Payment = { ...current, ...patch };
  await savePayment(updated);
  return updated;
}

// ---------------- Accesses ----------------

export async function saveAccess(access: Access): Promise<void> {
  if (hasBlobs()) {
    await setJSON(codeKey(access.code), access);
    await setJSON(emailKey(access.email), access.code);
    await setJSON(paymentAccessKey(access.paymentId), access);
    return;
  }
  memCodes.set(access.code, access);
  memEmailToCode.set(access.email.toLowerCase(), access.code);
  memPaymentAccess.set(access.paymentId, access);
}

export async function getAccessByCode(code: string): Promise<Access | null> {
  if (hasBlobs()) {
    return getJSON<Access>(codeKey(code));
  }
  return memCodes.get(code) ?? null;
}

export async function getAccessByEmail(email: string): Promise<Access | null> {
  if (hasBlobs()) {
    const stored = await store().get(emailKey(email), { type: 'text' });
    if (!stored) return null;
    return getAccessByCode(stored);
  }
  const code = memEmailToCode.get(email.toLowerCase());
  return code ? memCodes.get(code) ?? null : null;
}

export async function getAccessByPaymentId(
  paymentId: string
): Promise<Access | null> {
  if (hasBlobs()) {
    return getJSON<Access>(paymentAccessKey(paymentId));
  }
  return memPaymentAccess.get(paymentId) ?? null;
}
