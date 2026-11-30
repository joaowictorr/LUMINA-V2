
function formatarData(dataISO) {
  if (!dataISO) return '';
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function preencherCelula(id, valor) {
  const celula = document.querySelector('#' + id);
  if (!celula) return;

  celula.textContent =
    valor === undefined || valor === null || valor === ''
      ? '—'
      : valor;
}

function preencherLinha(posicao, rotulo, valor) {
  preencherCelula('rot-' + posicao, rotulo);
  preencherCelula('tab-' + posicao, valor);
}

document.addEventListener('DOMContentLoaded', async () => {

  // 1. Buscar produtos pela API
  let produtos;

  try {
    produtos = await carregarProdutos();

  } catch (erro) {
    const areaDados = document.querySelector('#dados-produto');

    if (areaDados) {
      areaDados.innerHTML =
        '<h1>Não foi possível carregar o produto.</h1>';
    }

    console.error(erro);
    return;
  }

  // 2. Identificar produto pela URL
  const parametros = new URLSearchParams(window.location.search);
  const idProduto = Number(parametros.get('id'));

  const produto = produtos.find(
    (item) => Number(item.id) === idProduto
  );

  if (!produto) {
    const areaDados = document.querySelector('#dados-produto');

    if (areaDados) {
      areaDados.innerHTML =
        '<h1>Produto não encontrado</h1><p>Verifique o link acessado.</p>';
    }

    return;
  }

  // 3. Compatibilidade com os nomes antigos do JavaScript
  produto.descricaoCurta = produto.descricao;
  produto.resenhaCompleta = produto.resenha_completa;
  produto.tipoCapa = produto.tipo_capa;
  produto.isbn = produto.isbn13 || produto.isbn10;

  // 4. Dados básicos
  const elTitulo = document.querySelector('#titulo-produto');
  if (elTitulo) elTitulo.textContent = produto.titulo;

  const elAutor = document.querySelector('#autor-produto');
  if (elAutor) elAutor.textContent = produto.autor || '';

  const elPreco = document.querySelector('#preco-produto');

  if (elPreco) {
    elPreco.textContent = produto.preco
      ? 'R$ ' + Number(produto.preco).toFixed(2).replace('.', ',')
      : 'Consultar valor';
  }

  // 5. Condições de pagamento
  const elParcelas = document.querySelector('#parcelas-produto');
  const elPix = document.querySelector('#pix-produto');

  if (Number(produto.preco) > 0) {
    const pagamento = calcularPagamento(Number(produto.preco));

    if (elParcelas) {
      elParcelas.textContent = pagamento.parcelas > 1
        ? 'em até ' + pagamento.parcelas + 'x de ' +
          formatarPreco(pagamento.valorParcela) +
          ' sem juros no cartão de crédito'
        : 'à vista no cartão de crédito';
    }

    if (elPix) {
      elPix.textContent =
        'ou ' + formatarPreco(pagamento.valorPix) + ' no PIX';
    }

  } else {
    const areaPagamento = document.querySelector('#pagamento-produto');
    if (areaPagamento) areaPagamento.hidden = true;
  }

  // 6. Imagem principal
  const elImagem = document.querySelector('#imagem-produto');

  if (elImagem) {
    elImagem.src = produto.imagem_id
      ? `../api/imagem.php?id=${produto.imagem_id}`
      : '';

    elImagem.alt = 'Capa do livro ' + produto.titulo;
  }

  // 7. Descrição
  const elDescricao = document.querySelector('#descricao-produto');

  if (elDescricao) {
    elDescricao.textContent = produto.descricaoCurta || '';
  }

  document.title = produto.titulo + ' | Lumina Livros';

  // 8. Detalhes do produto
  const elListaDetalhes =
    document.querySelector('#lista-detalhes-produto');

  if (elListaDetalhes) {
    const detalhes = [
      ['Gênero', produto.genero],
      ['Editora', produto.editora],
      ['Edição', produto.edicao],
      ['Número de páginas', produto.paginas],
      ['Data de publicação', formatarData(produto.publicacao)],
      ['Dimensões', produto.dimensoes],
      ['ISBN', produto.isbn],
    ];

    elListaDetalhes.innerHTML = detalhes
      .filter(([_, valor]) =>
        valor !== undefined && valor !== null && valor !== ''
      )
      .map(([rotulo, valor]) =>
        `<li><strong>${rotulo}:</strong> ${valor}</li>`
      )
      .join('');
  }

  // 9. Ficha técnica
  preencherCelula('tab-titulo', produto.titulo);
  preencherCelula('tab-autor', produto.autor);
  preencherCelula('tab-descricao', produto.descricaoCurta);

  const precoTexto = Number(produto.preco) > 0
    ? 'R$ ' + Number(produto.preco).toFixed(2).replace('.', ',')
    : 'Consultar valor';

  if (produto.categoria === 'Livro') {
    preencherLinha('5a', 'Idioma', produto.idioma);
    preencherLinha('5b', 'Tipo de capa', produto.tipoCapa);
    preencherLinha('6a', 'Editora', produto.editora);
    preencherLinha('6b', 'Edição', produto.edicao);
    preencherLinha('7a', 'Páginas', produto.paginas);
    preencherLinha('7b', 'Dimensões', produto.dimensoes);
    preencherLinha('8a', 'ISBN', produto.isbn);
    preencherLinha('8b', 'Publicação', formatarData(produto.publicacao));
    preencherLinha('9a', 'Preço', precoTexto);
    preencherLinha('9b', 'Gênero', produto.genero);
    preencherLinha('11', 'Parte da série', produto.serie);
  } else {
    preencherLinha('5a', 'Idioma', produto.idioma);
    preencherLinha('5b', 'Categoria', produto.categoria);
    preencherLinha('6a', 'Editora', produto.editora);
    preencherLinha('6b', 'Edição', produto.edicao);
    preencherLinha('7a', 'Páginas', produto.paginas);
    preencherLinha('7b', 'Dimensões', produto.dimensoes);
    preencherLinha('8a', 'ISBN', produto.isbn);
    preencherLinha('8b', 'Publicação', formatarData(produto.publicacao));
    preencherLinha('9a', 'Preço', precoTexto);
    preencherLinha('9b', 'Gênero', produto.genero);
    preencherLinha('11', 'Parte da série', produto.serie);
  }

  const seloGenero =
    document.getElementById('genero-produto');

  if (seloGenero) {
    ['5b', '8b', '9b'].forEach((posicao) => {
      const rotulo =
        document.getElementById('rot-' + posicao);

      const dado =
        document.getElementById('tab-' + posicao);

      if (!rotulo || !dado) return;
      if (rotulo.textContent.trim() !== 'Gênero') return;

      const texto = dado.textContent.trim();

      if (texto && texto !== '—') {
        seloGenero.textContent = texto;
        seloGenero.hidden = false;
      }
    });
  }

  // Faixa de especificações
  const faixa = document.getElementById('faixa-specs');

  if (!faixa) return;

  faixa.innerHTML = '';

  const icones = {
    editora:
      '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z"/><path d="M8 7h8M8 11h6"/>',

    isbn:
      '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',

    paginas:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',

    publicacao:
      '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',

    dimensoes:
      '<path d="M21.3 8.7 8.7 21.3a1 1 0 0 1-1.4 0L2.7 16.7a1 1 0 0 1 0-1.4L15.3 2.7a1 1 0 0 1 1.4 0l4.6 4.6a1 1 0 0 1 0 1.4z"/><path d="m7.5 10.5 2 2M10.5 7.5l2 2M13.5 4.5l2 2"/>',

    idioma:
      '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',

    padrao:
      '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L2 12V2h10l8.6 8.6a2 2 0 0 1 0 2.8z"/><circle cx="7" cy="7" r="1"/>'
  };

  const escolherIcone = (rotulo) => {
    const r = rotulo.toLowerCase();

    const chave =
      r.includes('editora') ? 'editora' :
      r.includes('isbn') ? 'isbn' :
      r.includes('idioma') ? 'idioma' :
      r.includes('página') ? 'paginas' :
      r.includes('publica') ? 'publicacao' :
      r.includes('dimens') ? 'dimensoes' :
      'padrao';

    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      icones[chave] +
      '</svg>';
  };

  ['6a', '7a', '5a', '8b', '7b'].forEach((posicao) => {
    const rotulo =
      document.getElementById('rot-' + posicao);

    const dado =
      document.getElementById('tab-' + posicao);

    if (!rotulo || !dado) return;

    const texto = dado.textContent.trim();

    if (!texto || texto === '—') return;

    const item = document.createElement('div');
    item.className = 'lp-spec';

    item.innerHTML =
      escolherIcone(rotulo.textContent) +
      '<span class="rotulo"></span><span class="valor"></span>';

    item.querySelector('.rotulo').textContent =
      rotulo.textContent.trim();

    item.querySelector('.valor').textContent = texto;

    faixa.appendChild(item);
  });

  faixa.hidden = faixa.children.length === 0;

  // 10. Favoritos
  const botaoFavoritar =
    document.querySelector('#botao-favoritar');

  if (botaoFavoritar && typeof Favoritos !== 'undefined') {
    const rotuloFav =
      botaoFavoritar.querySelector('#rotulo-favoritar');

    const iconeFav = botaoFavoritar.querySelector('svg');

    const pintarFavorito = () => {
      const favoritado = Favoritos.tem(produto.id);

      botaoFavoritar.classList.toggle('favoritado', favoritado);

      if (rotuloFav) {
        rotuloFav.textContent =
          favoritado ? 'Favoritado' : 'Favoritar';
      }

      if (iconeFav) {
        iconeFav.setAttribute(
          'fill',
          favoritado ? 'currentColor' : 'none'
        );
      }

      botaoFavoritar.setAttribute('aria-pressed', favoritado);
    };

    botaoFavoritar.addEventListener('click', () => {
      Favoritos.alternar(produto.id);
    });

    document.addEventListener('favoritos:mudou', pintarFavorito);

    pintarFavorito();
  }

  // 11. Carrinho
  const botaoCarrinho =
    document.querySelector('#botao-carrinho');

  if (botaoCarrinho) {
    const textoOriginal = botaoCarrinho.textContent;

    botaoCarrinho.addEventListener('click', () => {
      if (produto.preco == null) {
        botaoCarrinho.textContent = 'Consultar valor';

        setTimeout(() => {
          botaoCarrinho.textContent = textoOriginal;
        }, 2000);

        return;
      }

      const qtdEscolhida =
        parseInt(
          document.getElementById('qtd-valor')?.textContent,
          10
        ) || 1;

      Carrinho.adicionar(produto.id, qtdEscolhida);

      botaoCarrinho.textContent = '✔ Adicionado';
      botaoCarrinho.classList.add('adicionado');

      setTimeout(() => {
        botaoCarrinho.textContent = textoOriginal;
        botaoCarrinho.classList.remove('adicionado');
      }, 2000);
    });
  }

  // 12. Resenha completa
  const elTextoResenha =
    document.querySelector('#texto-resenha-completa');

  if (elTextoResenha) {
    if (
      produto.categoria === 'Papelaria' ||
      !produto.resenhaCompleta
    ) {
      elTextoResenha.innerHTML =
        '<p>Este produto não possui uma resenha cadastrada.</p>';
    } else {
      elTextoResenha.innerHTML = produto.resenhaCompleta;
    }
  }

  // 13. Recomendações
  const elGradeRec =
    document.querySelector('#grade-recomendacoes');

  const elSecaoRec =
    document.querySelector('#recomendacoes');

  if (elGradeRec && elSecaoRec) {
    const MAX_RECOMENDACOES = 5;

    const recomendados = produtos
      .filter((outro) =>
        outro.id !== produto.id &&
        outro.categoria === produto.categoria
      )
      .map((outro) => {
        const mesmaSaga =
          Boolean(produto.serie) &&
          outro.serie === produto.serie;

        const mesmoGenero =
          Boolean(produto.genero) &&
          outro.genero === produto.genero;

        const mesmoAutor =
          Boolean(produto.autor) &&
          outro.autor === produto.autor;

        const pontos =
          (mesmaSaga ? 100 : 0) +
          (mesmoAutor ? 20 : 0) +
          (mesmoGenero ? 10 : 0);

        const etiqueta = mesmaSaga
          ? 'Mesma saga'
          : mesmoAutor
            ? 'Mesmo autor'
            : 'Mesmo gênero';

        return {
          produto: outro,
          pontos,
          etiqueta
        };
      })
      .filter((item) => item.pontos > 0)
      .sort((a, b) =>
        b.pontos - a.pontos ||
        a.produto.id - b.produto.id
      )
      .slice(0, MAX_RECOMENDACOES);

    if (recomendados.length > 0) {
      recomendados.forEach((item) => {
        const outro = item.produto;

        const link = document.createElement('a');
        link.className = 'lp-rec-card';
        link.href = 'produto.html?id=' + outro.id;

        const capa = document.createElement('div');
        capa.className = 'lp-rec-capa';

        const img = document.createElement('img');

        img.src = outro.imagem_id
          ? `../api/imagem.php?id=${outro.imagem_id}`
          : '';

        img.alt = 'Capa de ' + outro.titulo;
        img.loading = 'lazy';

        capa.appendChild(img);

        const tag = document.createElement('span');
        tag.className = 'lp-rec-tag';
        tag.textContent = item.etiqueta;

        const titulo = document.createElement('h3');
        titulo.className = 'lp-rec-titulo';
        titulo.textContent = outro.titulo;

        const autor = document.createElement('p');
        autor.className = 'lp-rec-autor';
        autor.textContent = outro.autor || '';

        link.append(capa, tag, titulo, autor);

        if (Number(outro.estoque) > 0) {
          const estoque = document.createElement('p');
          estoque.className = 'lp-rec-estoque';
          estoque.textContent = TEXTO_ESTOQUE;
          link.append(estoque);
        }

        if (Number(outro.preco) > 0) {
          const pagamento =
            calcularPagamento(Number(outro.preco));

          const preco = document.createElement('p');
          preco.className = 'lp-rec-preco';
          preco.textContent = formatarPreco(Number(outro.preco));

          const pix = document.createElement('p');
          pix.className = 'lp-rec-pix';
          pix.textContent =
            'ou ' + formatarPreco(pagamento.valorPix) + ' no PIX';

          const parcelas = document.createElement('p');
          parcelas.className = 'lp-rec-parcelas';
          parcelas.textContent =
            textoParcelamento(Number(outro.preco));

          link.append(preco, pix, parcelas);
        }

        const botao = document.createElement('span');
        botao.className = 'lp-rec-botao';
        botao.textContent = 'Ver produto';

        link.appendChild(botao);
        elGradeRec.appendChild(link);
      });

      elSecaoRec.hidden = false;
    }
  }

});

// =====================================================================
// Layout da página: abas, quantidade, visualizações e especificações
// =====================================================================

document.addEventListener('DOMContentLoaded', () => {

  if (window.layoutProdutoIniciado) return;
  window.layoutProdutoIniciado = true;

  // Abas
  const abas = Array.from(
    document.querySelectorAll('.lp-aba')
  );

  const ativarAba = (aba) => {
    abas.forEach((a) => {
      const ativa = a === aba;

      a.setAttribute('aria-selected', ativa ? 'true' : 'false');
      a.tabIndex = ativa ? 0 : -1;

      const painel = document.getElementById(
        a.getAttribute('aria-controls')
      );

      if (painel) painel.hidden = !ativa;
    });
  };

  abas.forEach((aba, i) => {
    aba.addEventListener('click', () => ativarAba(aba));

    aba.addEventListener('keydown', (e) => {
      const passo =
        e.key === 'ArrowRight' ? 1 :
        e.key === 'ArrowLeft' ? -1 : 0;

      if (!passo) return;

      const proxima =
        abas[(i + passo + abas.length) % abas.length];

      ativarAba(proxima);
      proxima.focus();
    });
  });

  // Quantidade
  const qtd = document.getElementById('qtd-valor');
  const menos = document.getElementById('qtd-menos');
  const mais = document.getElementById('qtd-mais');

  if (qtd && menos && mais) {
    menos.addEventListener('click', () => {
      qtd.textContent = Math.max(
        1,
        parseInt(qtd.textContent, 10) - 1
      );
    });

    mais.addEventListener('click', () => {
      qtd.textContent = Math.min(
        99,
        parseInt(qtd.textContent, 10) + 1
      );
    });
  }

  // Botão redondo do carrinho
  const iconeCarrinho =
    document.getElementById('botao-carrinho-icone');

  const botaoComprar =
    document.getElementById('botao-carrinho');

  if (iconeCarrinho && botaoComprar) {
    iconeCarrinho.addEventListener('click', () => {
      botaoComprar.click();
    });
  }

  // Visualizações
  const elVisualizacoes =
    document.getElementById('visualizacoes');

  const elTitulo =
    document.getElementById('titulo-produto');

  if (elVisualizacoes && elTitulo) {
    let soma = 0;

    for (const letra of elTitulo.textContent) {
      soma += letra.charCodeAt(0);
    }

    elVisualizacoes.textContent = 80 + (soma % 320);
  }

  // Selo do gênero
  
});
