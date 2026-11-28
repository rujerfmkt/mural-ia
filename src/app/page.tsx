'use client';

import { useState } from 'react';
import { ITEMS, CATEGORIES, type Item } from '@/data/catalog';
import { Play, ArrowRight, ShieldCheck, Check } from 'lucide-react';

const PREVIEW_COUNT = 4; // cards gratuitos na home

export default function Home() {
  const [activeCategory, setActiveCategory] = useState<string>('Todas');
  const [copied, setCopied] = useState<string | null>(null);

  const previewItems = ITEMS.slice(0, PREVIEW_COUNT);
  const filtered = activeCategory === 'Todas'
    ? previewItems
    : previewItems.filter(i => i.category === activeCategory);

  const copyPrompt = async (prompt: string, id: string) => {
    await navigator.clipboard.writeText(prompt);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-slate-100">
      <nav className="border-b border-white/10 bg-[#0a0a0a]/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-orange-500 flex items-center justify-center text-white font-bold text-lg">T</div>
            <span className="text-xl font-bold tracking-tight">mural<span className="text-orange-500 font-bold">ia</span></span>
          </div>
          <div className="flex items-center gap-3">
            <a href="/membro" className="hidden md:block text-sm text-slate-400 hover:text-white">Já sou assinante</a>
            <a
              href="/checkout"
              className="px-4 py-2 bg-orange-500 text-white text-sm font-bold rounded-xl hover:bg-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.4)] transition"
            >
              Assinar R$ 19,90
            </a>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-orange-500/30 bg-orange-500/10 text-orange-500 text-xs font-bold uppercase tracking-wider mb-6">
            <ShieldCheck size={14} /> Recriado do zero
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">Prompts de vídeo IA para copiar e usar</h1>
          <p className="text-slate-400 text-lg max-w-2xl mx-auto leading-relaxed">
            Vídeos comerciais recriados com prompts prontos para copiar em qualquer IA de vídeo.
            Sem direitos autorais de terceiros — tudo produzido do zero.
          </p>
        </div>

        {/* Preview cards */}
        <div className="mb-12">
          <h2 className="text-xl font-bold mb-6">Preview — {PREVIEW_COUNT} cards gratuitos</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map(item => (
              <PreviewCard key={item.id} item={item} onCopy={copyPrompt} copied={copied} setCopied={setCopied} />
            ))}
          </div>
        </div>

        {/* CTA para pagamento */}
        <div className="bg-[#111] border border-white/10 rounded-2xl p-8 md:p-12 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Quer acesso a todos os {ITEMS.length} prompts?</h2>
          <p className="text-slate-400 mb-8 max-w-xl mx-auto">
            Assine por apenas R$ 19,90 (pagamento único) e tenha acesso ilimitado ao catálogo completo,
            organizado por categoria, com vídeos de exemplo e prompts prontos para copiar.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <span className="text-2xl font-bold text-white sm:mr-4">R$ 19,90 único</span>
            <a
              href="/checkout"
              className="px-8 py-4 bg-orange-500 text-white font-bold rounded-xl hover:bg-orange-400 shadow-[0_0_25px_rgba(249,115,22,0.5)] transition text-lg"
            >
              <ArrowRight size={20} /> Assinar agora pelo Pix
            </a>
          </div>
          <p className="text-xs text-slate-600 mt-6">
            Pagamento via Pix. Acesso liberado após confirmação.
          </p>
        </div>

        {/* Como funciona */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
          <FeatureCard
            icon={<Play className="w-6 h-6 text-orange-500" />}
            title="Assista o resultado"
            description="Cada card tem o vídeo recriado pelo TOQ. para você ver o que o prompt gera."
          />
          <FeatureCard
            icon={<ShieldCheck className="w-6 h-6 text-orange-500" />}
            title="Sem direitos autorais"
            description="Todo o conteúdo é recriado do zero, livre de materiais de terceiros."
          />
          <FeatureCard
            icon={<ArrowRight className="w-6 h-6 text-orange-500" />}
            title="Copie e use em qualquer IA"
            description="Prompt pronto para colar no Runway, Kling, Luma, Sora, Gemini Omni e outras."
          />
        </div>
      </main>

      <footer className="border-t border-white/10 bg-[#0a0a0a] py-8 mt-12">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-xs text-slate-500">Prompts de vídeo IA recriados do zero.</p>
          <p className="text-xs text-slate-500">Pagamento único R$ 19,90 via Pix.</p>
        </div>
      </footer>
    </div>
  );
}

function PreviewCard({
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
    <div className="group relative rounded-xl border border-white/10 bg-[#111] overflow-hidden hover:border-orange-500/50 hover:shadow-[0_0_25px_rgba(249,115,22,0.15)] transition">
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
            <span className="text-[10px] uppercase tracking-wider text-orange-500 font-bold bg-orange-500/10 px-2 py-0.5 rounded">
              {item.aspect}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">{item.category}</p>
        </div>
        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur px-2 py-1 rounded text-[10px] text-white">
          <Play size={12} className="mr-1" /> Preview
        </div>
      </div>

      <div className="p-4">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={() => onCopy(item.prompt, item.id)}
            className="w-full py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 text-xs font-bold rounded border border-orange-500/30 transition flex items-center justify-center gap-2"
          >
            {isCopied ? <Check className="w-4 h-4" /> : <Play className="w-4 h-4" />} {isCopied ? 'Copiado!' : 'Copiar prompt'}
          </button>
        </div>
        <p className="text-[10px] text-slate-500 mt-3 text-center uppercase tracking-wider">
          Preview grátis — assine para ver o vídeo completo
        </p>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-[#111] p-6 rounded-xl border border-white/10">
      <div className="w-10 h-10 rounded bg-orange-500/10 flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-400">{description}</p>
    </div>
  );
}
