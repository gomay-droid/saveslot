# SaveSlot

Seu acervo de jogos em um só lugar. Registre jogos manualmente ou sincronize com Steam.

## Rodar localmente

```bash
npm install
npm run dev
```

Acesse http://localhost:3000

## Build para produção

```bash
npm run build
```

A pasta `dist/` pode ser publicada em qualquer hospedagem estática (Vercel, Netlify, GitHub Pages).

## Deploy na web (Vercel)

1. Crie uma conta em [vercel.com](https://vercel.com)
2. Conecte o repositório Git do projeto
3. Vercel detecta Vite automaticamente. Clique em **Deploy**
4. O site ficará em `https://seu-projeto.vercel.app`

**Observação:** Login Steam e sincronização precisam do backend (`server/`) rodando com `STEAM_API_KEY`. Para produção, hospede a API em [Railway](https://railway.app), [Render](https://render.com) ou similar e configure `VITE_API_URL` no projeto Vite com a URL da API.

## Scripts

| Comando     | Descrição                    |
|------------|------------------------------|
| `npm run dev`  | Servidor de desenvolvimento (frontend) |
| `npm run api`  | Backend (Steam API) na porta 3001     |
| `npm run build`| Build de produção                     |
| `npm run preview` | Preview do build local            |
