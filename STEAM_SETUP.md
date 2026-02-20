# Configuração Steam - SaveSlot

## 1. Obter API Key da Steam

1. Acesse https://steamcommunity.com/dev/apikey
2. Faça login na sua conta Steam
3. Preencha o domínio (para desenvolvimento use `localhost`)
4. Copie a chave gerada

## 2. Configurar variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto:

```
STEAM_API_KEY=sua_chave_aqui
FRONTEND_URL=http://localhost:3000
PORT=3001
```

## 3. Executar o projeto

**Terminal 1 - Backend (API):**
```bash
npm run api
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

Acesse http://localhost:3000

## Fluxo

1. **Conectar Steam:** Vá em Meu Perfil → Contas Conectadas → Steam → Conectar
2. Será redirecionado para login Steam (sem pedir senha do SaveSlot)
3. Após login, retorna ao app com steamId salvo
4. **Sincronizar:** Na Home, clique em "Sincronizar Steam" para importar jogos e conquistas
5. Se a biblioteca for privada, uma mensagem amigável será exibida e você pode continuar adicionando jogos manualmente
