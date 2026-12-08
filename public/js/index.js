const params = new URLSearchParams(location.search);
const SERVIDOR = `http://${location.hostname}:3000`;
const POR_PAGINA = 20;

// PALAVRAS, norm e categoriaDe vêm de js/categorias.js (carregado antes deste arquivo)
const dinheiro = (v) => Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = (id) => document.getElementById(id);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
const SETA = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;

let itens = [], termo = '', cat = '', ordem = 'recentes', pagina = 1;

function filtrados() {
  const l = itens.filter((i) => (!cat || i.cat === cat) && (!termo || norm(i.nome + ' ' + i.descricao).includes(termo)));
  if (ordem === 'menor') l.sort((a, b) => a.preco - b.preco);
  if (ordem === 'maior') l.sort((a, b) => b.preco - a.preco);
  return l;
}

// Logo da SSVP para peças ainda sem foto
const SEM_FOTO = '<img src="img/site/logo-ssvp.webp" width="56" height="56" alt="" loading="lazy" decoding="async">';

function criarCard(i) {
  const li = el('li', 'pc');
  // Na demonstração não existe página de produto: o cartão não é link
  const link = el(i.demo ? 'div' : 'a', 'pc__link');
  if (!i.demo) {
    link.href = 'produto.html?id=' + i.id;
    link.addEventListener('click', () => window.registrarEvento && window.registrarEvento('bazar_ver_produto', { categoria: i.cat }));
  }

  const foto = el('div', 'pc__foto');
  if (i.capa) {
    const img = el('img');
    img.src = SERVIDOR + i.capa.thumb;
    img.alt = ''; // o nome da peça já aparece logo abaixo; a foto completa e descrita está na página do produto
    img.width = 400; img.height = 400; img.loading = 'lazy'; img.decoding = 'async';
    foto.append(img);
  } else {
    const vazio = el('span', 'pc__sem-foto');
    vazio.innerHTML = SEM_FOTO;
    vazio.append(el('span', '', 'Foto em breve'));
    foto.append(vazio);
  }
  if (Date.now() - new Date(i.data_criacao) < 7 * 864e5) foto.append(el('span', 'pc__novo', 'Novo'));

  // Ordem de leitura: nome, categoria e preço (a categoria aparece em cima só no visual)
  const corpo = el('div', 'pc__corpo');
  corpo.append(el('h3', 'pc__nome', i.nome), el('p', 'pc__cat', i.cat), el('p', 'pc__preco', dinheiro(i.preco)));
  link.append(foto, corpo);
  li.append(link);
  return li;
}

function desenhar(rolar) {
  const l = filtrados();
  const total = Math.max(1, Math.ceil(l.length / POR_PAGINA));
  pagina = Math.min(pagina, total);
  const ini = (pagina - 1) * POR_PAGINA;

  if (!l.length) {
    const v = el('li', 'vazio');
    v.append(el('strong', '', 'Nenhum produto encontrado'), el('p', '', 'Tente outra palavra ou remova o filtro de categoria.'));
    $('grade').replaceChildren(v);
    $('resumo').textContent = '0 produtos';
  } else {
    $('grade').replaceChildren(...l.slice(ini, ini + POR_PAGINA).map(criarCard));
    $('resumo').textContent = `Mostrando ${ini + 1}–${Math.min(ini + POR_PAGINA, l.length)} de ${l.length} ${l.length === 1 ? 'produto' : 'produtos'}`;
  }
  $('chipFiltro').hidden = !cat;
  $('chipFiltro').textContent = cat;
  $('chipFiltro').setAttribute('aria-label', 'Remover filtro: ' + cat);
  desenharPaginas(total);
  if (rolar) $('vitrine').scrollIntoView({ behavior: 'smooth' });
}

function desenharPaginas(total) {
  const nav = $('paginas');
  nav.hidden = total <= 1;
  if (total <= 1) return;
  const ir = (p) => { pagina = p; desenhar(true); focarResultados(); };
  const botao = (html, rotulo, alvo, off, cls) => {
    const b = el('button', cls || '');
    b.type = 'button'; b.innerHTML = html; b.disabled = off; b.setAttribute('aria-label', rotulo);
    b.addEventListener('click', () => ir(alvo));
    return b;
  };
  const nums = [...new Set([1, pagina - 1, pagina, pagina + 1, total])].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const partes = [botao(SETA('m15 18-6-6 6-6') + '<span class="rotulo">Anterior</span>', 'Página anterior', pagina - 1, pagina === 1)];
  nums.forEach((p, k) => {
    if (k && p - nums[k - 1] > 1) partes.push(el('span', 'elipse', '…'));
    const b = el('button', 'num', p);
    b.type = 'button';
    b.setAttribute('aria-label', 'Página ' + p);
    if (p === pagina) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', () => ir(p));
    partes.push(b);
  });
  partes.push(botao('<span class="rotulo">Próxima</span>' + SETA('m9 18 6-6-6-6'), 'Próxima página', pagina + 1, pagina === total));
  nav.replaceChildren(...partes);
}

// O botão clicado some (menu fechado, chip escondido, paginação redesenhada):
// leva o foco para o título da lista, senão ele "cai" no começo da página
function focarResultados() { $('vitrine-titulo').focus({ preventScroll: true }); }

function escolherCategoria(valor) {
  cat = valor; pagina = 1;
  fecharMenu(); montarMenu(); desenhar(true); focarResultados();
  if (valor && window.registrarEvento) window.registrarEvento('bazar_filtro_categoria', { categoria: valor });
}

