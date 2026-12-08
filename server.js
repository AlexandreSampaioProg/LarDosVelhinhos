require('dotenv').config();
const express = require('express');
const { corsConfigurado, cabecalhosSeguros, limiteGeral, limiteImagens } = require('./middleware/seguranca');

const app = express();

// Na nuvem (Render) existe um "proxy" na frente do servidor.
// TRUST_PROXY faz o Express enxergar o IP real do visitante (senão todos contam como um só).
if (process.env.TRUST_PROXY) {
  app.set('trust proxy', Number(process.env.TRUST_PROXY));
}

app.use(cabecalhosSeguros);
app.use(corsConfigurado);
app.use(express.json());

const itensRoutes = require('./routes/itens');
app.use('/itens', limiteGeral, itensRoutes);

// Fotos dos produtos (guardadas no banco)
const { imagensRoutes } = require('./routes/imagens');
app.use('/imagens', limiteImagens, imagensRoutes);

const authRoutes = require('./routes/auth');
app.use('/auth', limiteGeral, authRoutes);

// O Render escolhe a porta e avisa pela variável PORT; na sua máquina continua 3000
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
    res.send('servidor rodando');
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
