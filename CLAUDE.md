# Lar dos Velhinhos — site e bazar

> ⚠️ **DESATUALIZADO (07/12/2026).** Este arquivo foi escrito a partir de uma versão antiga da `dev` (commit `3f44420`) e ainda não foi revisado. Onde ele discordar do código, **vale o código**. O que já mudou:
> - O admin saiu de `public/admin/` e virou um site separado na pasta `admin/` (página `admin/index.html`).
> - O endereço da API fica em `public/js/config.js` e `admin/js/config.js` (`API_URL`): `http://<host>:3000` no PC e `https://lardosvelhinhos.onrender.com` quando o site está publicado.
> - As fotos ficam no banco (colunas `thumb` e `medio` de `item_imagem`) e são servidas por `GET /imagens/:id/thumb` e `/imagens/:id/medio`. A pasta `uploads/` não é mais usada.
> - O `server.js` não serve a pasta `public/` (quem publica a loja é a Cloudflare Pages), lê a porta de `PORT`, usa helmet, CORS restrito em produção (`CORS_ORIGINS`) e limite de requisições, e não sobe sem `GOOGLE_CLIENT_ID`.
> - Publicação: a loja (`public/`) está em https://bazar-lar-capivari.pages.dev e a API no Render, as duas a partir da branch `main`; o banco fica no Neon.

Site do Lar dos Velhinhos São Vicente de Paulo (Capivari - SP), com uma parte institucional e um bazar/brechó online. O projeto é feito por duas pessoas:
- **Matheus** (MatheusGomes100): funcionalidades e front-end.
- **Alexandre** (AlexandreSampaioProg, dono do repositório): login com Google e área de administração.

Repositório: https://github.com/AlexandreSampaioProg/LarDosVelhinhos — branch de trabalho: `dev`.

Responda e escreva comentários, mensagens de erro e commits em **português**.

## Stack

- **Back-end:** Node.js + Express 5 (CommonJS), PostgreSQL com `pg`, `multer` para upload, `sharp` para processar imagens, `google-auth-library` para validar o login, `dotenv`.
- **Front-end:** HTML, CSS e JavaScript puros, sem framework e sem build.
- **Migrations:** `node-pg-migrate`.
- **Ambiente:** Windows + Git Bash, VS Code com Live Server.

## Como rodar

```bash
npm install
npx node-pg-migrate up   # não existe script "migrate" no package.json
node server.js           # API em http://localhost:3000
```

- O Express **não serve** a pasta `public/`. Em `http://localhost:3000/` aparece só "servidor rodando".
- As páginas abrem pelo **Live Server** do VS Code, na porta **5501** (`.vscode/settings.json`).
- O front chama a API em `` `http://${location.hostname}:3000` ``.
- Exemplos de requisições: `request/tests.http`.

## Variáveis do `.env`

- `DATABASE_URL`: conexão do PostgreSQL.
- `GOOGLE_CLIENT_ID`: Client ID do Google Identity Services. Também é entregue ao front por `GET /auth/config`.
- `ADMIN_EMAILS`: e-mails de administradores, separados por vírgula.

Nunca mostrar, copiar nem commitar o conteúdo do `.env`.

## Estrutura

```
server.js              Express: rotas /itens e /auth, estáticos em /uploads, porta 3000 fixa
db.js                  Pool do pg (DATABASE_URL)
middleware/auth.js     verificarToken, exigirLogin, exigirAdmin, CLIENT_ID
routes/itens.js        CRUD de itens + upload de fotos
routes/auth.js         GET /auth/config, GET /auth/eu
services/imagens.js    salvarImagem / removerPastaDoItem (sharp)
migrations/            node-pg-migrate, sintaxe ESM (export const up/down)
uploads/itens/<id>/    fotos processadas (fora do Git)
public/
  home.html            site institucional (história, dia a dia, bazar, #ajudar/#doar, #contato)
  index.html           bazar: lista, busca, filtro ?categoria=, ordenação, paginação
  produto.html         detalhe do produto (?id=)
  privacidade.html, termos.html, cookies.html, acessibilidade.html   páginas legais
  admin/cadastro.html  cadastro de itens (só admin)
  css/site.css         base compartilhada: cores, fontes, botões, topo, rodapé, aviso de cookies
  css/home.css, index.css, produto.css, legal.css, cadastro.css
  js/site.js           menu do celular, efeitos de rolagem, botão "copiar" (PIX), ano do rodapé
  js/consentimento.js  aviso de cookies + Google Analytics 4 só com consentimento (GA4_ID no topo do arquivo)
  js/categorias.js     dedução de categoria pelo nome (usada por index.js e produto.js; carregar antes deles)
  js/index.js, produto.js, cadastro-produto.js
  js/login.js          login Google; token em localStorage ('tokenGoogle'), cabeçalho Authorization: Bearer
  img/site/            fotos otimizadas em WebP usadas pelo site (sem metadados)
  img/                 originais (fontes de img/site/) + qrcode.jpg (em uso) + favicon.png e apple-touch-icon.png
```

## Front-end: padrões

