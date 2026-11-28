# Muralia — Guia de Deploy na Vercel

O código está pronto e buildado. Como eu não consigo acessar a sua conta da Vercel nem o seu navegador, você precisa fazer esses 4 passos:

---

## 1. Subir o código para o GitHub

A Vercel faz deploy a partir de um repositório Git.

Crie um repositório no GitHub chamado `mural-ia` (ou outro nome que preferir), então dentro da pasta do projeto:

```bash
# Dentro da pasta toq-hub
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/SEU-USUARIO/mural-ia.git
git branch -M main
git push -u origin main
```

Ou faça o upload direto pela interface do GitHub no navegador.

---

## 2. Conectar na Vercel

1. Acesse [vercel.com](https://vercel.com) e faça login
2. Clique em **"Add New Project"** → **"Import Git Repository"**
3. Selecione o repositório `mural-ia`
4. Clique em **Deploy**

Ao terminar, você terá uma URL como: `https://mural-ia.vercel.app`

---

## 3. Variáveis de ambiente na Vercel

Vá em **Project Settings → Environment Variables** e adicione:

| Chave | Valor |
|-------|-------|
| `NEXT_PUBLIC_PIX_KEY` | Sua chave Pix real (ex: `seu@email.com` ou CPF/CNPJ) |
| `NEXT_PUBLIC_RECEIVER_NAME` | `Muralia` |
| `NEXT_PUBLIC_BASE_URL` | `https://mural-ia.vercel.app` |
| `RESEND_API_KEY` | Chave da Resend (crie em [resend.com](https://resend.com)) |
| `CAKTO_WEBHOOK_SECRET` | (Opcional) Qualquer valor secreto, se quiser validar o webhook |

Salve. A Vercel faz um novo deploy automaticamente.

---

## 4. Configurar o webhook na Cakto

No painel da Cakto, na tela "Adicionar Webhook":

| Campo | Valor |
|-------|-------|
| **Nome** | `Muralia` |
| **URL** | `https://mural-ia.vercel.app/api/webhook` |
| **Produto** | Muralia (ou o produto que você criou) |
| **Eventos** | `Compra aprovada` (marque este) |
| **Tipo de disparo** | `Individual (envia um evento para cada item vendido)` |
| **Modelo** | Deixe como está (já mostra o JSON correto) |
| **Chave secreta** | Opcional — se preencher, coloque o mesmo valor em `CAKTO_WEBHOOK_SECRET` |

⚠️ **Importante:** A Cakto não aceita `localhost`. A URL deve ser `https://`.

---

## Como o fluxo fica

1. Cliente paga na Cakto (Pix gerado por ela)
2. Cakto dispara webhook `purchase_approved` para `https://mural-ia.vercel.app/api/webhook`
3. O endpoint gera um código de acesso de 8 caracteres, salva no banco e envia e-mail automático via Resend
4. Cliente recebe o e-mail com o código e entra na área de membros

---

## Arquivos do projeto

- `src/app/page.tsx` — Home (preview grátis + CTA de pagamento)
- `src/app/checkout/CheckoutClient.tsx` — Checkout com QR Code Pix dinâmico
- `src/app/checkout/page.tsx` — Wrapper do checkout (Server Component)
- `src/app/membro/page.tsx` — Área de membros protegida por código de acesso
- `src/app/api/create-payment/route.ts` — Gera pagamento Pix
- `src/app/api/webhook/route.ts` — Recebe webhook da Cakto, libera acesso, envia e-mail
- `src/app/api/payment-status/[txId]/route.ts` — Consulta status do pagamento
- `src/app/api/verify-access/route.ts` — Valida código de acesso
- `src/lib/db.ts` — Banco SQLite local (pagamentos e acessos)
- `src/lib/resend.ts` — Cliente Resend para e-mails
- `src/data/catalog.ts` — 39 prompts recriados, 13 categorias
- `scripts/generate-catalog.mjs` — Regenera o catálogo a partir da pasta de exemplos
- `.env.local` — Variáveis de ambiente locais (não subir para o GitHub)

---

## Se quiser adicionar mais prompts depois

Coloque os arquivos `nome.mp4`, `nome.jpg` e `nome.txt` na pasta de referência, rode:

```bash
node scripts/generate-catalog.mjs
```

E faça um novo deploy na Vercel.
