const express = require('express');
const pool = require('../db');

const router = express.Router();

// Guarda as fotos mais pedidas na memória do servidor, para não buscar no banco
// toda vez (o plano grátis do Neon tem limite de 5 GB de tráfego por mês)
const cache = new Map();
const LIMITE_CACHE = 60 * 1024 * 1024; // 60 MB
let bytesNoCache = 0;

function guardarNoCache(chave, dados) {
  cache.set(chave, dados);
  bytesNoCache += dados.length;
  for (const [chaveAntiga, dadosAntigos] of cache) { // passou do limite: tira as mais antigas
    if (bytesNoCache <= LIMITE_CACHE) break;
    cache.delete(chaveAntiga);
    bytesNoCache -= dadosAntigos.length;
  }
}

// Usado quando um produto é excluído, para as fotos dele não continuarem na memória
function limparCache() {
  cache.clear();
  bytesNoCache = 0;
}

// GET /imagens/15/thumb  ou  /imagens/15/medio
router.get('/:id/:tamanho', async (req, res) => {
  const id = Number(req.params.id);
  const { tamanho } = req.params;
  if (!Number.isInteger(id) || id <= 0 || (tamanho !== 'thumb' && tamanho !== 'medio')) {
    return res.status(404).end();
  }

  const chave = `${id}-${tamanho}`;
  let dados = cache.get(chave);

  if (!dados) {
    try {
      // "tamanho" só pode ser thumb ou medio (conferido acima): é seguro usar como nome de coluna
      const resultado = await pool.query(`SELECT ${tamanho} AS dados FROM item_imagem WHERE id = $1`, [id]);
      dados = resultado.rows[0]?.dados;
      if (!dados) return res.status(404).end();
      guardarNoCache(chave, dados);
    } catch (erro) {
      console.error(erro);
      return res.status(500).end();
    }
  }

  res.set('Content-Type', 'image/webp');
  // A foto de um id nunca muda: o navegador pode guardar por 1 ano
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.send(dados);
});

module.exports = { imagensRoutes: router, limparCache };