- Logo: o símbolo do site é o logo da SSVP Brasil (`img/site/logo-ssvp.webp`, fundo transparente, gerado de `img/logo.jfif`). No rodapé escuro ele fica sobre um círculo claro. O favicon usa só o círculo azul central.
- Visual: azul vicentino `--azul`, ouro `--ouro` (só enfeite; texto dourado usa `--ouro-texto`), creme. Fontes Cormorant Garamond (títulos) e Figtree (texto).
- Contraste conferido (WCAG AA): texto ≥ 4,5:1, bordas de campos e foco ≥ 3:1. Ao criar cor nova, medir antes.
- Animações só ligadas à rolagem ou de uma vez; respeitar `prefers-reduced-motion`. Elementos com `data-revelar` aparecem ao rolar (só com a classe `.js` no `<html>`).
- Acessibilidade: textos só para leitor de tela usam a classe `.sr` (nunca `display:none` em rótulos). Quando um botão some ao ser usado (menu, chip, paginação), mover o foco para um lugar lógico.
- Analytics: `GA4_ID` vazio = nenhum rastreamento e nenhum aviso. Eventos via `registrarEvento(nome, params)` — nunca enviar dados pessoais ou texto digitado. Ao mudar a lista de cookies, subir `VERSAO_POLITICA` e atualizar `cookies.html`.
- Páginas legais têm trechos marcados com `<mark class="pendente">` (hospedagem e encarregado de dados) que precisam ser preenchidos pelo Lar.

## Banco de dados

- `item`: `id`, `nome` varchar(30) NOT NULL, `descricao` text NOT NULL, `preco` numeric(10,2) NOT NULL, `status` varchar(20) padrão `'disponível'`, `data_criacao` timestamp, `categoria` varchar(30) NOT NULL padrão `'Outros'`.
- `item_imagem`: `id`, `item_id` (FK para item, ON DELETE CASCADE), `arquivo` varchar(255), `ordem` smallint, `principal` boolean, `data_criacao`.

Mudanças no banco sempre por **nova migration** em `migrations/`. Nunca editar uma migration que já rodou. Criar com `npx node-pg-migrate create nome-da-migration` e seguir o mesmo formato ESM das existentes.

## API

| Método | Rota | Acesso | O que faz |
|---|---|---|---|
| GET | `/itens` | público | Lista os itens; cada um vem com `capa: { thumb, medio }` ou `null` |
| GET | `/itens/:id` | público | Item com `imagens: [{ thumb, medio, principal }]` |
| POST | `/itens` | admin | multipart: `nome`, `descricao`, `categoria`, `preco` e até 4 `fotos` (JPG/PNG/WebP, 10 MB cada); transação "tudo ou nada" |
| DELETE | `/itens/:id` | admin | Apaga o item e a pasta de fotos |
| GET | `/auth/config` | público | `{ clientId }` |
| GET | `/auth/eu` | logado | Dados do usuário logado |

- Erros sempre em JSON: `{ erro: 'mensagem em português' }`.
- Fotos: o `sharp` gera duas versões WebP, `<uuid>-thumb.webp` (400 px, listagem) e `<uuid>-medio.webp` (900 px, página do produto). A coluna `arquivo` guarda só o `<uuid>`.

## Categorias

`Roupas`, `Móveis`, `Casa e cozinha`, `Livros`, `Calçados`, `Brinquedos`, `Eletro`, `Outros` (padrão).

- A lista está no `<select>` de `admin/cadastro.html`.
- `js/categorias.js` deduz a categoria pelo nome/descrição quando o item está como `Outros` (lista e página do produto usam a mesma regra).
- `index.html?demo` mostra 56 itens fictícios sem precisar do servidor, para apresentação.

## Git

- `.gitignore`: `.env`, `node_modules/`, `uploads/`, `.vscode/`.
- Windows com `core.autocrlf`: os avisos "LF will be replaced by CRLF" são inofensivos. Para ver só mudanças reais, use `git diff --ignore-cr-at-eol`.
- Commitar e dar push só quando o Matheus pedir.

## Situação atual do ambiente local (Matheus, dez/2026)

- O `.env` local tem `DATABASE_URL` e `ADMIN_EMAILS`, mas **ainda não tem `GOOGLE_CLIENT_ID`**: o Alexandre ainda vai passar.
- Por isso, localmente o login e as telas de admin (cadastro e exclusão de itens) não funcionam. Não tente "consertar" isso no código; foque no front-end e nas funcionalidades públicas.
- Quando o Client ID chegar, as origens `http://127.0.0.1:5501` e `http://localhost:5501` precisam estar autorizadas na credencial do Google Cloud.

## Pendências conhecidas

- `npm audit` aponta 2 vulnerabilidades moderadas.
- Os originais em `public/img/` (exceto `qrcode.jpg`, `favicon.png` e `apple-touch-icon.png`) não são mais referenciados pelas páginas, mas continuam públicos se a pasta `public/` for publicada. Decidir com a equipe se saem de `public/`. Conferir referências antes de renomear ou apagar.
- Fotos de moradores precisam de autorização de uso de imagem por escrito (da pessoa ou do curador).
