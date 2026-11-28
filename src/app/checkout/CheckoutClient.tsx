'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Mail, CheckCircle, ArrowRight, Copy, CreditCard, RefreshCw } from 'lucide-react';

const AMOUNT = 19.90;

type Step = 'payment' | 'confirm' | 'success';

interface CheckoutClientProps {
  initialTxId?: string;
}

export function CheckoutClient({ initialTxId }: CheckoutClientProps) {
  const router = useRouter();

  const [step, setStep] = useState<Step>('payment');
  const [payment, setPayment] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [polling, setPolling] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');

  const API_BASE = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  // Se veio com txId inicial, busca os dados do pagamento
  useEffect(() => {
    if (initialTxId && !payment) {
      createPayment(initialTxId);
    }
  }, [initialTxId, payment]);

  const createPayment = async (txId?: string) => {
    if (!customerEmail && !txId) {
      setError('Informe seu e-mail');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/create-payment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: customerEmail, name: customerName }),
      });
      const data = await res.json();
      if (data.error) {
        setError(data.error);
      } else {
        setPayment(data);
      }
    } catch (e) {
      setError('Erro ao gerar pagamento');
    } finally {
      setLoading(false);
    }
  };

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    await createPayment();
  };

  const copyPixKey = () => {
    if (!payment?.pixKey) return;
    navigator.clipboard.writeText(payment.pixKey);
  };

  const handleConfirm = () => {
    setStep('confirm');
    setPolling(true);
    startPolling();
  };

  const handleReturn = () => {
    setStep('payment');
    setPolling(false);
  };

  const handleGoToMembers = () => {
    router.push('/membro');
  };

  // Polling automático para verificar se o pagamento foi confirmado
  const startPolling = () => {
    if (!payment?.txId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${API_BASE}/api/payment-status/${payment.txId}`);
        const data = await res.json();

        if (data.status === 'paid') {
          setPolling(false);
          clearInterval(interval);
          setStep('success');
        } else if (data.status === 'failed') {
          setPolling(false);
          clearInterval(interval);
          setError('Pagamento não foi confirmado. Tente novamente.');
          setStep('payment');
        }
      } catch (e) {
        // Silencioso - tenta novamente no próximo ciclo
      }
    }, 5000);

    // Para após 5 minutos
    setTimeout(() => {
      setPolling(false);
      clearInterval(interval);
    }, 300000);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-100 flex flex-col">
      <nav className="border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-orange-500 flex items-center justify-center text-white font-bold text-lg">T</div>
            <span className="text-xl font-bold tracking-tight">mural<span className="text-orange-500 font-bold">ia</span></span>
          </div>
          <a href="/" className="text-sm text-slate-400 hover:text-white">Voltar</a>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-12 flex-grow">
        {step === 'payment' && !payment && (
          <div className="text-center space-y-8 py-20">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-500 text-xs font-bold uppercase tracking-wider">
              <CreditCard size={14} /> Pagamento único
            </div>

            <h1 className="text-3xl font-bold mb-2">Muralia — Prompts de Vídeo IA</h1>
            <p className="text-slate-400 max-w-md mx-auto mb-8">
              Acesso ilimitado a todos os cards de prompts recriados.
              Vídeos de exemplo + prompt pronto para copiar em qualquer IA de vídeo.
            </p>

            <form onSubmit={handlePay} className="space-y-4">
              <div className="text-left">
                <label className="block text-xs text-slate-400 uppercase tracking-wider mb-2">Seu e-mail</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-orange-500 outline-none transition"
                />
                <label className="block text-xs text-slate-400 uppercase tracking-wider mt-4 mb-2">Seu nome (opcional)</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="João Silva"
                  className="w-full bg-[#111] border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-orange-500 outline-none transition"
                />
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm rounded px-4 py-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5" /> : <CreditCard size={18} />}
                {loading ? 'Gerando pagamento Pix...' : 'Gerar pagamento Pix'}
              </button>
            </form>

            <p className="text-xs text-slate-600">
              Pagamento via Pix. Acesso liberado automaticamente após confirmação.
            </p>
          </div>
        )}

        {step === 'payment' && payment && (
          <>
            <div className="bg-[#111] border border-white/10 rounded-2xl p-8 mx-auto max-w-lg shadow-[0_0_30px_rgba(0,0,0,0.5)]">
              <div className="text-right mb-6">
                <span className="text-xs text-slate-500 uppercase tracking-wider">Valor</span>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-4xl font-bold text-white">R$ {AMOUNT.toFixed(2)}</span>
                  <span className="text-sm text-slate-400">único</span>
                </div>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-slate-500 uppercase tracking-wider">Código da transação</span>
                  <button
                    onClick={() => navigator.clipboard.writeText(payment.txId)}
                    className="text-[10px] text-orange-500 bg-orange-500/10 px-2 py-1 rounded hover:bg-orange-500/20 transition"
                  >
                    Copiar
                  </button>
                </div>
                <div className="text-xs font-mono text-slate-300 bg-[#0a0a0a] px-3 py-2 rounded border border-white/10 break-all">
                  {payment.txId}
                </div>
              </div>

              <div className="flex flex-col items-center justify-center gap-4 p-4 bg-[#0a0a0a] rounded-xl border border-white/10">
                <img src={payment.qrCode} alt="QR Code Pix" className="w-48 h-48" />
                <div className="text-center">
                  <p className="text-xs text-slate-500 uppercase tracking-wider">Pix — Copia e cola</p>
                  <div className="flex items-center justify-center gap-2 mt-1 mb-3">
                    <span className="text-xs font-mono text-slate-300 bg-[#050505] px-2 py-1 rounded border border-white/10 break-all max-w-xs">
                      {payment.pixKey}
                    </span>
                    <button
                      onClick={copyPixKey}
                      className="text-[10px] text-orange-500 bg-orange-500/10 px-2 py-1 rounded hover:bg-orange-500/20 transition"
                    >
                      <Copy size={12} className="mr-1" /> Copiar chave
                    </button>
                  </div>
                  <p className="text-2xl font-bold text-white">R$ {AMOUNT.toFixed(2)}</p>
                  <p className="text-xs text-slate-500">Chave Pix: {payment.pixKey}</p>
                </div>
              </div>

              <p className="text-xs text-slate-500 mt-6 text-center">
                Pague com qualquer app bancário (Pix). Após a confirmação, seu acesso será liberado automaticamente.
              </p>

              <button
                onClick={handleConfirm}
                className="w-full py-4 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] transition flex items-center justify-center gap-2"
              >
                <ArrowRight size={18} /> Já paguei — verificar acesso
              </button>
            </div>

            <div className="mt-8 text-center">
              <button
                onClick={() => {
                  setPayment(null);
                  setError(null);
                }}
                className="text-sm text-slate-500 hover:text-white underline"
              >
                Gerar novo pagamento
              </button>
            </div>
          </>
        )}

        {step === 'confirm' && (
          <div className="text-center space-y-6 py-20">
            <div className="flex flex-col items-center gap-3">
              <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
              <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-500 text-xs font-bold uppercase tracking-wider">
                <RefreshCw size={14} /> Verificando pagamento Pix...
              </div>
            </div>
            <h2 className="text-2xl font-bold">Aguarde a confirmação</h2>
            <p className="text-slate-400 max-w-md mx-auto">
              Estamos verificando se seu pagamento Pix foi confirmado. Isso costuma levar alguns segundos.
              Você será redirecionado automaticamente para a área de membros assim que for identificado.
            </p>
            <p className="text-xs text-slate-600 mt-4">
              Se o pagamento foi feito recentemente, pode demorar até 1 minuto para aparecer no sistema bancário.
            </p>

            <div className="mt-8">
              <button
                onClick={handleReturn}
                className="text-sm text-slate-400 hover:text-white underline"
              >
                Voltar à tela de pagamento
              </button>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="text-center py-20">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-8 h-8 text-green-500 mx-auto" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">Acesso liberado! 🎉</h2>
            <p className="text-slate-400 mb-8 max-w-md mx-auto">
              Seu pagamento foi confirmado. Verifique seu e-mail para o código de acesso.
            </p>
            <button
              onClick={handleGoToMembers}
              className="px-6 py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] transition"
            >
              Ir para a área de membros
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
