'use client';

import QRCode from 'qrcode';
import { useState, useEffect } from 'react';

interface PixQRCodeProps {
  pixKey: string;
  amount: number;
  receiverName: string;
  txId: string;
  city?: string;
}

export default function PixQRCode({ pixKey, amount, receiverName, txId, city = 'SAO PAULO' }: PixQRCodeProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Payload EMVCO simplificado para Pix (formato usado por bancos brasileiros)
    // Para MVP: QR code com link de pagamento via Pix
    const payload = `00020126580014br.gov.bcb.pix0114${pixKey}520400005303986540${amount.toFixed(2)}5802BR59${receiverName.length.toString().padStart(2, '0')}${receiverName}60${city.length.toString().padStart(2, '0')}${city}62070503***6304`;

    QRCode.toDataURL(payload, { margin: 2, width: 240 })
      .then((url: string) => {
        setQrDataUrl(url);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [pixKey, amount, receiverName, txId, city]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-[#111] rounded-xl border border-white/10">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-3" />
        <p className="text-sm text-slate-400">Gerando QR Code Pix...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-4 p-6 bg-[#111] rounded-xl border border-white/10">
      <img src={qrDataUrl} alt="QR Code Pix" className="w-48 h-48" />
      <div className="text-center">
        <p className="text-xs text-slate-500 uppercase tracking-wider">Pix — Copia e cola</p>
        <div className="flex items-center justify-center gap-2 mt-1 mb-3">
          <span className="text-xs font-mono text-slate-300 bg-[#0a0a0a] px-2 py-1 rounded border border-white/10 break-all max-w-xs">
            {pixKey}
          </span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(pixKey);
            }}
            className="text-[10px] text-orange-500 bg-orange-500/10 px-2 py-1 rounded hover:bg-orange-500/20 transition"
          >
            Copiar
          </button>
        </div>
        <p className="text-2xl font-bold text-white">R$ {amount.toFixed(2)}</p>
        <p className="text-xs text-slate-500">Chave Pix: {pixKey}</p>
      </div>
    </div>
  );
}
