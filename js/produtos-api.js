// Carregador compartilhado: uma consulta por página, sem base estática.
const raizLumina = new URL('../', document.currentScript.src);
let produtos = [];
let consultaProdutos;
function carregarProdutos() {
  if (!consultaProdutos) {
    consultaProdutos = fetch(new URL('api/produtos.php', raizLumina))
      .then(resposta => {
        if (!resposta.ok) throw new Error('Falha na API: ' + resposta.status);
        return resposta.json();
      }).then(dados => {
        if (!Array.isArray(dados)) throw new Error('Resposta inválida da API');
        produtos = dados.map(p => ({ ...p,
          id: Number(p.id),
          preco: p.preco == null || p.preco === '' || !Number.isFinite(Number(p.preco)) ? null : Number(p.preco),
          estoque: Number(p.estoque),
          imagem: p.imagem_id ? new URL('api/imagem.php?id=' + encodeURIComponent(p.imagem_id), raizLumina).href : '',
          descricaoCurta: p.descricao,
          resenhaCompleta: p.resenha_completa,
          tipoCapa: p.tipo_capa,
          isbn: p.isbn13 || p.isbn10
        }));
        return produtos;
      }).catch(erro => { consultaProdutos = undefined; throw erro; });
  }
  return consultaProdutos;
}
async function prepararProdutos() {
  try { await carregarProdutos(); return true; }
  catch (erro) {
    console.error(erro);
    if (!document.querySelector('#erro-produtos-api')) {
      const aviso = document.createElement('p');
      aviso.id = 'erro-produtos-api';
      aviso.setAttribute('role', 'alert');
      aviso.textContent = 'Não foi possível carregar os produtos. Confira o Apache e o MySQL e atualize a página.';
      document.querySelector('main')?.prepend(aviso);
    }
    return false;
  }
}
