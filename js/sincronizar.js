// =====================================================================
// Liga o carrinho, os favoritos e o endereço à conta. O localStorage continua sendo
// usado pelas páginas; este arquivo copia os dados de e para o banco.
// =====================================================================
(function () {
  const raiz = new URL('../', document.currentScript.src);
  const CARRINHO = 'lumina-carrinho';
  const FAVORITOS = 'lumina-favoritos';
  const ENDERECO = 'lumina-endereco';
  const CEP_CONTA = 'lumina-cep-conta'; // CEP informado no cadastro
  const DONO = 'lumina-dono';         // id da conta dona dos dados deste navegador
  const PENDENTE = 'lumina-pendente'; // há mudança ainda não salva no banco

  let usuario = null;       // id de quem está logado
  let pronto = false;       // só salva depois de carregar os dados da conta
  let atualizando = false;  // evita salvar enquanto a tela é atualizada
  let fila = Promise.resolve();

  function ler(chave, padrao) {
    try { return JSON.parse(localStorage.getItem(chave)) || padrao; } catch (e) { return padrao; }
  }

  function aplicar(carrinho, favoritos, endereco) {
    if (endereco) localStorage.setItem(ENDERECO, JSON.stringify(endereco));
    else localStorage.removeItem(ENDERECO);
    localStorage.setItem(CARRINHO, JSON.stringify(carrinho));
    localStorage.setItem(FAVORITOS, JSON.stringify(favoritos));
    atualizando = true;
    Carrinho.atualizarContador();
    Favoritos.atualizarContador();
    document.dispatchEvent(new CustomEvent('carrinho:mudou'));
    document.dispatchEvent(new CustomEvent('favoritos:mudou'));
    document.dispatchEvent(new CustomEvent('conta:carregada'));
    atualizando = false;
  }

  function salvarNaConta() {
    fila = fila.then(async () => {
      const corpo = JSON.stringify({ usuario, carrinho: ler(CARRINHO, {}), favoritos: ler(FAVORITOS, []), endereco: ler(ENDERECO, null) });
      const resposta = await fetch(new URL('api/dados.php', raiz), {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: corpo, keepalive: true
      });
      if (!resposta.ok) throw new Error('Falha ao salvar: ' + resposta.status);
      localStorage.removeItem(PENDENTE);
    }).catch(console.error);
  }

  function aoMudar() {
    if (atualizando || !localStorage.getItem(DONO)) return;
    localStorage.setItem(PENDENTE, '1');
    if (pronto) salvarNaConta();
  }
  document.addEventListener('carrinho:mudou', aoMudar);
  document.addEventListener('favoritos:mudou', aoMudar);
  document.addEventListener('endereco:mudou', aoMudar);

  async function iniciar() {
    const sessao = await (await fetch(new URL('api/sessao.php', raiz))).json();
    const dono = localStorage.getItem(DONO);

    // saiu da conta: limpa os dados dela deste navegador
    if (!sessao.logado) {
      if (dono) {
        localStorage.removeItem(DONO);
        localStorage.removeItem(PENDENTE);
        localStorage.removeItem(CEP_CONTA);
        aplicar({}, [], null);
      }
      return;
    }

    usuario = Number(sessao.id);
    const resposta = await fetch(new URL('api/dados.php', raiz));
    if (!resposta.ok) throw new Error('Falha ao carregar: ' + resposta.status);
    const conta = await resposta.json();
    if (conta.cep) localStorage.setItem(CEP_CONTA, conta.cep);
    else localStorage.removeItem(CEP_CONTA);

    if (!dono) {
      // acabou de entrar: soma o que foi escolhido como visitante ao que já está na conta
      const carrinho = { ...conta.carrinho };
      Object.entries(ler(CARRINHO, {})).forEach(([id, qtd]) => { carrinho[id] = (carrinho[id] || 0) + qtd; });
      const favoritos = [...new Set([...conta.favoritos, ...ler(FAVORITOS, [])])];
      localStorage.setItem(DONO, usuario);
      localStorage.setItem(PENDENTE, '1');
      aplicar(carrinho, favoritos, conta.endereco || (conta.cep ? null : ler(ENDERECO, null)));
    } else if (Number(dono) !== usuario || !localStorage.getItem(PENDENTE)) {
      // outra conta, ou nada pendente: vale o que está no banco
      localStorage.setItem(DONO, usuario);
      localStorage.removeItem(PENDENTE);
      aplicar(conta.carrinho, conta.favoritos, conta.endereco);
    }

    pronto = true;
    if (localStorage.getItem(PENDENTE)) salvarNaConta();
  }

  document.addEventListener('DOMContentLoaded', () => iniciar().catch(console.error));
})();
