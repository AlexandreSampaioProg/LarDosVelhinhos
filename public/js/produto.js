const SERVIDOR = `http://${window.location.hostname}:3000`;

const id = new URLSearchParams(window.location.search).get('id');

const aviso = document.getElementById('aviso');
const produto = document.getElementById('produto');
const fotoPrincipal = document.getElementById('foto-principal');
const miniaturas = document.getElementById('miniaturas');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const contadorFotos = document.getElementById('contador-fotos');
const galeria = document.querySelector('.galeria');

// Anuncia a troca de foto para leitores de tela (o contador visual fica escondido deles)
const anuncio = document.createElement('p');
anuncio.className = 'sr';
anuncio.setAttribute('aria-live', 'polite');
galeria.append(anuncio);

function mostrarMensagem(texto) {
  const m = document.getElementById('msg-compra');
  m.textContent = texto;
  m.hidden = false;
}

// Mensagem no lugar do produto, com um caminho de volta para o bazar
function mostrarAviso(texto) {
  aviso.textContent = texto + ' ';
  const voltar = document.createElement('a');
  voltar.href = 'index.html';
  voltar.textContent = 'Voltar ao bazar';
  aviso.append(voltar);
}

let listaImagens = [];
let indiceAtual = 0;
let nomeProduto = '';

function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function atualizarCarrossel(novoIndice, anunciar) {
  if (listaImagens.length === 0) return;

  indiceAtual = (novoIndice + listaImagens.length) % listaImagens.length;
  const imagemAtual = listaImagens[indiceAtual];
  const total = listaImagens.length;

  fotoPrincipal.src = SERVIDOR + imagemAtual.medio;
  fotoPrincipal.alt = total > 1 ? `${nomeProduto}, foto ${indiceAtual + 1} de ${total}` : nomeProduto;
  fotoPrincipal.hidden = false;

  if (total > 1) {
    contadorFotos.textContent = `${indiceAtual + 1} / ${total}`;
    miniaturas.querySelectorAll('.galeria__mini').forEach((botao, idx) => {
      botao.setAttribute('aria-current', idx === indiceAtual ? 'true' : 'false');
    });
    if (anunciar) anuncio.textContent = `Foto ${indiceAtual + 1} de ${total}`;
  }
}

async function carregarProduto() {
  if (!id) {
    mostrarAviso('Nenhuma peça foi escolhida.');
    return;
  }

  try {
    const resposta = await fetch(`${SERVIDOR}/itens/${encodeURIComponent(id)}`);
    if (resposta.status === 404 || resposta.status === 400) {
      mostrarAviso('Não encontramos esta peça. Ela pode já ter sido vendida.');
      return;
    }
    if (!resposta.ok) throw new Error('Servidor respondeu ' + resposta.status);

    const item = await resposta.json();
    nomeProduto = item.nome;

    document.title = item.nome + ' | Bazar do Lar dos Velhinhos';
    document.getElementById('nome').textContent = item.nome;
    document.getElementById('preco').textContent = formatarPreco(item.preco);
    document.getElementById('descricao').textContent = item.descricao || 'Sem descrição. Pergunte pelo WhatsApp se quiser mais detalhes.';
    document.getElementById('trilha-nome').textContent = item.nome;
    const cat = document.getElementById('categoria');
    // Mesma regra da lista do bazar (js/categorias.js), para a categoria nunca divergir entre as páginas
    const categoria = typeof categoriaDe === 'function' ? categoriaDe(item) : item.categoria;
    cat.textContent = categoria || '';
    cat.hidden = !categoria;
    document.getElementById('link-whats').href = 'https://wa.me/5519994464039?text=' + encodeURIComponent('Olá! Tenho interesse na peça "' + item.nome + '" do bazar.');

    if (item.imagens && item.imagens.length > 0) {
      listaImagens = item.imagens;
      const indiceCapa = listaImagens.findIndex((img) => img.principal);
      indiceAtual = indiceCapa !== -1 ? indiceCapa : 0;

      if (listaImagens.length > 1) {
        btnPrev.hidden = false;
        btnNext.hidden = false;
        contadorFotos.hidden = false;

        listaImagens.forEach((imagem, index) => {
          const botao = document.createElement('button');
          botao.type = 'button';
          botao.className = 'galeria__mini';
          botao.setAttribute('aria-label', `Ver foto ${index + 1} de ${listaImagens.length}`);
          const mini = document.createElement('img');
          mini.src = SERVIDOR + imagem.thumb;
          mini.alt = '';
          mini.loading = 'lazy';
          botao.append(mini);
          botao.addEventListener('click', () => atualizarCarrossel(index, true));
          miniaturas.appendChild(botao);
        });
      }

      atualizarCarrossel(indiceAtual, false);
    } else {
      fotoPrincipal.remove();
      const semFoto = document.createElement('p');
      semFoto.className = 'galeria__sem-foto';
      semFoto.textContent = 'Esta peça ainda não tem fotos.';
      document.querySelector('.galeria__principal').append(semFoto);
    }

    aviso.hidden = true;
    produto.hidden = false;
  } catch (erro) {
    console.error(erro);
    console.info('Equipe: confira se o servidor está rodando (node server.js).');
    mostrarAviso('Não foi possível carregar esta peça agora. Tente de novo em instantes.');
  }
}

btnPrev.addEventListener('click', () => atualizarCarrossel(indiceAtual - 1, true));
btnNext.addEventListener('click', () => atualizarCarrossel(indiceAtual + 1, true));

// Botão Comprar: exige login; a compra em si vem depois
// TODO: implementar a compra (pedido + pagamento)
document.getElementById('botao-comprar').addEventListener('click', () => {
  if (window.registrarEvento) window.registrarEvento('bazar_quero_comprar');
  if (!estaLogado()) {
    mostrarMensagem('Para comprar, entre com a sua conta Google pelo botão do Google no topo da página (em telas menores, ele fica dentro do Menu). Se preferir, reserve a peça pelo WhatsApp.');
    return;
  }
  mostrarMensagem('A compra online ainda não está disponível. Fale conosco pelo WhatsApp para reservar esta peça.');
});

// Setas do teclado trocam a foto quando o foco está na galeria
galeria.addEventListener('keydown', (e) => {
  if (listaImagens.length <= 1) return;
  if (e.key === 'ArrowLeft') { e.preventDefault(); atualizarCarrossel(indiceAtual - 1, true); }
  if (e.key === 'ArrowRight') { e.preventDefault(); atualizarCarrossel(indiceAtual + 1, true); }
});

carregarProduto();
