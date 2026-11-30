// =====================================================================
// Página do carrinho: lista os itens guardados em Carrinho (main.js),
// permite mudar quantidades, remover, informar o endereço de entrega e escolher PIX ou cartão.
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


// ---------------------------------------------------------------------
// Endereço de entrega: formulário com busca de CEP (ViaCEP) e
// gravação no navegador (localStorage), para não digitar de novo.
// ---------------------------------------------------------------------
const CHAVE_ENDERECO = 'lumina-endereco';
const ESTADOS = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

function lerEndereco() {
  try { return JSON.parse(localStorage.getItem(CHAVE_ENDERECO)) || null; } catch (e) { return null; }
}

function mascararCep(valor) {
  const digitos = valor.replace(/\D/g, '').slice(0, 8);
  return digitos.length > 5 ? digitos.slice(0, 5) + '-' + digitos.slice(5) : digitos;
}

function atualizarResumoEndereco(endereco) {
  const texto = document.querySelector('#resumo-endereco');
  if (!texto) return;
  texto.textContent = endereco
    ? `Enviar para: ${endereco.rua}, ${endereco.numero} — ${endereco.cidade}/${endereco.uf} · CEP ${endereco.cep}`
    : 'Informe o endereço de entrega ao lado.';
  document.querySelector('#endereco-status').hidden = !endereco;
}

function iniciarEndereco() {
  const form = document.querySelector('#form-endereco');
  if (!form) return;
  const campo = (nome) => form.elements[nome];
  const mensagem = document.querySelector('#endereco-mensagem');
  const dizer = (texto) => { mensagem.textContent = texto; };

  campo('uf').insertAdjacentHTML('beforeend', ESTADOS.map((uf) => `<option value="${uf}">${uf}</option>`).join(''));

  // preenche com o endereço salvo, se houver
  const salvo = lerEndereco();
  if (salvo) Object.keys(salvo).forEach((nome) => { if (campo(nome)) campo(nome).value = salvo[nome]; });
  atualizarResumoEndereco(salvo);

  // busca o CEP assim que os 8 dígitos forem digitados
  campo('cep').addEventListener('input', async () => {
    campo('cep').value = mascararCep(campo('cep').value);
    const cep = campo('cep').value.replace(/\D/g, '');
    if (cep.length !== 8) { dizer(''); return; }

    dizer('Buscando CEP...');
    try {
      const resposta = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const dados = await resposta.json();
      if (dados.erro) { dizer('CEP não encontrado. Confira os números ou preencha o endereço à mão.'); return; }
      campo('rua').value = dados.logradouro || campo('rua').value;
      campo('bairro').value = dados.bairro || campo('bairro').value;
      campo('cidade').value = dados.localidade || '';
      campo('uf').value = dados.uf || '';
      dizer('Endereço encontrado. Informe o número.');
      campo('numero').focus();
    } catch (erro) {
      dizer('Não foi possível buscar o CEP agora. Preencha o endereço à mão.');
    }
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    gravarEndereco(form);
    dizer('Endereço salvo neste navegador.');
  });
}

// lê o formulário, grava e atualiza o resumo
function gravarEndereco(form) {
  const endereco = {};
  ['nome', 'cep', 'rua', 'numero', 'complemento', 'bairro', 'cidade', 'uf'].forEach((nome) => {
    endereco[nome] = form.elements[nome].value.trim();
  });
  try { localStorage.setItem(CHAVE_ENDERECO, JSON.stringify(endereco)); } catch (e) {}
  atualizarResumoEndereco(endereco);
  return endereco;
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await prepararProdutos())) return;
  if (!document.querySelector('#carrinho-conteudo')) return;
  iniciarEndereco();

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

  // Finalizar: não há servidor, então o pedido é apenas simulado.
  // Só continua se o endereço de entrega estiver preenchido.
  document.querySelector('#botao-finalizar').addEventListener('click', () => {
    const form = document.querySelector('#form-endereco');
    if (!form.reportValidity()) {
      form.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const endereco = gravarEndereco(form);
    const numero = 'LUM-' + String(Date.now()).slice(-6);
    document.querySelector('#texto-pedido').textContent =
      `Seu pedido ${numero} será enviado para ${endereco.cidade}/${endereco.uf}. Este site é um projeto acadêmico, então nenhuma cobrança é feita.`;
    Carrinho.limpar();
    document.querySelector('#dialogo-pedido').showModal();
  });

  document.addEventListener('carrinho:mudou', renderizarCarrinho);
  renderizarCarrinho();
});
