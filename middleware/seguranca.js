const cors = require('cors');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const EM_PRODUCAO = process.env.NODE_ENV === 'production';

// Sites que podem chamar a API pelo navegador (loja e admin), separados por vírgula
const ORIGENS = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((origem) => origem.trim())
  .filter((origem) => origem !== '');

if (EM_PRODUCAO && ORIGENS.length === 0) {
  throw new Error('Em produção, defina CORS_ORIGINS com os endereços da loja e do admin.');
}

// CORS: na nuvem, só a loja e o admin. Na sua máquina, qualquer origem
// (para continuar funcionando pelo celular na rede de casa).
const corsConfigurado = cors({ origin: EM_PRODUCAO ? ORIGENS : true });

// Cabeçalhos de segurança. As fotos são exibidas por OUTRO site (a loja),
// então precisam poder ser carregadas de fora ("cross-origin").
const cabecalhosSeguros = helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
});

// Limite geral da API: 500 requisições a cada 15 minutos por endereço de internet
const limiteGeral = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 500,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erro: 'Muitas requisições. Espere alguns minutos e tente de novo.' },
});

// Limite das ações do admin (cadastrar e excluir): 60 a cada 15 minutos
const limiteAdmin = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erro: 'Muitas alterações seguidas. Espere alguns minutos e tente de novo.' },
});

// Limite das fotos: mais alto, porque uma vitrine carrega muitas fotos de uma vez,
// mas barra quem tenta baixar fotos sem parar (e gastar o tráfego do banco)
const limiteImagens = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 2000,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { erro: 'Muitas requisições. Espere alguns minutos e tente de novo.' },
});

module.exports = { corsConfigurado, cabecalhosSeguros, limiteGeral, limiteAdmin, limiteImagens };
