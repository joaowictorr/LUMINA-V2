// =====================================================================
// Regras de pagamento (compartilhadas por home, catálogo e produto).
// Ajuste aqui; o futuro simulador de pagamento (PIX / cartão) pode reutilizar.
// =====================================================================
const DESCONTO_PIX = 0.05;      // 5% de desconto no PIX
const MAX_PARCELAS = 12;        // máximo de parcelas sem juros no cartão de crédito
const PARCELA_MINIMA = 50;      // valor mínimo de cada parcela (R$): R$ 60 -> à vista; R$ 100 -> 2x; R$ 600 ou mais -> 12x

function formatarPreco(valor) {
  return 'R$ ' + valor.toFixed(2).replace('.', ',');
}

// Calcula as condições de pagamento a partir do preço do produto
function calcularPagamento(preco) {
  const parcelas = Math.min(MAX_PARCELAS, Math.max(1, Math.floor(preco / PARCELA_MINIMA)));
  return {
    parcelas: parcelas,
    valorParcela: preco / parcelas,
    valorPix: preco * (1 - DESCONTO_PIX),
  };
}

// =====================================================================
// Carrinho de compras (guardado no localStorage do navegador).
// Formato salvo: { "3": 2, "8": 1 }  ->  id do produto : quantidade
// Usado por produto.js (adicionar), carrinho.js (a página) e pelo
// contador do cabeçalho, que aparece em todas as páginas.
// =====================================================================
const Carrinho = (function () {
  const CHAVE = 'lumina-carrinho';

  function obter() {
    try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch (e) { return {}; }
  }
  function salvar(itens) {
    try { localStorage.setItem(CHAVE, JSON.stringify(itens)); } catch (e) {}
    atualizarContador();
    document.dispatchEvent(new CustomEvent('carrinho:mudou'));
  }
  function totalItens() {
    return Object.values(obter()).reduce((soma, qtd) => soma + qtd, 0);
  }
  function adicionar(id, qtd) {
    const itens = obter();
    itens[id] = Math.min(99, (itens[id] || 0) + (qtd || 1));
    salvar(itens);
  }
  function definir(id, qtd) {
    const itens = obter();
    if (qtd <= 0) delete itens[id]; else itens[id] = Math.min(99, qtd);
    salvar(itens);
  }
  function remover(id) { definir(id, 0); }
  function limpar() { salvar({}); }

  function atualizarContador() {
    const total = totalItens();
    document.querySelectorAll('.contador-carrinho').forEach((el) => {
      el.textContent = total;
      el.hidden = total === 0;
    });
    document.querySelectorAll('.link-carrinho').forEach((a) => {
      a.setAttribute('aria-label', total ? `Carrinho, ${total} ${total === 1 ? 'item' : 'itens'}` : 'Carrinho vazio');
    });
  }

  return { obter, adicionar, definir, remover, limpar, totalItens, atualizarContador };
})();

// Ícone do carrinho no menu (todas as páginas)
document.addEventListener('DOMContentLoaded', () => {
  const menu = document.querySelector('.menu-principal');
  if (!menu) return;

  // as páginas dentro de /paginas-produtos usam "../" nos links
  const prefixo = document.querySelector('.logo')?.getAttribute('href').startsWith('../') ? '../' : '';
  const naPaginaCarrinho = /carrinho\.html$/.test(window.location.pathname);

  const item = document.createElement('li');
  item.innerHTML = `
    <a href="${prefixo}carrinho.html" class="link-carrinho ${naPaginaCarrinho ? 'ativo' : ''}" ${naPaginaCarrinho ? 'aria-current="page"' : ''}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
      <span class="contador-carrinho" hidden>0</span>
    </a>`;
  menu.appendChild(item);
  Carrinho.atualizarContador();
});

// "em até 2x de R$ 25,08 sem juros" (ou "à vista" quando não dá para parcelar)
function textoParcelamento(preco) {
  const p = calcularPagamento(preco);
  return p.parcelas > 1
    ? 'em até ' + p.parcelas + 'x de ' + formatarPreco(p.valorParcela) + ' sem juros'
    : 'à vista no cartão de crédito';
}

// linha de estoque dos cards (todos os livros do catálogo estão disponíveis)
const TEXTO_ESTOQUE = 'Em estoque';

document.addEventListener('DOMContentLoaded', () => {
  // ponto de entrada geral 
  // cada página pode chamar suas próprias funções
  // aqui (ex: renderizar catálogo, montar produto.html via ?id=, etc).
  console.log('Lumina Livros — main.js carregado.');
});


