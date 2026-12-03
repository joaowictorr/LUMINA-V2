<?php
// Grava um pedido simulado na conta de quem está logado.
require_once __DIR__ . '/../includes/sessao.php';
require_once __DIR__ . '/../config/conexao.php';
require_once __DIR__ . '/../includes/frete.php';
header('Content-Type: application/json; charset=utf-8');

function responder($codigo, $dados) {
    http_response_code($codigo);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

if (!isset($_SESSION['usuario_id'])) responder(401, ['erro' => 'Faça login para finalizar a compra.']);
if ($_SERVER['REQUEST_METHOD'] !== 'POST') responder(405, ['erro' => 'Método não permitido.']);

$dados = json_decode(file_get_contents('php://input'), true);
$itens = $dados['itens'] ?? null;
$pagamento = $dados['pagamento'] ?? '';
if (!is_array($itens) || !$itens || !in_array($pagamento, ['pix', 'cartao'], true)) {
    responder(400, ['erro' => 'Pedido inválido.']);
}

// os preços vêm do banco, nunca do navegador
$consulta = $pdo->prepare('SELECT preco FROM produtos WHERE id = ?');
$linhas = [];
$subtotal = 0;
foreach ($itens as $produtoId => $quantidade) {
    $quantidade = (int) $quantidade;
    $consulta->execute([(int) $produtoId]);
    $preco = $consulta->fetchColumn();
    if ($preco === false || $quantidade < 1 || $quantidade > 999) {
        responder(400, ['erro' => 'Há um item inválido no carrinho.']);
    }
    $linhas[] = [(int) $produtoId, $quantidade, $preco];
    $subtotal += $preco * $quantidade;
}
$desconto = $pagamento === 'pix' ? round($subtotal * 0.05, 2) : 0;
$frete = freteDaUf($dados['uf'] ?? '');
if (!$frete) responder(400, ['erro' => 'Informe a UF de entrega.']);
$total = round($subtotal - $desconto + $frete['valor'], 2);

try {
    // transação: grava o pedido e todos os itens, ou nada
    $pdo->beginTransaction();

    $stmt = $pdo->prepare('INSERT INTO pedidos (usuario_id, subtotal, desconto, frete, total, status) VALUES (?, ?, ?, ?, ?, ?)');
    $stmt->execute([$_SESSION['usuario_id'], $subtotal, $desconto, $frete['valor'], $total, 'Simulado']);
    $pedidoId = (int) $pdo->lastInsertId();

    $stmt = $pdo->prepare('INSERT INTO itens_pedido (pedido_id, produto_id, quantidade, preco_unitario) VALUES (?, ?, ?, ?)');
    foreach ($linhas as $linha) {
        $stmt->execute(array_merge([$pedidoId], $linha));
    }

    $pdo->commit();
} catch (PDOException $e) {
    $pdo->rollBack();
    responder(500, ['erro' => 'Não foi possível registrar o pedido.']);
}

responder(200, ['sucesso' => true, 'pedido' => $pedidoId]);
