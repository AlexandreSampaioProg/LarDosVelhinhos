const SERVIDOR = `http://${window.location.hostname}:3000`;

const id = new URLSearchParams(window.location.search).get('id');

const aviso = document.getElementById('aviso');
const produto = document.getElementById('produto');
const fotoPrincipal = document.getElementById('foto-principal');
const miniaturas = document.getElementById('miniaturas');
const btnPrev = document.getElementById('btn-prev');
const btnNext = document.getElementById('btn-next');
const contadorFotos = document.getElementById('contador-fotos');

function mostrarMensagem(texto) {
  const m = document.getElementById('msg-compra');
  m.textContent = texto;
  m.hidden = false;
}

let listaImagens = [];
let indiceAtual = 0;
let nomeProduto = '';

function formatarPreco(valor) {
  return Number(valor).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function atualizarCarrossel(novoIndice) {
  if (listaImagens.length === 0) return;

  indiceAtual = (novoIndice + listaImagens.length) % listaImagens.length;
  const imagemAtual = listaImagens[indiceAtual];

  fotoPrincipal.src = SERVIDOR + imagemAtual.medio;
  fotoPrincipal.alt = 'Foto de ' + nomeProduto;

  if (listaImagens.length > 1) {
    contadorFotos.textContent = `${indiceAtual + 1} / ${listaImagens.length}`;
    const todasMiniaturas = miniaturas.querySelectorAll('img');
    todasMiniaturas.forEach((thumb, idx) => {
      thumb.classList.toggle('active', idx === indiceAtual);
    });
  }
}

async function carregarProduto() {
  if (!id) {
    aviso.textContent = 'Produto não informado na URL (ex: produto.html?id=1).';
    return;
  }

  try {
    const resposta = await fetch(`${SERVIDOR}/itens/${id}`);
    if (resposta.status === 404) {
      aviso.textContent = 'Produto não encontrado.';
      return;
    }
    if (!resposta.ok) throw new Error('Servidor respondeu ' + resposta.status);

    const item = await resposta.json();
    nomeProduto = item.nome;

    document.title = item.nome + ' - Brechó Lar dos Velhinhos';
    document.getElementById('nome').textContent = item.nome;
    document.getElementById('preco').textContent = formatarPreco(item.preco);
    document.getElementById('descricao').textContent = item.descricao || 'Sem descrição.';
    document.getElementById('trilha-nome').textContent = item.nome;
    const cat = document.getElementById('categoria');
    cat.textContent = item.categoria || '';
    cat.hidden = !item.categoria;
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
          const mini = document.createElement('img');
          mini.src = SERVIDOR + imagem.thumb;
          mini.alt = 'Miniatura de ' + item.nome;
          mini.addEventListener('click', () => atualizarCarrossel(index));
          miniaturas.appendChild(mini);
        });
      }

      atualizarCarrossel(indiceAtual);
    } else {
      fotoPrincipal.remove();
      miniaturas.textContent = 'Este produto ainda não possui fotos.';
    }

    aviso.hidden = true;
    produto.hidden = false;
  } catch (erro) {
    console.error(erro);
    aviso.textContent = 'Não foi possível carregar o produto. Verifique se o servidor (node server.js) está rodando.';
  }
}

btnPrev.addEventListener('click', () => atualizarCarrossel(indiceAtual - 1));
btnNext.addEventListener('click', () => atualizarCarrossel(indiceAtual + 1));

// Botão Comprar: exige login; a compra em si vem depois
// TODO: implementar a compra (pedido + pagamento)
document.getElementById('botao-comprar').addEventListener('click', () => {
  if (!estaLogado()) {
    mostrarMensagem('Entre com a sua conta Google, no topo da página, para comprar.');
    return;
  }
  mostrarMensagem('A compra online ainda não está disponível. Fale conosco pelo WhatsApp para reservar esta peça.');
});

document.addEventListener('keydown', (e) => {
  if (listaImagens.length <= 1) return;
  if (e.key === 'ArrowLeft') atualizarCarrossel(indiceAtual - 1);
  if (e.key === 'ArrowRight') atualizarCarrossel(indiceAtual + 1);
});


carregarProduto();