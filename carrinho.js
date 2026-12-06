// carrinho.js - Lógica Global do Carrinho (Turbo Collection)

// Inicializa ou recupera o carrinho do armazenamento local do navegador
let carrinho = JSON.parse(localStorage.getItem('turbo_carrinho')) || [];

// Salva e atualiza o estado geral
function salvarEColetarCarrinho() {
  localStorage.setItem('turbo_carrinho', JSON.stringify(carrinho));
  atualizarCarrinhoUI();
}

// Injetar estrutura HTML do Carrinho e do Overlay automaticamente se não existirem na página
function injetarEstruturaCarrinho() {
  if (document.getElementById('cart-drawer')) return;

  const htmlCarrinho = `
    <div class="cart-overlay" id="cart-overlay"></div>
    <div class="cart-drawer" id="cart-drawer">
      <div class="cart-header">
        <h3>Sua Sacola</h3>
        <button class="close-cart" id="close-cart">×</button>
      </div>
      <div class="cart-items" id="cart-items-container"></div>
      <div class="cart-footer">
        <div class="cart-total">
          <span>Total:</span>
          <span id="cart-total-price">R$ 0,00</span>
        </div>
        <button class="btn-checkout" onclick="finalizarCompraWhatsApp()">Finalizar Pedido no WhatsApp</button>
      </div>
    </div>
  `;
  document.body.insertAdjacentHTML('beforeend', htmlCarrinho);

  // Eventos de Fechamento
  document.getElementById('close-cart').addEventListener('click', toggleCarrinho);
  document.getElementById('cart-overlay').addEventListener('click', toggleCarrinho);
}

// Abrir ou Fechar a Gaveta
function toggleCarrinho() {
  document.getElementById('cart-drawer').classList.toggle('active');
  document.getElementById('cart-overlay').classList.toggle('active');
}

// Adicionar Produto
function adicionarAoCarrinho(nome, preco, imagem) {
  const itemExistente = carrinho.find(item => item.name === nome);

  if (itemExistente) {
    itemExistente.quantity += 1;
  } else {
    carrinho.push({ name: nome, price: preco, image: imagem, quantity: 1 });
  }

  salvarEColetarCarrinho();
  
  if (!document.getElementById('cart-drawer').classList.contains('active')) {
    toggleCarrinho();
  }
}

// Alterar Quantidade (+ / -)
function alterarQuantidade(nome, delta) {
  const item = carrinho.find(i => i.name === nome);
  if (item) {
    item.quantity += delta;
    if (item.quantity <= 0) {
      carrinho = carrinho.filter(i => i.name !== nome);
    }
  }
  salvarEColetarCarrinho();
}

// Atualizar Interface Visual e Contadores
function atualizarCarrinhoUI() {
  const container = document.getElementById('cart-items-container');
  const totalPriceEl = document.getElementById('cart-total-price');
  const cartCountEls = document.querySelectorAll('.cart-count');

  if (!container) return;

  container.innerHTML = '';
  let totalPreco = 0;
  let totalQtd = 0;

  if (carrinho.length === 0) {
    container.innerHTML = '<p class="cart-empty">Sua sacola está vazia.</p>';
  } else {
    carrinho.forEach(item => {
      totalPreco += item.price * item.quantity;
      totalQtd += item.quantity;

      const itemDiv = document.createElement('div');
      itemDiv.classList.add('cart-item');
      itemDiv.innerHTML = `
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-details">
          <p class="cart-item-title">${item.name}</p>
          <p class="cart-item-price">R$ ${item.price.toFixed(2).replace('.', ',')}</p>
          <div class="cart-item-controls">
            <button onclick="alterarQuantidade('${item.name}', -1)">-</button>
            <span>${item.quantity}</span>
            <button onclick="alterarQuantidade('${item.name}', 1)">+</button>
          </div>
        </div>
      `;
      container.appendChild(itemDiv);
    });
  }

  if (totalPriceEl) totalPriceEl.textContent = `R$ ${totalPreco.toFixed(2).replace('.', ',')}`;
  cartCountEls.forEach(el => el.textContent = totalQtd);
}

// Finalizar no WhatsApp (com espaçamento corrigido)
function finalizarCompraWhatsApp() {
  if (carrinho.length === 0) {
    alert('Sua sacola está vazia!');
    return;
  }

  let mensagem = "Olá! Gostaria de fechar o pedido dos seguintes itens na Turbo Collection:\n\n";
  let totalGeral = 0;

  carrinho.forEach(item => {
    let subtotal = item.price * item.quantity;
    totalGeral += subtotal;
    mensagem += `• ${item.quantity}x ${item.name} - R$ ${subtotal.toFixed(2).replace('.', ',')}\n`;
  });

  mensagem += `\n*Total do Pedido: R$ ${totalGeral.toFixed(2).replace('.', ',')}*`;

  const numeroWhatsApp = "5531973145178";
  window.open(`https://wa.me/${numeroWhatsApp}?text=${encodeURIComponent(mensagem)}`, '_blank');
}

// Executar assim que a página carregar
// Executar assim que a página carregar
// Executar assim que a página carregar
document.addEventListener('DOMContentLoaded', () => {
  injetarEstruturaCarrinho();
  atualizarCarrinhoUI();

  // Força o comportamento de clique direto no botão da sacola e em qualquer elemento interno (como a imagem ou o span)
  document.addEventListener('click', (e) => {
    const botaoSacola = e.target.closest('#btn-abrir-carrinho, .icon-btn[aria-label="Sacola"]');
    if (botaoSacola) {
      e.preventDefault();
      e.stopPropagation();
      toggleCarrinho();
    }
  });
});