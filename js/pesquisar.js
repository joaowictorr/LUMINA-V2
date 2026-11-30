// =====================================================================
// Pesquisa de títulos: filtra enquanto a pessoa digita, ignorando
// maiúsculas e acentos. Só entram produtos com preço (disponíveis
// para compra). O texto buscado fica na URL (?q=...).
// =====================================================================

// "Clássicos" -> "classicos" (para "classico" também achar "Clássicos")
function normalizar(texto) {
  return (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

function pesquisarProdutos(termo) {
  const palavras = normalizar(termo).split(/\s+/).filter(Boolean);
  if (palavras.length === 0) return [];

  return produtos
    .filter((p) => p.preco != null)
    .map((p) => {
      const titulo = normalizar(p.titulo);
      const resto = normalizar([p.autor, p.marca, p.genero, p.serie].filter(Boolean).join(' '));
      // todas as palavras digitadas precisam aparecer em algum campo
      if (!palavras.every((w) => titulo.includes(w) || resto.includes(w))) return null;
      // título que começa com o termo vem antes; depois, título que contém; depois autor/gênero
      const pontos = (titulo.startsWith(palavras.join(' ')) ? 3 : 0) + (palavras.every((w) => titulo.includes(w)) ? 2 : 0);
      return { produto: p, pontos };
    })
    .filter(Boolean)
    .sort((a, b) => b.pontos - a.pontos || a.produto.titulo.localeCompare(b.produto.titulo))
    .map((item) => item.produto);
}

function cardPesquisa(produto) {
  return `
    <article class="card-lancamento">
      <a href="paginas-produtos/produto.html?id=${produto.id}">
        <img src="${produto.imagem}" alt="Capa do livro ${produto.titulo}" loading="lazy">
        <div class="card-lancamento-info">
          <span class="card-lancamento-data">${produto.genero}</span>
          <h3>${produto.titulo}</h3>
          <p class="card-lancamento-autor">${produto.autor || produto.marca || ''}</p>
          <p class="card-estoque">${TEXTO_ESTOQUE}</p>
          <p class="card-lancamento-preco">${formatarPreco(produto.preco)}</p>
          <p class="card-lancamento-pix">ou ${formatarPreco(calcularPagamento(produto.preco).valorPix)} no PIX</p>
          <p class="card-parcelas">${textoParcelamento(produto.preco)}</p>
        </div>
      </a>
    </article>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  if (!(await prepararProdutos())) return;
  const campo = document.querySelector('#campo-busca');
  if (!campo) return;
  const grade = document.querySelector('#grade-pesquisa');
  const resultado = document.querySelector('#resultado-pesquisa');
  const vazio = document.querySelector('#pesquisa-vazia');
  const limpar = document.querySelector('#limpar-pesquisa');

  // sugestões de títulos ao digitar (autocompletar do navegador)
  document.querySelector('#sugestoes-titulos').innerHTML = produtos
    .filter((p) => p.preco != null)
    .map((p) => `<option value="${p.titulo.replace(/"/g, '&quot;')}"></option>`)
    .join('');

  function atualizar() {
    const termo = campo.value;
    limpar.hidden = termo === '';
    const achados = pesquisarProdutos(termo);

    grade.innerHTML = achados.map(cardPesquisa).join('');
    vazio.hidden = true;

    if (!termo.trim()) {
      resultado.textContent = '';
      vazio.hidden = false;
      vazio.textContent = 'Digite o nome de um livro, autor ou gênero para começar.';
    } else if (achados.length === 0) {
      resultado.textContent = 'Nenhum resultado.';
      vazio.hidden = false;
      vazio.textContent = `Não encontramos livros disponíveis para "${termo.trim()}". Confira a grafia ou tente só o sobrenome do autor.`;
    } else {
      resultado.textContent = `${achados.length} ${achados.length === 1 ? 'livro encontrado' : 'livros encontrados'}`;
    }

    const params = new URLSearchParams();
    if (termo.trim()) params.set('q', termo.trim());
    const busca = params.toString();
    history.replaceState(null, '', window.location.pathname + (busca ? '?' + busca : ''));
  }

  campo.addEventListener('input', atualizar);
  document.querySelector('#form-pesquisa').addEventListener('submit', (e) => e.preventDefault());
  limpar.addEventListener('click', () => { campo.value = ''; atualizar(); campo.focus(); });

  campo.value = new URLSearchParams(window.location.search).get('q') || '';
  atualizar();
  if (!campo.value) campo.focus();
});
