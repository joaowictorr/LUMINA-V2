// =====================================================================
// Página do carrinho: lista os itens guardados em Carrinho (main.js),
// permite mudar quantidades, remover e escolher PIX ou cartão.
// As regras de pagamento (5% no PIX, parcelamento em até 12x com parcela mínima) vêm do main.js.
// =====================================================================

function renderizarCarrinho() {
  const conteudo = document.querySelector('#carrinho-conteudo');
  const vazio = document.querySelector('#carrinho-vazio');
  const lista = document.querySelector('#lista-carrinho');

  // junta o que foi salvo (id: qtd) com os dados do produto
  const itens = Object.entries(Carrinho.obter())
    .map(([id, qtd]) => ({ produto: produtos.find((p) => p.id === Number(id)), qtd }))
    .filter((item) => item.produto && item.produto.preco != null);

  conteudo.hidden = itens.length === 0;
  vazio.hidden = itens.length > 0;
  if (itens.length === 0) return;

  lista.innerHTML = itens.map(({ produto, qtd }) => `
    <li class="item-carrinho" data-id="${produto.id}">
      <a href="paginas-produtos/produto.html?id=${produto.id}">
        <img src="${produto.imagem}" alt="Capa do livro ${produto.titulo}">
      </a>
      <div class="item-info">
        <h3><a href="paginas-produtos/produto.html?id=${produto.id}">${produto.titulo}</a></h3>
        <p class="item-autor">${produto.autor || ''}</p>
        <p class="item-unitario">${formatarPreco(produto.preco)} cada</p>
      </div>
      <div class="item-qtd" role="group" aria-label="Quantidade de ${produto.titulo}">
        <button type="button" data-acao="menos" aria-label="Diminuir quantidade">−</button>
        <output aria-live="polite">${qtd}</output>
        <button type="button" data-acao="mais" aria-label="Aumentar quantidade">+</button>
      </div>
      <div class="item-direita">
        <span class="item-subtotal">${formatarPreco(produto.preco * qtd)}</span>
        <button type="button" class="item-remover" data-acao="remover">Remover</button>
      </div>
    </li>
  `).join('');

  atualizarResumo(itens);
}

function atualizarResumo(itens) {
  const subtotal = itens.reduce((soma, { produto, qtd }) => soma + produto.preco * qtd, 0);
  const totalLivros = itens.reduce((soma, { qtd }) => soma + qtd, 0);
  const pagamento = calcularPagamento(subtotal);
  const usaPix = document.querySelector('input[name="pagamento"]:checked').value === 'pix';

  document.querySelector('#resumo-qtd').textContent =
    `Subtotal (${totalLivros} ${totalLivros === 1 ? 'item' : 'itens'})`;
  document.querySelector('#resumo-subtotal').textContent = formatarPreco(subtotal);

  const linhaDesconto = document.querySelector('#linha-desconto');
  linhaDesconto.hidden = !usaPix;
  document.querySelector('#resumo-desconto').textContent = '− ' + formatarPreco(subtotal - pagamento.valorPix);
  document.querySelector('#resumo-total').textContent = formatarPreco(usaPix ? pagamento.valorPix : subtotal);

  document.querySelector('#detalhe-pix').textContent = `${formatarPreco(pagamento.valorPix)} à vista`;
  document.querySelector('#detalhe-cartao').textContent = pagamento.parcelas > 1
    ? `em até ${pagamento.parcelas}x de ${formatarPreco(pagamento.valorParcela)} sem juros`
    : `${formatarPreco(subtotal)} à vista`;
}

document.addEventListener('DOMContentLoaded', () => {
  if (!document.querySelector('#carrinho-conteudo')) return;

  // botões + / − / remover de cada item (um único listener na lista)
  document.querySelector('#lista-carrinho').addEventListener('click', (evento) => {
    const botao = evento.target.closest('[data-acao]');
    if (!botao) return;
    const id = botao.closest('.item-carrinho').dataset.id;
    const qtdAtual = Carrinho.obter()[id] || 0;

    if (botao.dataset.acao === 'mais') Carrinho.definir(id, qtdAtual + 1);
    if (botao.dataset.acao === 'menos') Carrinho.definir(id, Math.max(1, qtdAtual - 1));
    if (botao.dataset.acao === 'remover') Carrinho.remover(id);
  });

  document.querySelector('#botao-limpar').addEventListener('click', () => {
    if (confirm('Remover todos os itens do carrinho?')) Carrinho.limpar();
  });

  document.querySelectorAll('input[name="pagamento"]').forEach((radio) =>
    radio.addEventListener('change', renderizarCarrinho));

  // Finalizar: não há servidor, então o pedido é apenas simulado
  document.querySelector('#botao-finalizar').addEventListener('click', () => {
    const numero = 'LUM-' + String(Date.now()).slice(-6);
    document.querySelector('#texto-pedido').textContent =
      `Seu pedido ${numero} foi registrado. Este site é um projeto acadêmico, então nenhuma cobrança é feita.`;
    Carrinho.limpar();
    document.querySelector('#dialogo-pedido').showModal();
  });

  document.addEventListener('carrinho:mudou', renderizarCarrinho);
  renderizarCarrinho();
});
