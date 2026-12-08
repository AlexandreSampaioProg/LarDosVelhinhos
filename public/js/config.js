// Endereço da API (o server.js).
// - Na sua máquina (http): usa a API local na porta 3000.
//   Funciona também pelo celular na mesma rede, como hoje.
// - Publicado na internet (https): usa a API no Render.
const API_URL = location.protocol === 'https:'
  ? 'https://lardosvelhinhos.onrender.com'
  : `http://${location.hostname}:3000`;
