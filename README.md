# SaveSlot

Seu acervo de jogos em um só lugar. Registre jogos manualmente ou sincronize com Steam.

## Subir para o Git e publicar na web

### 1. Criar repositório no GitHub

1. Acesse [github.com/new](https://github.com/new)
2. Nome do repositório: **saveslot** (ou outro)
3. Crie o repositório **sem** README (o projeto já tem um)

### 2. Conectar e enviar o código

No terminal, na pasta do projeto:

```bash
git remote add origin https://github.com/SEU_USUARIO/saveslot.git
git branch -M main
git push -u origin main
```

(Substitua `SEU_USUARIO/saveslot` pela URL do seu repositório.)

### 3. Publicar na web (Vercel)

1. Acesse [vercel.com](https://vercel.com) e faça login (pode usar conta GitHub)
2. **Add New** → **Project** → importe o repositório **saveslot**
3. Deixe as opções padrão (Vite já é detectado) e clique em **Deploy**
4. Em alguns segundos o site estará no ar em `https://saveslot-xxx.vercel.app`

Você pode configurar um domínio próprio depois em **Settings** do projeto na Vercel.

---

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
