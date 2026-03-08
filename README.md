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

### Login (Supabase Auth)

O app usa Supabase para autenticação. Para habilitar login e cadastro:

1. Crie um projeto em [supabase.com](https://supabase.com)
2. Em **Settings → API**, copie a URL e a chave `anon` (pública)
3. Crie um arquivo `.env` na raiz do projeto com:

   ```
   VITE_SUPABASE_URL=https://seu-projeto.supabase.co
   VITE_SUPABASE_ANON_KEY=sua_anon_key
   ```

4. Na Vercel, adicione essas variáveis em **Settings → Environment Variables**

### Entrar com Steam

**Guia passo a passo (desenvolvimento e produção):** leia o arquivo **[COMO_ATIVAR_STEAM.md](./COMO_ATIVAR_STEAM.md)** na raiz do projeto.

### Resumo rápido – Entrar com Steam

O botão **"Entrar com Steam"** só funciona se o backend da Steam estiver configurado. Caso contrário, o botão fica **desabilitado** e uma mensagem é exibida na tela de login.

**Para habilitar em produção:**

1. Hospede a API (pasta `server/`) em [Railway](https://railway.app), [Render](https://render.com) ou similar.
2. No backend, configure no ambiente:
   - `STEAM_API_KEY` (obtenha em [steamcommunity.com/dev/apikey](https://steamcommunity.com/dev/apikey))
   - `FRONTEND_URL` = URL do seu frontend (ex.: `https://seu-app.vercel.app`)
3. No **frontend** (Vercel ou outro), adicione a variável de ambiente:
   - **`VITE_API_URL`** = URL do backend (ex.: `https://sua-api.railway.app`)
4. Faça um novo deploy do frontend para que a variável seja aplicada no build.

Sem `VITE_API_URL` no deploy do frontend, o "Entrar com Steam" permanece desabilitado e a mensagem de configuração é exibida.

## Scripts

| Comando     | Descrição                    |
|------------|------------------------------|
| `npm run dev`  | Servidor de desenvolvimento (frontend) |
| `npm run api`  | Backend (Steam API) na porta 3001     |
| `npm run dev:all` | **Backend + frontend juntos** (útil para testar Steam) |
| `npm run build`| Build de produção                     |
| `npm run preview` | Preview do build local            |
