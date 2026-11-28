'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ITEMS, CATEGORIES, type Item } from '@/data/catalog';
import { Mail, Lock, Video, Copy, Check, RefreshCw } from 'lucide-react';

const API_BASE = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
const ADMIN_CODE = 'ADM2026';

export default function Membro() {
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'authorized' | 'unauthorized' | 'checking'>('loading');
  const [activeCategory, setActiveCategory] = useState<string>('Todas');
  const [copied, setCopied] = useState<string | null>(null);
  const [accessCode, setAccessCode] = useState<string | null>(null);

  useEffect(() => {
    checkAccess();
  }, []);

  const checkAccess = async () => {
    setStatus('checking');
    try {
      const savedCode = localStorage.getItem('toqhub_access_code');

      if (savedCode) {
        // Código de ADM não precisa verificar no servidor
        if (savedCode === ADMIN_CODE) {
          setStatus('authorized');
          setAccessCode(savedCode);
          return;
        }

        const res = await fetch(`${API_BASE}/api/verify-access?code=${encodeURIComponent(savedCode)}`);
        const data = await res.json();
        if (data.authorized) {
          setStatus('authorized');
          setAccessCode(savedCode);
          return;
        }
      }

      setStatus('unauthorized');
    } catch (e) {
      setStatus('unauthorized');
    }
  };

  const handleEnter = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget as HTMLFormElement);
    const code = formData.get('code') as string;

    if (!code) return;

    try {
      // Código de ADM libera acesso sem pagamento
      if (code === ADMIN_CODE) {
        localStorage.setItem('toqhub_access_code', code);
        setStatus('authorized');
        setAccessCode(code);
        return;
      }

      const res = await fetch(`${API_BASE}/api/verify-access?code=${encodeURIComponent(code)}`);
      const data = await res.json();

      if (data.authorized) {
        localStorage.setItem('toqhub_access_code', code);
        setStatus('authorized');
        setAccessCode(code);
      } else {
        alert('Código de acesso inválido ou expirado.');
      }
    } catch (e) {
      alert('Erro ao verificar acesso. Tente novamente.');
    }
  };

  const logout = () => {
    localStorage.removeItem('toqhub_access_code');
    setStatus('unauthorized');
    setAccessCode(null);
  };

  // Tela de carregamento / verificando
  if (status === 'loading' || status === 'checking') {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-slate-400 text-sm">{status === 'checking' ? 'Verificando acesso...' : 'Carregando...'}</p>
        </div>
      </div>
    );
  }

  // Não autorizado — tela de entrada de código
  if (status === 'unauthorized') {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#111] border border-white/10 rounded-2xl p-8 text-center shadow-[0_0_40px_rgba(0,0,0,0.6)]">
          <div className="w-16 h-16 bg-[#111] border border-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Lock className="w-8 h-8 text-slate-400 mx-auto" />
          </div>
          <h2 className="text-2xl font-bold text-white mb-3">Área de membros</h2>
          <p className="text-slate-400 mb-8">
            Insira o código de acesso enviado por e-mail após a confirmação do pagamento Pix.
          </p>
          <form onSubmit={handleEnter} className="space-y-3">
            <input
              name="code"
              type="text"
              placeholder="Código de acesso (8 caracteres)"
              maxLength={8}
              autoCapitalize="characters"
              className="w-full bg-[#0a0a0a] border border-white/10 rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-orange-500 outline-none transition text-center font-mono text-lg tracking-widest"
            />
            <button
              type="submit"
              className="w-full py-3 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.4)] transition"
            >
              Entrar
            </button>
          </form>
          <p className="mt-6 text-xs text-slate-500">
            Não tem acesso?{' '}
            <a href="/checkout" className="text-orange-500 hover:text-orange-400 underline">
              Assine por R$ 19,90
            </a>
          </p>
          <p className="mt-2 text-xs text-slate-500">
            Código de ADM: <span className="text-orange-400 font-mono">ADM2026</span>
          </p>
        </div>
      </div>
    );
  }

  // Autorizado — catálogo completo
  const filtered = activeCategory === 'Todas'
    ? ITEMS
    : ITEMS.filter(i => i.category === activeCategory);

  const copyPrompt = async (prompt: string, id: string) => {
    await navigator.clipboard.writeText(prompt);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-100">
      <nav className="border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-green-500 flex items-center justify-center text-white font-bold text-lg">M</div>
            <span className="text-xl font-bold tracking-tight">mural<span className="text-orange-500 font-bold">ia</span> <span className="text-xs text-slate-400 ml-2">Membros</span></span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg">
              <Check className="w-4 h-4 text-green-400" />
              <span className="text-xs font-medium text-green-400">Acesso ativo</span>
            </div>
            <button
              onClick={logout}
              className="text-sm text-slate-400 hover:text-white flex items-center gap-1 px-3 py-1.5 rounded hover:bg-white/10 transition"
            >
              <Mail size={16} /> Sair
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-10">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">Catálogo completo — prompts de vídeo IA</h1>
            <p className="text-slate-400 max-w-2xl">
              Acesso liberado. Todos os vídeos recriados com prompts prontos para copiar.
              Use em qualquer IA de vídeo: Runway, Kling, Luma, Sora, Gemini Omni e outras.
            </p>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-lg border border-white/10">
            <Video className="w-4 h-4 text-green-500" />
            <span className="text-xs font-medium text-green-400">Plano ativo</span>
          </div>
        </div>

        {/* Filtros por categoria */}
        <div className="flex flex-wrap gap-2 mb-8">
          <button
            onClick={() => setActiveCategory('Todas')}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
              activeCategory === 'Todas'
                ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]'
                : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
            }`}
          >
            Todas ({ITEMS.length})
          </button>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition ${
                activeCategory === cat
                  ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.4)]'
                  : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-white/10'
              }`}
            >
              {cat} ({ITEMS.filter(i => i.category === cat).length})
            </button>
          ))}
        </div>

        {/* Grid de cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filtered.map(item => (
            <Card key={item.id} item={item} onCopy={copyPrompt} copied={copied} setCopied={setCopied} />
          ))}
        </div>
      </main>
    </div>
  );
}

function Card({
  item,
  onCopy,
  copied,
  setCopied,
}: {
  item: Item;
  onCopy: (p: string, id: string) => void;
  copied: string | null;
  setCopied: (id: string | null) => void;
}) {
  const isCopied = copied === item.id;

  return (
    <div
      className="group relative rounded-xl border border-white/10 bg-[#111] overflow-hidden hover:border-green-500/50 hover:shadow-[0_0_25px_rgba(34,197,94,0.15)] transition cursor-pointer"
    >
      <div className="aspect-video relative overflow-hidden bg-[#050505]">
        <img
          src={item.thumb}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent opacity-80" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-white line-clamp-1">{item.title}</h3>
            <span className="text-[10px] uppercase tracking-wider text-green-500 font-bold bg-green-500/10 px-2 py-0.5 rounded">
              {item.aspect}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{item.category}</p>
        </div>
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] text-white">
          ▶ Abrir vídeo
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => onCopy(item.prompt, item.id)}
            className="w-full py-2 bg-green-500/10 hover:bg-green-500/20 text-green-400 text-xs font-bold rounded border border-green-500/30 transition flex items-center justify-center gap-2"
          >
            {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />} {isCopied ? 'Copiado!' : 'Copiar prompt'}
          </button>
        </div>
      </div>
    </div>
  );
}
