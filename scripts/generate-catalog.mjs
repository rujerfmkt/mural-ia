import fs from 'fs';
import path from 'path';

const SRC = 'F:\\Users\\roger\\Desktop\\1-SAAS-Toq.Hub';
const OUT = 'src/data/catalog.ts';

const files = fs.readdirSync(SRC).filter(f => f.endsWith('.txt')).sort();

const categoryMap = {
  BEAUTY: 'Beleza',
  BOLSAS: 'Bolsas',
  BONE: 'Acessórios',
  CARRO: 'Automotivo',
  CARROS: 'Automotivo',
  CONSTRUÇÃO: 'Construção',
  CONSTRUCAO: 'Construção',
  COSMÉTICOS: 'Beleza',
  COSMETICOS: 'Beleza',
  DESIGN: 'Decoração',
  FASHION: 'Moda',
  FERRAMENTAS: 'Ferramentas',
  GOURMET: 'Alimentação',
  JACKET: 'Moda',
  JOIAS: 'Joias',
  MOVEIS: 'Móveis',
  MÓVEIS: 'Móveis',
  OCULOS: 'Moda',
  PLÁSTICA: 'Beleza',
  PLASTICA: 'Beleza',
  ROUPA: 'Moda',
  SAPATOS: 'Calçados',
  SCOOTER: 'Mobilidade',
  SUETER: 'Moda',
  SUÉTER: 'Moda',
  TENIS: 'Calçados',
};

function getCategory(name) {
  const upper = name.toUpperCase();
  for (const [key, cat] of Object.entries(categoryMap)) {
    if (upper.startsWith(key)) return cat;
  }
  return 'Geral';
}

function getAspect(name) {
  return name.toUpperCase().includes('HORIZONTAL') ? '16:9' : '9:16';
}

function getBaseName(file) {
  return file.replace(/\.txt$/, '');
}

const items = files.map(file => {
  const base = getBaseName(file);
  const full = fs.readFileSync(path.join(SRC, file), 'utf-8').trim();
  const category = getCategory(base);
  const aspect = getAspect(base);
  const mp4 = `/videos/${base}.mp4`;
  const jpg = `/thumbs/${base}.jpg`;
  const webp = `/thumbs/${base}.webp`;
  const thumb = fs.existsSync(path.join(SRC, `${base}.webp`)) ? `/thumbs/${base}.webp` : jpg;

  // Tenta extrair o prompt em inglês (parte após a descrição em português)
  // Estratégia: pega a partir da primeira linha que começa com letra maiúscula inglesa comum,
  // ou simplesmente armazena o conteúdo inteiro.
  const lines = full.split('\n');
  let promptStart = 0;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i].trim();
    if (l.match(/^(Create|A|The|Open|Send|Upload|1\.)/i)) {
      promptStart = i;
      break;
    }
  }
  const englishPrompt = lines.slice(promptStart).join('\n').trim() || full;

  return {
    id: base,
    title: base.replace(/[-_]/g, ' '),
    category,
    aspect,
    video: mp4,
    thumb,
    prompt: englishPrompt,
    fullText: full,
  };
});

const ts = `// Gerado automaticamente a partir de F:\\Users\\roger\\Desktop\\1-SAAS-Toq.Hub
// Não editar manualmente. Rode: node scripts/generate-catalog.mjs

export type Item = {
  id: string;
  title: string;
  category: string;
  aspect: '9:16' | '16:9';
  video: string;
  thumb: string;
  prompt: string;
  fullText: string;
};

export const ITEMS: Item[] = ${JSON.stringify(items, null, 2)};

export const CATEGORIES = Array.from(new Set(ITEMS.map(i => i.category))).sort();
`;

fs.writeFileSync(OUT, ts, 'utf-8');
console.log(`Gerado ${items.length} itens em ${OUT}`);
console.log('Categorias:', JSON.stringify(Array.from(new Set(items.map(i => i.category))).sort()));
