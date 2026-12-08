// Endereço da API (o server.js).
// - Na sua máquina (http): usa a API local na porta 3000.
//   Funciona também pelo celular na mesma rede, como hoje.
// - Publicado na internet (https): usa a API na nuvem.
//   Quando publicar, troque pelo endereço que o Render der.
const API_URL = location.protocol === 'https:'
  ? 'https://ENDERECO-DA-API.onrender.com'
  : `http://${location.hostname}:3000`;
