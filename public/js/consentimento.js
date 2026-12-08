// Aviso de cookies (LGPD) e Google Analytics 4 carregado SOMENTE com consentimento.
// - Sem ID configurado: nada de rastreamento e nenhum aviso (o site só usa armazenamento necessário).
// - Com ID: o aviso aparece; o Analytics só carrega se a pessoa clicar em "Aceitar".
// - A escolha fica guardada por 6 meses e pode ser mudada no rodapé ("Preferências de cookies").
(function () {
  'use strict';

  // ======================= CONFIGURAÇÃO =======================
  // ID de medição do GA4 do Lar (ex.: 'G-ABC123XYZ'), criado em analytics.google.com.
  // Antes de preencher: confira a Política de Privacidade e a de Cookies (já preparadas para o GA4).
  const GA4_ID = '';
  // Aumente este número sempre que mudar a lista de cookies: o aviso volta a aparecer para todos.
  const VERSAO_POLITICA = 1;
  const VALIDADE_DIAS = 180;
  // ============================================================

  const CHAVE = 'lar_consentimento';
  const analyticsConfigurado = /^G-[A-Z0-9]{4,}$/.test(GA4_ID);
  let analyticsCarregado = false;

  // ---------- Guardar e ler a escolha ----------
  function lerEscolha() {
    try {
      const escolha = JSON.parse(localStorage.getItem(CHAVE));
      if (!escolha || escolha.versao !== VERSAO_POLITICA) return null;
      if (Date.now() - escolha.data > VALIDADE_DIAS * 864e5) return null;
      return escolha;
    } catch (e) {
      return null;
    }
  }

  function gravarEscolha(estatisticas) {
    const escolha = { versao: VERSAO_POLITICA, data: Date.now(), estatisticas: Boolean(estatisticas) };
    try { localStorage.setItem(CHAVE, JSON.stringify(escolha)); } catch (e) { /* navegação privada: vale só nesta visita */ }
    aplicarEscolha(escolha);
    return escolha;
  }

  function aplicarEscolha(escolha) {
    if (escolha && escolha.estatisticas && analyticsConfigurado) ligarAnalytics();
    else desligarAnalytics();
  }

  // ---------- Google Analytics 4 ----------
  function ligarAnalytics() {
    window['ga-disable-' + GA4_ID] = false;
    if (analyticsCarregado) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    analyticsCarregado = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    // Publicidade sempre negada: o Lar não usa o Analytics para anúncios
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
    document.head.append(script);
  }

  function desligarAnalytics() {
    if (!analyticsConfigurado) return;
    window['ga-disable-' + GA4_ID] = true;
    if (analyticsCarregado) window.gtag('consent', 'update', { analytics_storage: 'denied' });
    apagarCookiesDoAnalytics();
  }

  function apagarCookiesDoAnalytics() {
    const partes = location.hostname.split('.');
    const dominios = [''];
    for (let i = 0; i < partes.length - 1; i++) dominios.push('.' + partes.slice(i).join('.'));
    document.cookie.split(';')
      .map((c) => c.split('=')[0].trim())
      .filter((nome) => nome === '_ga' || nome.startsWith('_ga_') || nome === '_gid')
      .forEach((nome) => dominios.forEach((d) => {
        document.cookie = nome + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
      }));
  }

  // Outras partes do site chamam isto. Sem consentimento, não faz nada.
  // Nunca envie aqui dados pessoais (nome, telefone, e-mail, texto digitado).
  window.registrarEvento = function (nome, parametros) {
    if (!analyticsCarregado || window['ga-disable-' + GA4_ID]) return;
    window.gtag('event', nome, parametros || {});
  };

  // Cliques que interessam ao Lar: doação, WhatsApp, telefone, e-mail e redes sociais
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('a, button');
    if (!alvo) return;
    if (alvo.dataset.evento) {
      window.registrarEvento(alvo.dataset.evento, alvo.dataset.local ? { local: alvo.dataset.local } : {});
      return;
    }
    const href = alvo.getAttribute('href') || '';
    if (href.includes('wa.me/')) window.registrarEvento('whatsapp_clique');
    else if (href.startsWith('tel:')) window.registrarEvento('telefone_clique');
    else if (href.startsWith('mailto:')) window.registrarEvento('email_clique');
    else if (/instagram\.com|facebook\.com/.test(href)) {
      window.registrarEvento('rede_social_clique', { rede: href.includes('instagram') ? 'instagram' : 'facebook' });
    }
  });

  // ---------- Interface ----------
  const ICONE_FECHAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  let aviso = null;
  let observadorAviso = null;
  let dialogo = null;
  let quemAbriu = null;
  let regiaoAnuncio = null;

  function criar(html) {
    const caixa = document.createElement('div');
    caixa.innerHTML = html.trim();
    return caixa.firstElementChild;
  }

  function mostrarAviso() {
    aviso = criar(`
      <section class="cookies" aria-labelledby="cookies-aviso-titulo">
        <h2 id="cookies-aviso-titulo">Sua privacidade</h2>
        <p>Usamos cookies necessários para o site funcionar. Com a sua permissão, também usamos cookies de estatística (Google Analytics) para melhorar o site, sem publicidade. Você pode mudar a escolha quando quiser, no rodapé. <a href="cookies.html">Política de Cookies</a></p>
        <div class="cookies__acoes">
          <button type="button" class="botao botao--azul" data-acao="aceitar">Aceitar</button>
          <button type="button" class="botao botao--azul" data-acao="recusar">Recusar</button>
          <button type="button" class="botao botao--contorno" data-acao="personalizar">Personalizar</button>
        </div>
      </section>`);
    aviso.addEventListener('click', (e) => {
      const botao = e.target.closest('[data-acao]');
      if (!botao) return;
      const acao = botao.dataset.acao;
      if (acao === 'personalizar') { abrirPreferencias(); return; }
      gravarEscolha(acao === 'aceitar');
      fecharAviso();
      anunciarEscolha(acao === 'aceitar');
    });
    // Fica logo no começo da página para quem navega pelo teclado ou leitor de tela
    const pular = document.querySelector('.pular');
    if (pular) pular.after(aviso); else document.body.prepend(aviso);
    // Enquanto o aviso estiver aberto, a rolagem reserva o espaço dele no pé da tela:
    // assim o item que recebe o foco do teclado nunca fica escondido atrás do aviso (WCAG 2.4.11)
    reservarEspacoDoAviso();
    if ('ResizeObserver' in window) {
      observadorAviso = new ResizeObserver(reservarEspacoDoAviso);
      observadorAviso.observe(aviso);
    }
  }

  // scroll-padding: o navegador rola o item focado para cima do aviso.
  // --espaco-aviso: o rodapé ganha a mesma folga, para os últimos links também conseguirem subir.
  function reservarEspacoDoAviso() {
    if (!aviso) return;
    const espaco = `${aviso.offsetHeight + 32}px`;
    document.documentElement.style.scrollPaddingBottom = espaco;
    document.documentElement.style.setProperty('--espaco-aviso', espaco);
  }

  function fecharAviso() {
    if (!aviso) return;
    const tinhaFoco = aviso.contains(document.activeElement);
    if (observadorAviso) observadorAviso.disconnect();
    observadorAviso = null;
    document.documentElement.style.scrollPaddingBottom = '';
    document.documentElement.style.removeProperty('--espaco-aviso');
    aviso.remove();
    aviso = null;
    if (tinhaFoco) focarConteudo();
  }

  function focarConteudo() {
    const principal = document.querySelector('main');
    if (!principal) return;
    if (!principal.hasAttribute('tabindex')) principal.setAttribute('tabindex', '-1');
    principal.focus({ preventScroll: true });
  }

  function montarDialogo() {
    const blocoEstatistica = analyticsConfigurado
      ? `<div class="categoria-cookie">
           <div class="categoria-cookie__linha">
             <h3>Estatística (Google Analytics)</h3>
             <label class="interruptor"><input type="checkbox" id="cookies-estatisticas"> Permitir estatística</label>
           </div>
           <p>Contam visitas e cliques de forma agregada para melhorar o site. Sem anúncios e sem cruzar com a sua conta Google. Duração: até 2 anos, ou até você recusar.</p>
         </div>`
      : `<div class="categoria-cookie">
           <h3>Estatística e publicidade</h3>
           <p>Este site não usa cookies de estatística nem de publicidade no momento.</p>
         </div>`;
    const botoes = analyticsConfigurado
      ? `<button type="button" class="botao botao--azul" data-acao="salvar">Salvar escolhas</button>
         <button type="button" class="botao botao--contorno" data-acao="aceitar">Aceitar todos</button>
         <button type="button" class="botao botao--contorno" data-acao="recusar">Recusar todos</button>`
      : '<button type="button" class="botao botao--azul" data-acao="fechar">Entendi</button>';

    dialogo = criar(`
      <dialog class="cookies-dialogo" aria-labelledby="cookies-pref-titulo">
        <div class="cookies-dialogo__corpo">
          <button type="button" class="cookies-dialogo__fechar" data-acao="fechar" aria-label="Fechar preferências de cookies">${ICONE_FECHAR}</button>
          <h2 id="cookies-pref-titulo">Preferências de cookies</h2>
          <p>Escolha o que este site pode guardar no seu navegador. Os necessários ficam sempre ligados, porque sem eles o site não funciona.</p>
          <div class="categoria-cookie">
            <div class="categoria-cookie__linha">
              <h3>Necessários</h3>
              <span class="categoria-cookie__estado">Sempre ativos</span>
            </div>
            <p>Guardam a sua escolha sobre cookies e, se você entrar no bazar com a conta Google, mantêm você conectado.</p>
          </div>
          ${blocoEstatistica}
          <div class="cookies-dialogo__acoes">${botoes}</div>
          <p><a href="cookies.html">Ler a Política de Cookies</a> · <a href="privacidade.html">Política de Privacidade</a></p>
        </div>
      </dialog>`);

    dialogo.addEventListener('click', (e) => {
      if (e.target === dialogo) { fecharDialogo(); return; } // clique fora da caixa
      const botao = e.target.closest('[data-acao]');
      if (!botao) return;
      const acao = botao.dataset.acao;
      if (acao === 'fechar') { fecharDialogo(); return; }
      const caixa = dialogo.querySelector('#cookies-estatisticas');
      const permitir = acao === 'aceitar' ? true : acao === 'recusar' ? false : Boolean(caixa && caixa.checked);
      gravarEscolha(permitir);
      fecharAviso();
      fecharDialogo();
      anunciarEscolha(permitir);
    });
    // Esc também fecha a janela (comportamento do próprio <dialog>)
    dialogo.addEventListener('close', devolverFoco);
    document.body.append(dialogo);
  }

  function fecharDialogo() {
    if (typeof dialogo.close === 'function') { if (dialogo.open) dialogo.close(); }
    else dialogo.removeAttribute('open');
    // Devolve o foco na hora: alguns navegadores só disparam o evento "close" no próximo quadro
    devolverFoco();
  }

  // Leva o foco de volta para quem abriu a janela. Se esse botão sumiu (o "Personalizar" do aviso),
  // vai para o conteúdo principal. Não faz nada se o navegador já tiver devolvido o foco.
  function devolverFoco() {
    const foco = document.activeElement;
    if (foco && foco !== document.body && !dialogo.contains(foco)) return;
    if (quemAbriu && quemAbriu !== document.body && document.contains(quemAbriu)) quemAbriu.focus();
    else focarConteudo();
  }

  // Confirmação para leitores de tela, fora da janela (que já fechou)
  function anunciarEscolha(permitir) {
    if (!regiaoAnuncio) return;
    regiaoAnuncio.textContent = '';
    setTimeout(() => {
      regiaoAnuncio.textContent = permitir
        ? 'Escolha salva: estatística permitida.'
        : 'Escolha salva: estatística recusada.';
    }, 150);
  }

  function abrirPreferencias() {
    if (!dialogo) montarDialogo();
    if (dialogo.open) return;
    quemAbriu = document.activeElement;
    const caixa = dialogo.querySelector('#cookies-estatisticas');
    const escolha = lerEscolha();
    if (caixa) caixa.checked = Boolean(escolha && escolha.estatisticas);
    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
  }

  window.LarCookies = { abrirPreferencias };

  // ---------- Início ----------
  // A região de anúncio precisa existir antes da mensagem, senão alguns leitores de tela não a leem
  regiaoAnuncio = criar('<p class="sr" role="status"></p>');
  document.body.append(regiaoAnuncio);

  document.querySelectorAll('[data-preferencias-cookies]').forEach((botao) => {
    botao.addEventListener('click', abrirPreferencias);
  });

  const escolha = lerEscolha();
  aplicarEscolha(escolha);
  if (analyticsConfigurado && !escolha) mostrarAviso();
})();