function montarMenu() {
  const cont = {};
  itens.forEach((i) => { cont[i.cat] = (cont[i.cat] || 0) + 1; });
  const linhas = [['', 'Todas', itens.length], ...Object.keys(cont).sort().map((c) => [c, c, cont[c]])];
  $('listaCategorias').replaceChildren(...linhas.map(([valor, rotulo, n]) => {
    const li = el('li');
    const b = el('button', '', rotulo);
    b.type = 'button';
    b.append(el('span', '', n));
    // Sem isto o leitor de tela lê "Calçados8"
    b.setAttribute('aria-label', `${rotulo}, ${n} ${n === 1 ? 'peça' : 'peças'}`);
    b.setAttribute('aria-pressed', cat === valor);
    b.addEventListener('click', () => escolherCategoria(valor));
    li.append(b);
    return li;
  }));
}

function fecharMenu() { $('menuFiltro').hidden = true; $('btnFiltro').setAttribute('aria-expanded', 'false'); }
$('btnFiltro').addEventListener('click', () => {
  const abrir = $('menuFiltro').hidden;
  $('menuFiltro').hidden = !abrir;
  $('btnFiltro').setAttribute('aria-expanded', abrir);
});
document.addEventListener('click', (e) => { if (!e.target.closest('.filtro')) fecharMenu(); });
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || $('menuFiltro').hidden) return;
  const focoDentro = $('menuFiltro').contains(document.activeElement);
  fecharMenu();
  if (focoDentro) $('btnFiltro').focus(); // não deixa o foco "sumir" com o menu
});
// Saiu do menu com Tab: fecha
$('menuFiltro').addEventListener('focusout', (e) => { if (!e.relatedTarget || !e.target.closest('.filtro').contains(e.relatedTarget)) fecharMenu(); });
$('chipFiltro').addEventListener('click', () => escolherCategoria(''));
$('formBusca').addEventListener('submit', (e) => e.preventDefault());
let esperaBusca = 0;
$('busca').addEventListener('input', (e) => {
  termo = norm(e.target.value.trim()); pagina = 1; desenhar();
  // Conta que houve uma busca, sem enviar o que foi digitado
  clearTimeout(esperaBusca);
  if (termo) esperaBusca = setTimeout(() => window.registrarEvento && window.registrarEvento('bazar_busca'), 1500);
});
$('ordem').addEventListener('change', (e) => { ordem = e.target.value; pagina = 1; desenhar(); });

// index.html?demo mostra 56 itens de exemplo (apresentação sem o servidor)
function gerarDemo() {
  const base = {
    'Roupas': ['Vestido florido', 'Casaco de lã', 'Camisa social', 'Calça jeans'],
    'Móveis': ['Sofá 2 lugares', 'Mesa de jantar', 'Guarda-roupa', 'Estante de madeira'],
    'Casa e cozinha': ['Jogo de panelas', 'Conjunto de xícaras', 'Cobertor de casal', 'Jarra de vidro'],
    'Livros': ['Coleção de romances', 'Livro de receitas', 'Enciclopédia ilustrada', 'Livros infantis'],
    'Calçados': ['Tênis esportivo', 'Sapato social', 'Sandália confortável', 'Bota de couro'],
    'Brinquedos': ['Quebra-cabeça 500 peças', 'Boneca de pano', 'Carrinho de controle', 'Jogo de tabuleiro'],
    'Eletro': ['Liquidificador', 'Ventilador de mesa', 'Rádio antigo', 'Batedeira'],
  };
  const out = [];
  Object.entries(base).forEach(([c, nomes], ci) => nomes.forEach((n) => ['', ' (seminovo)'].forEach((suf, si) => {
    const id = out.length + 1;
    out.push({ id, nome: n + suf, descricao: '', preco: 15 + ((id * 37) % 190) + (si ? 0.5 : 0), categoria: c, capa: null, demo: true,
      data_criacao: new Date(Date.now() - ((id % 9) * 2 + ci) * 864e5).toISOString() });
  })));
  return out.reverse();
}

function mensagem(titulo, texto) {
  const v = el('li', 'vazio');
  v.append(el('strong', '', titulo), el('p', '', texto));
  $('grade').replaceChildren(v);
  $('resumo').textContent = '';
}

async function iniciar() {
  $('grade').replaceChildren(...Array.from({ length: 8 }, () => el('li', 'esq')));
  try {
    let lista;
    if (params.has('demo')) lista = gerarDemo();
    else {
      const r = await fetch(`${SERVIDOR}/itens`);
      if (!r.ok) throw new Error('Servidor respondeu ' + r.status);
      lista = await r.json();
    }
    itens = lista.map((i) => ({ ...i, cat: categoriaDe(i) }));
    if (!itens.length) return mensagem('O bazar está sendo abastecido', 'Novas peças chegam com frequência. Volte em breve.');
    const pedida = params.get('categoria');
    if (pedida && itens.some((i) => i.cat === pedida)) cat = pedida;
    montarMenu();
    desenhar();
  } catch (erro) {
    console.error(erro);
    console.info('Equipe: confira se o servidor está rodando (node server.js) ou abra index.html?demo para ver o bazar com peças de exemplo.');
    mensagem('Não foi possível carregar os produtos', 'Tente novamente em instantes. Se preferir, fale com o bazar pelo WhatsApp (19) 99446-4039.');
  }
}
iniciar();
