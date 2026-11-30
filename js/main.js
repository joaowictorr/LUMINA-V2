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


// =====================================================================
// Favoritos: lista de ids guardada no navegador (localStorage).
// Usada pelo botão "Favoritar" do produto, pelos corações dos cards,
// pela página favoritos.html e pelo contador do cabeçalho.
// =====================================================================
const Favoritos = (function () {
  const CHAVE = 'lumina-favoritos';

  function obter() {
    try {
      const lista = JSON.parse(localStorage.getItem(CHAVE));
      return Array.isArray(lista) ? lista : [];
    } catch (e) { return []; }
  }
  function salvar(lista) {
    try { localStorage.setItem(CHAVE, JSON.stringify(lista)); } catch (e) {}
    atualizarContador();
    document.dispatchEvent(new CustomEvent('favoritos:mudou'));
  }
  function tem(id) { return obter().includes(Number(id)); }
  function alternar(id) {
    id = Number(id);
    const lista = obter();
    const novaLista = lista.includes(id) ? lista.filter((x) => x !== id) : [...lista, id];
    salvar(novaLista);
    return novaLista.includes(id);
  }
  function atualizarContador() {
    const total = obter().length;
    document.querySelectorAll('.contador-favoritos').forEach((el) => {
      el.textContent = total;
      el.hidden = total === 0;
    });
    document.querySelectorAll('.link-favoritos').forEach((a) => {
      a.setAttribute('aria-label', total ? `Favoritos, ${total} ${total === 1 ? 'livro' : 'livros'}` : 'Favoritos');
    });
  }

  return { obter, tem, alternar, atualizarContador };
})();

// Cabeçalho (todas as páginas): faixa de avisos no topo e ícone do carrinho na barra principal
document.addEventListener('DOMContentLoaded', () => {
  const cabecalho = document.querySelector('.cabecalho');
  if (!cabecalho) return;

  // as páginas dentro de /paginas-produtos usam "../" nos links
  const prefixo = document.querySelector('.logo')?.getAttribute('href').startsWith('../') ? '../' : '';
  const naPaginaCarrinho = /carrinho\.html$/.test(window.location.pathname);

  // faixa fina acima do cabeçalho (só informações reais do site)
  const faixa = document.createElement('div');
  faixa.className = 'faixa-topo';
  faixa.innerHTML = `
    <span>25 filiais em 4 estados</span>
    <span>5% de desconto no PIX · parcele em até ${MAX_PARCELAS}x no cartão</span>`;
  document.body.insertBefore(faixa, cabecalho);

  // grupo de ações à direita: entrar, favoritos e carrinho
  const acoes = document.createElement('div');
  acoes.className = 'cabecalho-acoes';

  // login: o botão já existe, mas o sistema de login será implementado depois
  const entrar = document.createElement('button');
  entrar.type = 'button';
  entrar.className = 'botao-entrar';
  entrar.innerHTML = `
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>
    <span class="entrar-texto"><small>Olá, faça seu login</small><strong>Entrar</strong></span>`;
  acoes.appendChild(entrar);

  const dialogoLogin = document.createElement('dialog');
  dialogoLogin.className = 'pedido-dialogo';
  dialogoLogin.setAttribute('aria-labelledby', 'titulo-login');
  dialogoLogin.innerHTML = `
    <h2 id="titulo-login">Entrar na Lumina</h2>
    <p>O login e o cadastro ainda estão em desenvolvimento e ficarão disponíveis em uma próxima versão do site.</p>
    <button type="button" class="botao">Entendi</button>`;
  document.body.appendChild(dialogoLogin);
  entrar.addEventListener('click', () => dialogoLogin.showModal());
  dialogoLogin.querySelector('button').addEventListener('click', () => dialogoLogin.close());
  dialogoLogin.addEventListener('click', (e) => { if (e.target === dialogoLogin) dialogoLogin.close(); });

  // favoritos, com contador
  const naPaginaFavoritos = /favoritos\.html$/.test(window.location.pathname);
  const favoritos = document.createElement('a');
  favoritos.href = prefixo + 'favoritos.html';
  favoritos.className = 'link-favoritos' + (naPaginaFavoritos ? ' ativo' : '');
  if (naPaginaFavoritos) favoritos.setAttribute('aria-current', 'page');
  favoritos.innerHTML = `
    <span class="carrinho-icone">
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>
      <span class="contador-favoritos" hidden>0</span>
    </span>
    <span class="visualmente-oculto">Favoritos</span>`;
  acoes.appendChild(favoritos);

  // carrinho, com contador
  const link = document.createElement('a');
  link.href = prefixo + 'carrinho.html';
  link.className = 'link-carrinho' + (naPaginaCarrinho ? ' ativo' : '');
  if (naPaginaCarrinho) link.setAttribute('aria-current', 'page');
  link.innerHTML = `
    <span class="carrinho-icone">
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
      <span class="contador-carrinho" hidden>0</span>
    </span>
    <span class="carrinho-texto">Carrinho</span>`;
  acoes.appendChild(link);

  cabecalho.appendChild(acoes);
  Carrinho.atualizarContador();
  Favoritos.atualizarContador();
});

// Coração em cada card de livro (home, catálogo, pesquisa, favoritos...).
// Os cards são montados por outros scripts, então observamos a página.
(function () {
  const CORACAO = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/></svg>';

  function pintar(botao) {
    const ativo = Favoritos.tem(botao.dataset.id);
    botao.setAttribute('aria-pressed', ativo);
    botao.setAttribute('aria-label', (ativo ? 'Remover dos favoritos: ' : 'Favoritar: ') + botao.dataset.titulo);
  }

  function decorarCards() {
    document.querySelectorAll('.card-lancamento:not([data-favorito])').forEach((card) => {
      const link = card.querySelector('a[href*="produto.html?id="]');
      if (!link) return;
      card.dataset.favorito = '1';
      const botao = document.createElement('button');
      botao.type = 'button';
      botao.className = 'botao-favorito-card';
      botao.dataset.id = new URL(link.href, window.location.href).searchParams.get('id');
      botao.dataset.titulo = card.querySelector('h3')?.textContent.trim() || 'livro';
      botao.innerHTML = CORACAO;
      pintar(botao);
      botao.addEventListener('click', () => Favoritos.alternar(botao.dataset.id));
      card.appendChild(botao);
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    decorarCards();
    new MutationObserver(decorarCards).observe(document.body, { childList: true, subtree: true });
  });
  document.addEventListener('favoritos:mudou', () =>
    document.querySelectorAll('.botao-favorito-card').forEach(pintar));
})();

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

  // Sugestões da API, sem bloquear o cabeçalho.
  carregarProdutos().then(lista => {
    const datalist = form.querySelector('datalist');
    datalist.replaceChildren(...lista.filter(p => p.preco != null).map(p => {
      const option = document.createElement('option');
      option.value = p.titulo;
      return option;
    }));
  }).catch(console.error);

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
