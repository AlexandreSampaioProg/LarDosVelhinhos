// Categoria das peças do bazar, usada na lista (index.js) e na página do produto (produto.js).
// Enquanto o banco não tiver a coluna "categoria" preenchida, deduzimos pelo nome/descrição.
// A ordem importa: vale a primeira que combinar ("ventilador de mesa" é Eletro; "toalha de mesa", Casa e cozinha).
// \b = palavra inteira, para "bota" não pegar "botão" nem "terno" pegar "interno".
const PALAVRAS = [
  ['Eletro', /geladeira|fog[aã]o|micro-?ondas|liquidific|ventilador|televis|\btv\b|batedeira|r[aá]dio|freezer|lavadora|m[aá]quina de lavar|aspirador|cafeteira|air ?fryer|fritadeira|sanduicheira|ferro de passar/],
  ['Casa e cozinha', /panela|\bpratos?\b|\bcopos?\b|x[ií]cara|talher|len[cç]ol|toalha|cobertor|edredom|fronha|travesseiro|jogo de cama|tapete|cortina|\bjarras?\b|\bvasos?\b/],
  ['Móveis', /sof[aá]|\bmesas?\b|cadeira|arm[aá]rio|guarda-?roupa|\bcamas?\b|estante|poltrona|\bracks?\b|c[oô]moda|colch/],
  ['Calçados', /t[eê]nis|sapat|sand[aá]lia|\bbotas?\b|chinelo|cal[cç]ado/],
  ['Roupas', /camis|\bcal[cç]as?\b|vestido|blusa|casaco|jaqueta|\bsaias?\b|bermuda|roupa|\bternos?\b|moletom/],
  ['Livros', /livro|revista|enciclop/],
  ['Brinquedos', /brinqued|boneca|carrinho|quebra-cabe/],
];
// Tira acentos e deixa em minúsculas ("Calçado" vira "calcado")
const norm = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const categoriaDe = (i) => (i.categoria && i.categoria !== 'Outros')
  ? i.categoria
  : (PALAVRAS.find(([, r]) => r.test(norm(i.nome + ' ' + i.descricao))) || ['Outros'])[0];
