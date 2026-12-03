<?php
require_once 'includes/sessao.php';
require_once 'config/conexao.php';
require_once 'includes/frete.php';

if (!isset($_SESSION['usuario_id'])) {
    header('Location: login.php');
    exit;
}

// busca só os pedidos da conta logada, com os itens de cada um
$stmt = $pdo->prepare(
    'SELECT p.id, p.total, p.desconto, p.frete, p.status, p.criado_em,
            i.quantidade, i.preco_unitario, pr.nome AS produto
     FROM pedidos p
     INNER JOIN itens_pedido i ON i.pedido_id = p.id
     INNER JOIN produtos pr ON pr.id = i.produto_id
     WHERE p.usuario_id = ?
     ORDER BY p.id DESC, i.id'
);
$stmt->execute([$_SESSION['usuario_id']]);

$pedidos = [];
foreach ($stmt->fetchAll() as $linha) {
    $pedidos[$linha['id']][] = $linha;
}

function reais($valor) {
    return 'R$ ' . number_format((float) $valor, 2, ',', '.');
}

$titulo = 'Meus pedidos';
require 'includes/topo.php';
require 'includes/menu-conta.php';
?>
<?php if (!$pedidos): ?>
    <p>Você ainda não fez nenhum pedido. <a href="catalogo.html">Ver catálogo</a></p>
<?php endif; ?>
<?php foreach ($pedidos as $numero => $itens): ?>
    <section class="pedido">
      <h2>Pedido nº <?= (int) $numero ?></h2>
      <p><?= date('d/m/Y', strtotime($itens[0]['criado_em'])) ?> · <?= htmlspecialchars($itens[0]['status']) ?></p>
      <div class="pedido-tabela">
        <table>
          <thead><tr><th>Livro</th><th>Qtd.</th><th>Preço</th><th>Subtotal</th></tr></thead>
          <tbody>
<?php foreach ($itens as $item): ?>
            <tr>
              <td><?= htmlspecialchars($item['produto']) ?></td>
              <td><?= (int) $item['quantidade'] ?></td>
              <td><?= reais($item['preco_unitario']) ?></td>
              <td><?= reais($item['preco_unitario'] * $item['quantidade']) ?></td>
            </tr>
<?php endforeach; ?>
          </tbody>
        </table>
      </div>
<?php if ($itens[0]['desconto'] > 0): ?>
      <p>Desconto PIX: − <?= reais($itens[0]['desconto']) ?></p>
<?php endif; ?>
<?php
    // identifica a região pelo valor do frete gravado
    $entrega = '';
    foreach (FRETES as $regiao => $frete) {
        if (abs($frete['valor'] - $itens[0]['frete']) < 0.001) $entrega = "$regiao, até {$frete['dias']} dias úteis";
    }
?>
<?php if ($entrega): ?>
      <p>Frete: <?= reais($itens[0]['frete']) ?> (<?= $entrega ?>)</p>
<?php endif; ?>
      <p><strong>Total: <?= reais($itens[0]['total']) ?></strong></p>
    </section>
<?php endforeach; ?>
<?php require 'includes/rodape.php'; ?>
