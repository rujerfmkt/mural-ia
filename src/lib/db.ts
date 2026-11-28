import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'toqhub.db');

// Garante que o diretório existe
fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });

const db = new Database(DB_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS payments (
    id TEXT PRIMARY KEY,
    txId TEXT UNIQUE NOT NULL,
    pixKey TEXT NOT NULL,
    amount REAL NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    customerEmail TEXT,
    customerName TEXT,
    createdAt TEXT NOT NULL,
    paidAt TEXT,
    webhookPayload TEXT
  );

  CREATE TABLE IF NOT EXISTS accesses (
    id TEXT PRIMARY KEY,
    code TEXT UNIQUE NOT NULL,
    email TEXT NOT NULL,
    paymentId TEXT NOT NULL,
    createdAt TEXT NOT NULL,
    expiresAt TEXT,
    FOREIGN KEY (paymentId) REFERENCES payments(id)
  );

  CREATE INDEX IF NOT EXISTS idx_payments_txId ON payments(txId);
  CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
  CREATE INDEX IF NOT EXISTS idx_accesses_code ON accesses(code);
  CREATE INDEX IF NOT EXISTS idx_accesses_email ON accesses(email);
`);

export { db };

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