// =====================================================================
// Modo escuro: botão flutuante (todas as páginas) + lembra a escolha
// O visual fica no main.css, em [data-tema="escuro"].
// =====================================================================
(function () {
  const CHAVE = 'lumina-tema';
  const raiz = document.documentElement;
  const LUA = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const SOL = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';

  let tema = null;
  try { tema = localStorage.getItem(CHAVE); } catch (e) {}
  if (!tema) tema = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro';

  // Troca a logo (clara <-> escura) em todas as imagens da marca
  function trocarLogos(temaAtual) {
    const arquivo = temaAtual === 'escuro' ? 'lumina-logo-escuro.svg' : 'lumina-logo.svg';
    document.querySelectorAll('img[src*="lumina-logo"]').forEach((img) => {
      // imagens marcadas com data-logo-fixa (prévias do manual de marca) não trocam
      if (img.hasAttribute('data-logo-fixa')) return;
      img.setAttribute('src', img.getAttribute('src').replace(/lumina-logo(-escuro)?\.svg/, arquivo));
    });
  }

  // aplica o tema já na leitura do script, antes do DOM terminar (evita piscar)
  raiz.setAttribute('data-tema', tema);

  document.addEventListener('DOMContentLoaded', () => {
    // botão flutuante, fixo no canto da tela: acessível sem precisar rolar até o rodapé
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'botao-tema';
    document.body.appendChild(botao);

    const aplicar = (novo) => {
      tema = novo;
      raiz.setAttribute('data-tema', tema);
      botao.innerHTML = tema === 'escuro' ? SOL : LUA;
      botao.setAttribute('aria-label', tema === 'escuro' ? 'Ativar modo claro' : 'Ativar modo escuro');
      botao.title = tema === 'escuro' ? 'Modo claro' : 'Modo escuro';
      botao.setAttribute('aria-pressed', tema === 'escuro');
      trocarLogos(tema);
      try { localStorage.setItem(CHAVE, tema); } catch (e) {}
    };

    botao.addEventListener('click', () => aplicar(tema === 'escuro' ? 'claro' : 'escuro'));
    aplicar(tema);
  });
})();



// =====================================================================
// Pesquisa no cabeçalho (todas as páginas).
// Envia para pesquisar.html?q=... ; lá, a lista filtra enquanto se digita.
// =====================================================================
document.addEventListener('DOMContentLoaded', () => {
  const cabecalho = document.querySelector('.cabecalho');
  const nav = cabecalho && cabecalho.querySelector('nav');
  if (!cabecalho || !nav) return;

  // as páginas dentro de /paginas-produtos usam "../" nos links
  const prefixo = document.querySelector('.logo')?.getAttribute('href').startsWith('../') ? '../' : '';
  const naPesquisa = /pesquisar\.html$/.test(window.location.pathname);
  const termoInicial = new URLSearchParams(window.location.search).get('q') || '';

  const form = document.createElement('form');
  form.className = 'busca-cabecalho';
  form.setAttribute('role', 'search');
  form.action = prefixo + 'pesquisar.html';
  form.method = 'get';
  form.innerHTML = `
    <label for="busca-cabecalho-campo" class="busca-rotulo">Pesquisar livros</label>
    <svg class="busca-icone" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    <input type="search" id="busca-cabecalho-campo" name="q" placeholder="Buscar livro, autor ou gênero" autocomplete="off" list="busca-cabecalho-sugestoes">
    <datalist id="busca-cabecalho-sugestoes"></datalist>
    <button type="submit" class="busca-botao" aria-label="Pesquisar">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
    </button>`;
  cabecalho.insertBefore(form, nav);

  const campo = form.querySelector('input');
  campo.value = termoInicial;

  // sugestões de títulos (só nas páginas que carregam produtos-dados.js)
  if (typeof produtos !== 'undefined') {
    form.querySelector('datalist').innerHTML = produtos
      .filter((p) => p.preco != null)
      .map((p) => `<option value="${p.titulo.replace(/"/g, '&quot;')}"></option>`)
      .join('');
  }

  // Na página de resultados, o campo do cabeçalho é o campo de busca da página
  const campoDaPagina = document.querySelector('#campo-busca');
  if (naPesquisa && campoDaPagina) {
    document.body.classList.add('busca-no-cabecalho');
    campo.addEventListener('input', () => {
      campoDaPagina.value = campo.value;
      campoDaPagina.dispatchEvent(new Event('input'));
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    if (!termoInicial) campo.focus();
  }
});
