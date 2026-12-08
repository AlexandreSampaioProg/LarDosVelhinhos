// Comportamentos compartilhados por todas as páginas do site
// (menu do celular, cabeçalho, animações ao rolar e botão de copiar a chave PIX)
(function () {
  'use strict';

  const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------- Menu do celular ----------
  const topo = document.querySelector('.topo');
  const botaoMenu = document.querySelector('.menu-botao');
  const painel = document.getElementById('menu-principal');

  function abrirMenu(abrir) {
    if (!topo || !botaoMenu) return;
    botaoMenu.setAttribute('aria-expanded', String(abrir));
    topo.toggleAttribute('data-menu-aberto', abrir);
  }

  if (botaoMenu && painel) {
    botaoMenu.addEventListener('click', () => abrirMenu(botaoMenu.getAttribute('aria-expanded') !== 'true'));
    // Fecha ao escolher um link (as âncoras da mesma página não recarregam)
    painel.addEventListener('click', (e) => { if (e.target.closest('a')) abrirMenu(false); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && botaoMenu.getAttribute('aria-expanded') === 'true') {
        abrirMenu(false);
        botaoMenu.focus();
      }
    });
    document.addEventListener('click', (e) => {
      if (botaoMenu.getAttribute('aria-expanded') === 'true' && !e.target.closest('.topo')) abrirMenu(false);
    });
    // Se a tela crescer com o menu aberto, volta ao normal
    window.matchMedia('(min-width: 1041px)').addEventListener('change', (m) => { if (m.matches) abrirMenu(false); });
  }

  // ---------- Sombra do cabeçalho ao rolar ----------
  if (topo) {
    const marcarRolado = () => topo.classList.toggle('topo--rolado', window.scrollY > 8);
    marcarRolado();
    window.addEventListener('scroll', marcarRolado, { passive: true });
  }

  // ---------- Aparecer ao rolar ----------
  const revelar = document.querySelectorAll('[data-revelar]');
  if (!('IntersectionObserver' in window) || semMovimento.matches) {
    revelar.forEach((el) => el.classList.add('visivel'));
  } else {
    const observador = new IntersectionObserver((entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add('visivel');
        observador.unobserve(entrada.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    revelar.forEach((el) => observador.observe(el));
  }

  // ---------- Efeitos ligados à rolagem (selo que gira, palavras que deslizam, foto em paralaxe) ----------
  // Só se movem quando a pessoa rola a página; nada se mexe sozinho.
  const selos = document.querySelectorAll('[data-girar]');
  const derivas = document.querySelectorAll('[data-deriva]');
  const paralaxes = document.querySelectorAll('[data-paralaxe]');
  if (!semMovimento.matches && (selos.length || derivas.length || paralaxes.length)) {
    let pedido = 0;
    const atualizar = () => {
      pedido = 0;
      const y = window.scrollY;
      const alturaTela = window.innerHeight;
      selos.forEach((s) => { s.style.rotate = (y * 0.08).toFixed(2) + 'deg'; });
      derivas.forEach((el) => {
        const caixa = el.parentElement.getBoundingClientRect();
        if (caixa.bottom < 0 || caixa.top > alturaTela) return;
        const progresso = (caixa.top + caixa.height / 2 - alturaTela / 2) / alturaTela; // -1 a 1
        el.style.translate = `calc(-50% + ${(progresso * Number(el.dataset.deriva || 60)).toFixed(1)}px) 0`;
      });
      paralaxes.forEach((img) => {
        const caixa = img.parentElement.getBoundingClientRect();
        if (caixa.bottom < 0 || caixa.top > alturaTela) return;
        const progresso = (caixa.top + caixa.height / 2 - alturaTela / 2) / alturaTela;
        img.style.transform = `scale(1.08) translateY(${(progresso * -18).toFixed(1)}px)`;
      });
    };
    const agendar = () => { if (!pedido) pedido = requestAnimationFrame(atualizar); };
    window.addEventListener('scroll', agendar, { passive: true });
    window.addEventListener('resize', agendar);
    atualizar();
  }

  // ---------- Copiar (chave PIX) ----------
  document.querySelectorAll('[data-copiar]').forEach((botao) => {
    const aviso = document.getElementById(botao.dataset.aviso || '');
    botao.addEventListener('click', async () => {
      const texto = botao.dataset.copiar;
      let ok = false;
      try {
        await navigator.clipboard.writeText(texto);
        ok = true;
      } catch (e) {
        // Navegadores antigos ou página sem HTTPS: usa um campo temporário
        const campo = document.createElement('textarea');
        campo.value = texto;
        campo.setAttribute('readonly', '');
        campo.style.position = 'fixed';
        campo.style.opacity = '0';
        document.body.append(campo);
        campo.select();
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        campo.remove();
      }
      if (aviso) {
        aviso.textContent = ok ? 'Chave PIX copiada. Agora é só colar no aplicativo do seu banco.' : 'Não foi possível copiar. Selecione a chave e copie manualmente.';
      }
      if (ok && window.registrarEvento) window.registrarEvento('pix_copiado');
    });
  });

  // ---------- Ano atual no rodapé ----------
  document.querySelectorAll('[data-ano]').forEach((el) => { el.textContent = new Date().getFullYear(); });
})();
