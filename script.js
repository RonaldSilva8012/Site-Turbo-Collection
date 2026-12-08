// ---------- FUNÇÕES GLOBAIS (Acessíveis pelo HTML onclick) ----------

// Função para alterar a imagem frontal e do verso via swatches de cores
function trocarCorSwatch(elemento, imgFrente, imgVerso) {
  const card = elemento.closest('.product-card');
  const front = card.querySelector('.ph-front');
  const back = card.querySelector('.ph-back');

  if (front && imgFrente) {
    front.src = imgFrente;
  }
  if (back && imgVerso) {
    back.src = imgVerso;
  }

  const swatches = card.querySelectorAll('.swatch');
  swatches.forEach(s => s.classList.remove('active'));
  elemento.classList.add('active');
}

// Função para filtrar produtos por categoria
function filtrarProdutos(categoria, botao) {
  const botoes = document.querySelectorAll('.btn-filtro');
  botoes.forEach(b => b.classList.remove('active'));
  if (botao) botao.classList.add('active');

  const cards = document.querySelectorAll('.product-card');
  cards.forEach(card => {
    if (categoria === 'todos' || card.getAttribute('data-categoria') === categoria) {
      card.style.display = 'flex';
    } else {
      card.style.display = 'none';
    }
  });
}


// ---------- EVENTOS APÓS O CARREGAMENTO DA PÁGINA ----------
document.addEventListener('DOMContentLoaded', () => {

  // ---------- HEADER ON SCROLL ----------
  const header = document.getElementById('site-header');
  if (header) {
    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 40);
    });
  }

  // ---------- TACHOMETER (Conta-giros) ----------
  const tachFill = document.getElementById('tach-fill');
  const tachValue = document.getElementById('tach-value');
  const TACH_LEN = 219;

  if (tachFill && tachValue) {
    function updateTach() {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;
      tachFill.style.strokeDashoffset = TACH_LEN - (TACH_LEN * pct);
      tachValue.textContent = (pct * 9).toFixed(1);
    }
    window.addEventListener('scroll', updateTach);
    updateTach();
  }

  // ---------- SCROLL REVEAL ----------
  const revealEls = document.querySelectorAll('.reveal');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });

    revealEls.forEach(el => io.observe(el));
  }

  // ---------- NEWSLETTER FORM ----------
  const nlForm = document.getElementById('nl-form');
  const nlStatus = document.getElementById('nl-status');
  if (nlForm && nlStatus) {
    nlForm.addEventListener('submit', (e) => {
      e.preventDefault();
      nlStatus.textContent = '✓ Você entrou pra garagem. Fique de olho no seu e-mail.';
      nlForm.reset();
    });
  }

  // ---------- CURSOR CUSTOMIZADO ----------
  const cursor = document.getElementById('cursor-dot');
  if (cursor && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      cursor.style.left = e.clientX + 'px';
      cursor.style.top = e.clientY + 'px';
    });
    document.querySelectorAll('a, button, .product-card').forEach(el => {
      el.addEventListener('mouseenter', () => cursor.classList.add('big'));
      el.addEventListener('mouseleave', () => cursor.classList.remove('big'));
    });
  }

  // ---------- MENU BURGER (MOBILE) ----------
  const burgerBtn = document.getElementById('burger-btn');
  const mobileMenu = document.getElementById('mobile-menu');

  if (burgerBtn && mobileMenu) {
    burgerBtn.addEventListener('click', (e) => {
      e.stopPropagation(); // Impede propagação indesejada do clique
      mobileMenu.classList.toggle('active');
      document.body.classList.toggle('menu-open', mobileMenu.classList.contains('active'));
    });

    // Fecha o menu ao clicar em qualquer link de navegação de dentro dele
    const menuLinks = mobileMenu.querySelectorAll('a');
    menuLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        document.body.classList.remove('menu-open');
      });
    });

    // Fecha o menu se clicar fora dele
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !burgerBtn.contains(e.target)) {
        mobileMenu.classList.remove('active');
        document.body.classList.remove('menu-open');
      }
    });
  }


  // ---------- BUSCA (ícone de lupa no header) ----------
  const searchBtns = document.querySelectorAll('.icon-btn[aria-label="Buscar"]');
  if (searchBtns.length) {
    // Normaliza texto: minúsculas e sem acentos ("Brasília" == "brasilia")
    const normalizar = (t) => (t || '').toString().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

    const eCatalogo = !!document.querySelector('.filtros-container');
    const grid = document.querySelector('.grid-products');

    // Nomes das coleções para a busca também achar por categoria
    const nomesCategoria = {
      copa: 'collection copa',
      midnight: 'collection midnight',
      nerd: 'collection nerd',
      namorados: 'collection namorados',
      muscle: 'collection brazilians brasileiros'
    };

    // Cria o painel de busca (uma vez por página)
    document.body.insertAdjacentHTML('beforeend', `
      <div class="search-overlay" id="search-overlay" aria-hidden="true">
        <form class="search-box" id="search-form" role="search" autocomplete="off">
          <input type="search" id="search-input" placeholder="Buscar produto, ex: Opala, Fusca, Tesla..." aria-label="Buscar produtos">
          <button type="submit" class="search-submit">Buscar</button>
          <button type="button" class="search-close" id="search-close" aria-label="Fechar busca">×</button>
        </form>
      </div>
    `);

    const overlay = document.getElementById('search-overlay');
    const form = document.getElementById('search-form');
    const input = document.getElementById('search-input');
    const closeBtn = document.getElementById('search-close');

    // Aviso de resultados (só no catálogo)
    let status = null;
    if (eCatalogo && grid) {
      status = document.createElement('div');
      status.className = 'search-status';
      status.hidden = true;
      grid.parentNode.insertBefore(status, grid);
    }

    // Painel começa fechado e inacessível (inert impede foco e esconde de leitores de tela)
    overlay.inert = true;
    let botaoQueAbriu = null;

    function abrirBusca(origem) {
      botaoQueAbriu = origem || null;
      overlay.inert = false;
      overlay.classList.add('active');
      overlay.setAttribute('aria-hidden', 'false');
      setTimeout(() => input.focus(), 50);
    }

    function fecharBusca() {
      // Tira o foco de dentro do painel ANTES de escondê-lo
      if (overlay.contains(document.activeElement)) {
        if (botaoQueAbriu) botaoQueAbriu.focus();
        else document.activeElement.blur();
      }
      overlay.classList.remove('active');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.inert = true;
    }

    // Filtra os cards do catálogo (usa classe própria para não brigar com os filtros de coleção)
    function aplicarBusca(termo) {
      if (!eCatalogo) return;
      const q = normalizar(termo);
      const cards = document.querySelectorAll('.product-card');
      let achados = 0;

      // Buscar procura em todo o catálogo: volta o filtro de coleção para "Todos"
      if (q) {
        cards.forEach(card => { card.style.display = ''; });
        document.querySelectorAll('.btn-filtro').forEach((b, i) => b.classList.toggle('active', i === 0));
      }

      cards.forEach(card => {
        const nome = card.querySelector('.p-name')?.textContent;
        const tag = card.querySelector('.tag')?.textContent;
        const alt = card.querySelector('img')?.getAttribute('alt');
        const cat = card.getAttribute('data-categoria');
        const texto = normalizar([nome, tag, alt, cat, nomesCategoria[cat]].join(' '));
        const bate = !q || q.split(/\s+/).every(palavra => texto.includes(palavra));

        // Produtos de coleções escondidas pelo CSS do site não entram na contagem
        card.classList.remove('search-hidden');
        const escondidoPeloSite = getComputedStyle(card).display === 'none';

        card.classList.toggle('search-hidden', !bate);
        if (bate && !escondidoPeloSite) achados++;
      });

      if (status) {
        if (!q) {
          status.hidden = true;
          status.innerHTML = '';
        } else {
          status.hidden = false;
          const txt = achados === 0
            ? `Nenhum produto encontrado para "<strong></strong>".`
            : `${achados} produto${achados > 1 ? 's' : ''} para "<strong></strong>".`;
          status.innerHTML = `<span>${txt}</span> <button type="button" class="search-clear">Limpar busca</button>`;
          status.querySelector('strong').textContent = termo.trim(); // textContent evita injeção de HTML
          status.querySelector('.search-clear').addEventListener('click', () => {
            input.value = '';
            aplicarBusca('');
          });
        }
      }
    }

    searchBtns.forEach(btn => btn.addEventListener('click', (e) => {
      e.stopPropagation();
      overlay.classList.contains('active') ? fecharBusca() : abrirBusca(btn);
    }));

    closeBtn.addEventListener('click', fecharBusca);

    // Clique no fundo escuro fecha
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) fecharBusca();
    });

    // ESC fecha
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') fecharBusca();
    });

    // Filtra enquanto digita (catálogo)
    input.addEventListener('input', () => aplicarBusca(input.value));

    // Enter / botão Buscar
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const termo = input.value.trim();
      if (eCatalogo) {
        aplicarBusca(termo);
        fecharBusca();
        grid?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (termo) {
        // Outras páginas: leva para o catálogo já com o termo
        window.location.href = 'vermais.html?q=' + encodeURIComponent(termo);
      }
    });

    // Chegou no catálogo com ?q=termo → aplica a busca
    if (eCatalogo) {
      const q = new URLSearchParams(window.location.search).get('q');
      if (q) {
        input.value = q;
        aplicarBusca(q);
      }
    }
  }
  // ===== CARROSSEL INFINITO DOS CLIENTES =====
(function () {
  const track = document.querySelector('.ugc-track');
  if (!track) return;

  const carousel = track.parentElement;
  const originals = Array.from(track.children);
  const total = originals.length;

  // duplica as fotos para o loop ficar sem emenda
  originals.forEach(function (item) {
    const clone = item.cloneNode(true);
    clone.setAttribute('aria-hidden', 'true');
    const img = clone.querySelector('img');
    if (img) img.alt = '';
    track.appendChild(clone);
  });

  let x = 0;
  const speed = 0.6;   // aumente para mais rápido, diminua para mais lento
  let paused = false;

  carousel.addEventListener('mouseenter', function () { paused = true; });
  carousel.addEventListener('mouseleave', function () { paused = false; });
  carousel.addEventListener('touchstart', function () { paused = true; }, { passive: true });
  carousel.addEventListener('touchend', function () { paused = false; });

  function step() {
    if (!paused) {
      x -= speed;
      // distância de um conjunto completo (inclui o gap)
      const loopWidth = track.children[total].offsetLeft - track.children[0].offsetLeft;
      if (-x >= loopWidth) x += loopWidth;
      track.style.transform = 'translate3d(' + x + 'px, 0, 0)';
    }
    requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
})();
});