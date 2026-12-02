
const CHAVE_CARRINHO = 'lumina_carrinho';


function obterCarrinho() {
    return JSON.parse(localStorage.getItem(CHAVE_CARRINHO)) || [];
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
    atualizarContadorHeader();
}


function adicionarAoCarrinho(id, titulo, preco, imagem) {
    const carrinho = obterCarrinho();
    const idNum = Number(id);
    const itemExistente = carrinho.find(item => Number(item.id) === idNum);

    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        carrinho.push({
            id: idNum,
            titulo: titulo,
            preco: parseFloat(preco),
            imagem: imagem,
            quantidade: 1
        });
    }

    salvarCarrinho(carrinho);
    mostrarAvisoCarrinho('Produto adicionado ao carrinho!');
}


function alterarQuantidade(id, delta) {
    let carrinho = obterCarrinho();
    const idNum = Number(id);
    const item = carrinho.find(i => Number(i.id) === idNum);

    if (item) {
        item.quantidade += delta;
        if (item.quantidade <= 0) {
            carrinho = carrinho.filter(i => Number(i.id) !== idNum);
        }
        salvarCarrinho(carrinho);
        renderizarPaginaCarrinho();
    }
}


function removerDoCarrinho(id) {
    const idNum = Number(id);
    const carrinho = obterCarrinho().filter(i => Number(i.id) !== idNum);
    salvarCarrinho(carrinho);
    renderizarPaginaCarrinho();
}


function atualizarContadorHeader() {
    const contador = document.getElementById('contador-carrinho');
    if (contador) {
        const totalItens = obterCarrinho().reduce((acc, item) => acc + item.quantidade, 0);
        contador.textContent = totalItens;
    }
}


function renderizarPaginaCarrinho() {
    const containerItens = document.getElementById('lista-carrinho');
    const subtotalEl = document.getElementById('carrinho-subtotal');
    if (!containerItens) return; 

    const carrinho = obterCarrinho();

    if (carrinho.length === 0) {
        containerItens.innerHTML = '<p>Seu carrinho está vazio. <a href="catalogo.php">Explorar catálogo</a></p>';
        if (subtotalEl) subtotalEl.textContent = 'R$ 0,00';
        return;
    }

    let html = '';
    let subtotal = 0;

    carrinho.forEach(item => {
        const totalItem = item.preco * item.quantidade;
        subtotal += totalItem;

        html += `
            <div class="item-carrinho" style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #ddd; padding:12px 0;">
                <div>
                    <strong>${item.titulo}</strong><br>
                    <small>Unitário: R$ ${item.preco.toFixed(2).replace('.', ',')}</small>
                </div>
                <div>
                    <button type="button" onclick="alterarQuantidade(${item.id}, -1)">-</button>
                    <span style="margin: 0 8px;">${item.quantidade}</span>
                    <button type="button" onclick="alterarQuantidade(${item.id}, 1)">+</button>
                </div>
                <div>
                    <strong>R$ ${totalItem.toFixed(2).replace('.', ',')}</strong>
                    <button type="button" onclick="removerDoCarrinho(${item.id})" style="margin-left:10px; color:red;">Remover</button>
                </div>
            </div>
        `;
    });

    containerItens.innerHTML = html;
    if (subtotalEl) {
        subtotalEl.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    }
}


function mostrarAvisoCarrinho(mensagem) {
    const toast = document.createElement('div');
    toast.textContent = mensagem;
    toast.style.cssText = 'position:fixed; bottom:20px; right:20px; background:#0F172A; color:#FFF; padding:12px 20px; border-radius:6px; z-index:9999;';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);
}


document.addEventListener('DOMContentLoaded', () => {
    atualizarContadorHeader();
    renderizarPaginaCarrinho();
});