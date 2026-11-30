// =====================================================================
// Catálogo: filtro por gênero + paginação (50 livros por página).
// O estado fica na URL (?genero=Clássicos&pagina=2), então dá para
// compartilhar o link e o botão "voltar" do navegador funciona.
// =====================================================================
const LIVROS_POR_PAGINA = 40;

const estado = { genero: 'Todos', pagina: 1 };

let produtosCatalogo = [];
async function carregarProdutosCatalogo() {
  const resposta = await fetch('api/produtos.php');

  if (!resposta.ok) {
    throw new Error('Erro ao consultar a API de produtos.');
  }

  const dados = await resposta.json();

  if (!Array.isArray(dados)) {
    throw new Error('A API não retornou uma lista válida de produtos.');
  }

  produtosCatalogo = dados.map((produto) => ({
    ...produto,
    id: Number(produto.id),
    preco: produto.preco != null ? Number(produto.preco) : null
  }));
}

// Recebe um número (ex: 60) e devolve "R$ 60,00". Sem preço, devolve "Consultar valor".
function formatarPrecoCatalogo(preco) {
  return preco != null ? 'R$ ' + preco.toFixed(2).replace('.', ',') : 'Consultar valor';
}

// monta o card de um produto para a grade principal
function criarCardProduto(produto) {
  const autorOuMarca = produto.autor || produto.marca || '';
  const temPreco = produto.preco != null;
  return `
    <article class="card-lancamento" data-genero="${produto.genero}">
      <a href="paginas-produtos/produto.html?id=${produto.id}">
        <img src="${produto.imagem}" alt="${produto.categoria === 'Livro' ? 'Capa do livro' : 'Foto do produto'} ${produto.titulo}" loading="lazy">
        <div class="card-lancamento-info">
          <span class="card-lancamento-data">${produto.genero}</span>
          <h3>${produto.titulo}</h3>
          <p class="card-lancamento-autor">${autorOuMarca}</p>
          ${temPreco ? `<p class="card-estoque">${TEXTO_ESTOQUE}</p>` : ''}
          <p class="card-lancamento-preco">${formatarPrecoCatalogo(produto.preco)}</p>
          ${temPreco ? `<p class="card-lancamento-pix">ou ${formatarPreco(calcularPagamento(produto.preco).valorPix)} no PIX</p>
          <p class="card-parcelas">${textoParcelamento(produto.preco)}</p>` : ''}
        </div>
      </a>
    </article>
  `;
}

function produtosFiltrados() {
  return estado.genero === 'Todos'
    ? produtosCatalogo
    : produtosCatalogo.filter((p) => p.genero === estado.genero);
}

// quais botões aparecem na paginação: 1 2 3 … 9 (com "…" quando há muitas páginas)
function numerosDePagina(atual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const itens = new Set([1, total, atual - 1, atual, atual + 1]);
  if (atual <= 3) { itens.add(2); itens.add(3); }
  if (atual >= total - 2) { itens.add(total - 1); itens.add(total - 2); }
  const ordenados = [...itens].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const resultado = [];
  ordenados.forEach((n, i) => {
    if (i > 0 && n - ordenados[i - 1] > 1) resultado.push('…');
    resultado.push(n);
  });
  return resultado;
}

function renderizarPaginacao(totalPaginas) {
  const nav = document.querySelector('#paginacao');
  if (!nav) return;
  nav.hidden = totalPaginas <= 1;
  if (totalPaginas <= 1) { nav.innerHTML = ''; return; }

  const numeros = numerosDePagina(estado.pagina, totalPaginas).map((n) =>
    n === '…'
      ? '<li class="reticencias" aria-hidden="true">…</li>'
      : `<li><button type="button" data-pagina="${n}" aria-label="Página ${n}" ${n === estado.pagina ? 'aria-current="page"' : ''}>${n}</button></li>`
  ).join('');

  nav.innerHTML = `<ul>
    <li><button type="button" data-pagina="${estado.pagina - 1}" ${estado.pagina === 1 ? 'disabled' : ''}>‹ Anterior</button></li>
    ${numeros}
    <li><button type="button" data-pagina="${estado.pagina + 1}" ${estado.pagina === totalPaginas ? 'disabled' : ''}>Próxima ›</button></li>
  </ul>`;
}

// desenha a grade da página atual, o contador e a paginação
function renderizar() {
  const grade = document.querySelector('#grade-catalogo');
  const contador = document.querySelector('#contador-produtos');
  const tituloGrade = document.querySelector('#titulo-grade-catalogo');
  if (!grade) return;

  const lista = produtosFiltrados();
  const totalPaginas = Math.max(1, Math.ceil(lista.length / LIVROS_POR_PAGINA));
  estado.pagina = Math.min(Math.max(1, estado.pagina), totalPaginas);

  const inicio = (estado.pagina - 1) * LIVROS_POR_PAGINA;
  const daPagina = lista.slice(inicio, inicio + LIVROS_POR_PAGINA);

  grade.innerHTML = daPagina.map(criarCardProduto).join('');
  if (tituloGrade) tituloGrade.textContent = estado.genero === 'Todos' ? 'Todos os produtos' : estado.genero;
  if (contador) {
    contador.textContent = lista.length > LIVROS_POR_PAGINA
      ? `Mostrando ${inicio + 1}–${inicio + daPagina.length} de ${lista.length} produtos`
      : `${lista.length} produto(s)`;
  }
  renderizarPaginacao(totalPaginas);

  document.querySelectorAll('.botao-filtro').forEach((b) =>
    b.classList.toggle('ativo', b.dataset.genero === estado.genero));
}

