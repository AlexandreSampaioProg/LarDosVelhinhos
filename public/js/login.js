// Login com Google: mostra o botão ou "Olá, Fulano [Sair]" dentro de <div id="login">
const SERVIDOR_AUTH = `http://${window.location.hostname}:3000`;
const CHAVE_TOKEN = 'tokenGoogle';

// Outras páginas usam isto para mandar o token: fetch(url, { headers: cabecalhoLogin() })
function cabecalhoLogin() {
  const token = localStorage.getItem(CHAVE_TOKEN);
  return token ? { Authorization: 'Bearer ' + token } : {};
}

function estaLogado() {
  return localStorage.getItem(CHAVE_TOKEN) !== null;
}

function sair() {
  localStorage.removeItem(CHAVE_TOKEN);
  google.accounts.id.disableAutoSelect();
  location.reload();
}

function mostrarUsuario(usuario) {
  const caixa = document.getElementById('login');
  caixa.textContent = 'Olá, ' + usuario.nome + ' ';

  const botaoSair = document.createElement('button');
  botaoSair.type = 'button';
  botaoSair.textContent = 'Sair';
  botaoSair.addEventListener('click', sair);
  caixa.appendChild(botaoSair);
}

// Chamado pelo Google quando a pessoa termina o login
async function aoEntrar(resposta) {
  localStorage.setItem(CHAVE_TOKEN, resposta.credential);
  await conferirLogin();
}

// Pergunta ao NOSSO servidor se o token é válido e avisa a página com o evento "login"
async function conferirLogin() {
  let usuario = null;
  if (estaLogado()) {
    try {
      const resposta = await fetch(SERVIDOR_AUTH + '/auth/eu', { headers: cabecalhoLogin() });
      if (!resposta.ok) throw new Error('Token recusado');
      usuario = await resposta.json();
      mostrarUsuario(usuario);
    } catch (erro) {
      localStorage.removeItem(CHAVE_TOKEN); // venceu ou é inválido: limpa
    }
  }
  // Quem quiser saber quem está logado escuta: document.addEventListener('login', ...)
  document.dispatchEvent(new CustomEvent('login', { detail: usuario }));
  return usuario !== null;
}

async function iniciarLogin() {
  if (await conferirLogin()) return;

  const config = await fetch(SERVIDOR_AUTH + '/auth/config').then((r) => r.json());
  google.accounts.id.initialize({ client_id: config.clientId, callback: aoEntrar });
  google.accounts.id.renderButton(document.getElementById('login'), {
    theme: 'outline',
    size: 'medium',
    text: 'signin_with',
  });
}

window.addEventListener('load', iniciarLogin);