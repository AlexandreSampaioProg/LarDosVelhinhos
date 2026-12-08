const { OAuth2Client } = require('google-auth-library');

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
if (!CLIENT_ID) {
  throw new Error('Defina GOOGLE_CLIENT_ID no .env (ou nas variáveis do Render).');
}
const google = new OAuth2Client(CLIENT_ID);

// Lista de e-mails de administradores, vinda do .env (separados por vírgula)
const ADMINS = (process.env.ADMIN_EMAILS || '')
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter((email) => email !== '');

// Confere se o token veio mesmo do Google, é para o NOSSO app e não venceu
async function verificarToken(token) {
  const ticket = await google.verifyIdToken({ idToken: token, audience: CLIENT_ID });
  const dados = ticket.getPayload();

  // O e-mail só é usado aqui, para comparar com a lista; não é guardado nem devolvido
  const email = (dados.email || '').toLowerCase();
  const admin = dados.email_verified === true && ADMINS.includes(email);

  return {
    googleId: dados.sub, // identificador fixo do usuário no Google (o único que vamos guardar)
    nome: dados.name,
    foto: dados.picture,
    admin,
  };
}

// "Porteiro": use em rotas que precisam de login -> router.post('/x', exigirLogin, ...)
async function exigirLogin(req, res, next) {
  const cabecalho = req.headers.authorization || '';
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : null;
  if (!token) {
    return res.status(401).json({ erro: 'Faça login para continuar.' });
  }

  try {
    req.usuario = await verificarToken(token);
    next();
  } catch (erro) {
    res.status(401).json({ erro: 'Login inválido ou expirado. Entre de novo.' });
  }
}

// "Porteiro" do admin: precisa estar logado E estar na lista ADMIN_EMAILS
function exigirAdmin(req, res, next) {
  exigirLogin(req, res, () => {
    if (!req.usuario.admin) {
      return res.status(403).json({ erro: 'Acesso restrito a administradores.' });
    }
    next();
  });
}

module.exports = { exigirLogin, exigirAdmin, CLIENT_ID };