// guarda genero e pagina na URL sem recarregar a página
function atualizarUrl(empilhar) {
  const params = new URLSearchParams();
  if (estado.genero !== 'Todos') params.set('genero', estado.genero);
  if (estado.pagina > 1) params.set('pagina', estado.pagina);
  const busca = params.toString();
  const url = window.location.pathname + (busca ? '?' + busca : '');
  history[empilhar ? 'pushState' : 'replaceState'](null, '', url);
}

function lerEstadoDaUrl() {
  const params = new URLSearchParams(window.location.search);
  const genero = params.get('genero');
  estado.genero = genero && produtosCatalogo.some((p) => p.genero === genero) ? genero : 'Todos';
  estado.pagina = parseInt(params.get('pagina'), 10) || 1;
}

// monta os botões de filtro de gênero a partir dos gêneros existentes em "produtos"
function montarFiltrosGenero() {
  const listaFiltros = document.querySelector('#filtros-genero');
  if (!listaFiltros) return;

  const generos = [...new Set(produtosCatalogo.map((p) => p.genero))].sort();
  listaFiltros.innerHTML = ['Todos', ...generos]
    .map((genero) => `<li><button class="botao-filtro" data-genero="${genero}">${genero}</button></li>`)
    .join('');

  listaFiltros.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.botao-filtro');
    if (!botao) return;
    estado.genero = botao.dataset.genero;
    estado.pagina = 1;
    renderizar();
    atualizarUrl(true);
  });
}

// ---------------------------------------------------------------------
// Página de favoritos: mostra os livros marcados com o coração.
// Os ids ficam guardados no navegador pelo objeto Favoritos (main.js).
// ---------------------------------------------------------------------
function montarFavoritos() {
  const grade = document.querySelector('#grade-favoritos');
  if (!grade) return;
  const conteudo = document.querySelector('#favoritos-conteudo');
  const vazio = document.querySelector('#favoritos-vazio');
  const contador = document.querySelector('#contador-favoritos-pagina');

  function desenhar() {
    const lista = Favoritos.obter()
      .map((id) => produtos.find((p) => p.id === id))
      .filter(Boolean);
    conteudo.hidden = lista.length === 0;
    vazio.hidden = lista.length > 0;
    grade.innerHTML = lista.map(criarCardProduto).join('');
    if (contador) contador.textContent = `${lista.length} ${lista.length === 1 ? 'livro' : 'livros'}`;
  }
  document.addEventListener('favoritos:mudou', desenhar);
  desenhar();
}

// ---------------------------------------------------------------------
// Página de categorias: um cartão por gênero de livro, com algumas capas.
// Cada cartão leva ao catálogo já filtrado (catalogo.html?genero=...).
// ---------------------------------------------------------------------
function montarCategorias() {
  const lista = document.querySelector('#grade-categorias');
  if (!lista) return;

  const livros = produtos.filter((p) => p.categoria === 'Livro');
  const generos = [...new Set(livros.map((p) => p.genero))].sort((a, b) => a.localeCompare(b, 'pt-BR'));

  const cartao = (titulo, link, doGenero) => {
    const capas = doGenero.filter((p) => p.imagem).slice(0, 3)
      .map((p) => `<img src="${p.imagem}" alt="" loading="lazy">`).join('');
    return `
      <li>
        <a class="card-categoria" href="${link}">
          <div class="capas-categoria">${capas}</div>
          <h3>${titulo}</h3>
          <p class="categoria-qtd">${doGenero.length} ${doGenero.length === 1 ? 'livro' : 'livros'}</p>
          <span class="categoria-ver">Ver categoria →</span>
        </a>
      </li>`;
  };

  lista.innerHTML =
    cartao('Todos os livros', 'catalogo.html', livros) +
    generos.map((g) => cartao(g, 'catalogo.html?genero=' + encodeURIComponent(g), livros.filter((p) => p.genero === g))).join('');
}

document.addEventListener('DOMContentLoaded', async () => {
  montarFavoritos();
  montarCategorias();

  // Se não existir a grade do catálogo, não precisa consultar a API.
  if (!document.querySelector('#grade-catalogo')) return;

  const grade = document.querySelector('#grade-catalogo');

  try {
    // Busca os produtos diretamente do banco de dados.
    await carregarProdutosCatalogo();

    // Só monta os filtros depois que os produtos forem carregados.
    montarFiltrosGenero();
    lerEstadoDaUrl();
    renderizar();
    atualizarUrl(false);

    // Paginação.
    document.querySelector('#paginacao').addEventListener('click', (evento) => {
      const botao = evento.target.closest('button[data-pagina]');
      if (!botao || botao.disabled) return;

      estado.pagina = Number(botao.dataset.pagina);
      renderizar();
      atualizarUrl(true);

      document.querySelector('#titulo-grade-catalogo')
        .scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    // Botões voltar e avançar do navegador.
    window.addEventListener('popstate', () => {
      lerEstadoDaUrl();
      renderizar();
    });

  } catch (erro) {
    console.error('Erro ao carregar catálogo:', erro);

    grade.innerHTML = `
      <p class="mensagem-erro">
        Não foi possível carregar os produtos. Tente novamente mais tarde.
      </p>
    `;
  }
});
