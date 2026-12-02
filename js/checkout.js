
const CUPONS_VALIDOS = {
    'LUMINA10': 0.10, 
    'BEMVINDO15': 0.15 
};

let descontoAtual = 0;
let cupomAplicado = null;
let valorFrete = 0;

function calcularSubtotal() {
    const carrinho = obterCarrinho();
    return carrinho.reduce((total, item) => total + (item.preco * item.quantidade), 0);
}


function aplicarCupom(codigo) {
    const code = codigo.trim().toUpperCase();
    if (CUPONS_VALIDOS[code]) {
        descontoAtual = CUPONS_VALIDOS[code];
        cupomAplicado = code;
        atualizarResumoFinanceiro();
        return true;
    }
    alert('Cupom inválido.');
    return false;
}


function calcularFrete(cep) {
    const subtotal = calcularSubtotal();
    const cepLimpo = cep.replace(/\D/g, '');

    if (cepLimpo.length !== 8) {
        alert('Digite um CEP válido com 8 números.');
        return;
    }

    if (subtotal >= 150.00) {
        valorFrete = 0;
    } else {
        
        const regiao = parseInt(cepLimpo[0]);
        valorFrete = (regiao === 7) ? 12.00 : 22.50; 
    }
    atualizarResumoFinanceiro();
}


function atualizarResumoFinanceiro() {
    const subtotal = calcularSubtotal();
    const valorDesconto = subtotal * descontoAtual;
    const totalFinal = Math.max(0, subtotal - valorDesconto + valorFrete);

    
    if (document.getElementById('resumo-subtotal'))
        document.getElementById('resumo-subtotal').textContent = `R$ ${subtotal.toFixed(2)}`;
    if (document.getElementById('resumo-desconto'))
        document.getElementById('resumo-desconto').textContent = `- R$ ${valorDesconto.toFixed(2)}`;
    if (document.getElementById('resumo-frete'))
        document.getElementById('resumo-frete').textContent = valorFrete === 0 ? 'Grátis' : `R$ ${valorFrete.toFixed(2)}`;
    if (document.getElementById('resumo-total'))
        document.getElementById('resumo-total').textContent = `R$ ${totalFinal.toFixed(2)}`;

    
    const selectParcelas = document.getElementById('select-parcelas');
    if (selectParcelas) {
        selectParcelas.innerHTML = '';
        for (let i = 1; i <= 6; i++) {
            const valorParcela = (totalFinal / i).toFixed(2);
            selectParcelas.innerHTML += `<option value="${i}">${i}x de R$ ${valorParcela} sem juros</option>`;
        }
    }
}


async function finalizarCompra(cepInput) {
    const carrinho = obterCarrinho();
    if (carrinho.length === 0) {
        alert('Seu carrinho está vazio.');
        return;
    }

    
    const payload = {
        itens: carrinho.map(item => ({ id: item.id, quantidade: item.quantidade })),
        cupom: cupomAplicado,
        cep: cepInput
    };

    try {
        const resposta = await fetch('api/finalizar-pedido.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const dados = await resposta.json();

        if (dados.sucesso) {
            localStorage.removeItem(CHAVE_CARRINHO);
            alert('Pedido realizado com sucesso!');
            window.location.href = 'meus-pedidos.php';
        } else {
            alert('Erro ao finalizar pedido: ' + (dados.mensagem || 'Tente novamente.'));
        }
    } catch (erro) {
        console.error('Erro na requisição:', erro);
        alert('Erro de comunicação com o servidor.');
    }
}