const express = require('express');
const { exigirLogin, CLIENT_ID } = require('../middleware/auth');

const router = express.Router();

// O front pega daqui o Client ID (assim ele só existe no .env)
router.get('/config', (req, res) => {
  res.json({ clientId: CLIENT_ID });
});

// Devolve quem está logado (e serve para testar se o token ainda vale)
router.get('/eu', exigirLogin, (req, res) => {
  res.json(req.usuario);
});

module.exports = router;