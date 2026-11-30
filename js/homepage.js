// recebe "2026-08-14" e devolve "14/08/2026"
function formatarDataLancamento(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

// recebe um número (ex: 60) e devolve "R$ 60,00"
function formatarPrecoLancamento(preco) {
  return 'R$ ' + preco.toFixed(2).replace('.', ',');
}

// "ou R$ 40,39 no PIX" (usa calcularPagamento, definida no main.js)
function textoPix(preco) {
  return typeof calcularPagamento === 'function'
    ? 'ou ' + formatarPreco(calcularPagamento(preco).valorPix) + ' no PIX'
    : '';
}

// monta o html de um card de lançamento a partir de um objeto "produto"
function criarCardLancamento(produto) {
  return `
    <article class="card-lancamento">
      <a href="paginas-produtos/produto.html?id=${produto.id}">
        <img src="${produto.imagem}" alt="Capa do livro ${produto.titulo}">
        <div class="card-lancamento-info">
          <span class="card-lancamento-data">Lançado em ${formatarDataLancamento(produto.publicacao)}</span>
          <h3>${produto.titulo}</h3>
          <p class="card-lancamento-autor">${produto.autor}</p>
          <p class="card-estoque">${TEXTO_ESTOQUE}</p>
          <p class="card-lancamento-preco">${formatarPrecoLancamento(produto.preco)}</p>
          <p class="card-lancamento-pix">${textoPix(produto.preco)}</p>
          <p class="card-parcelas">${textoParcelamento(produto.preco)}</p>
        </div>
      </a>
    </article>
  `;
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await prepararProdutos())) return;
  const areaLancamentos = document.querySelector('#grade-lancamentos');

  if (!areaLancamentos) return;

  // Resolve os links dos banners pelos títulos atuais, sem IDs fixos.
  const normalizarBanner = texto => (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const alvos = ['amanhecer na colheita', 'expresso oriente', 'bons tempos', 'quando'];
  document.querySelectorAll('#carrossel-trilho .carrossel-slide a').forEach((link, i) => {
    const alvo = alvos[i];
    const livro = produtos.find(p => alvo === 'quando' ? normalizarBanner(p.titulo) === alvo : normalizarBanner(p.titulo).includes(alvo));
    if (livro) link.href = 'paginas-produtos/produto.html?id=' + livro.id;
  });
  // 1 filtra so os livros com data de publicacao
  const livros = produtos.filter((item) => item.categoria === 'Livro' && item.publicacao && item.preco != null);

  // 2 ordem do lançamento mais recente para o mais antigo
  livros.sort((a, b) => b.publicacao.localeCompare(a.publicacao));

  // 3 pega os 4 primeiros e transforma cada um em um card
  const maisRecentes = livros.slice(0, 4);
  areaLancamentos.innerHTML = maisRecentes.map(criarCardLancamento).join('');
});


// =====================================================================
// Carrossel de banners do topo: setas, bolinhas, teclado e rotação
// automática (pausa ao passar o mouse/foco e é desligada se a pessoa
// pediu menos movimento no sistema).
// =====================================================================
document.addEventListener('DOMContentLoaded', () => {
  const trilho = document.querySelector('#carrossel-trilho');
  if (!trilho) return;

  const slides = [...trilho.children];
  const areaPontos = document.querySelector('#carrossel-pontos');
  const INTERVALO = 6000;
  let atual = 0;
  let timer = null;

  areaPontos.innerHTML = slides
    .map((_, i) => `<button type="button" class="carrossel-ponto" aria-label="Ir para o banner ${i + 1}"></button>`)
    .join('');
  const pontos = [...areaPontos.children];

  function ir(indice) {
    atual = (indice + slides.length) % slides.length;
    trilho.style.transform = `translateX(-${atual * 100}%)`;
    slides.forEach((slide, i) => {
      slide.toggleAttribute('inert', i !== atual); // slide escondido não recebe Tab
      slide.setAttribute('aria-hidden', i !== atual);
    });
    pontos.forEach((ponto, i) => ponto.setAttribute('aria-current', i === atual));
  }

  function iniciar() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    parar();
    timer = setInterval(() => ir(atual + 1), INTERVALO);
  }
  function parar() { clearInterval(timer); timer = null; }

  document.querySelector('#carrossel-anterior').addEventListener('click', () => { ir(atual - 1); iniciar(); });
  document.querySelector('#carrossel-proximo').addEventListener('click', () => { ir(atual + 1); iniciar(); });
  pontos.forEach((ponto, i) => ponto.addEventListener('click', () => { ir(i); iniciar(); }));

  const secao = document.querySelector('.carrossel');
  secao.addEventListener('mouseenter', parar);
  secao.addEventListener('mouseleave', iniciar);
  secao.addEventListener('focusin', parar);
  secao.addEventListener('focusout', iniciar);
  secao.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { ir(atual - 1); }
    if (e.key === 'ArrowRight') { ir(atual + 1); }
  });

  ir(0);
  iniciar();
});
