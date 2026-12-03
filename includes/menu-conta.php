<?php
// Cabeçalho da área da conta: quem está logado, abas e último pedido.
$consulta = $pdo->prepare('SELECT nome, email FROM usuarios WHERE id = ?');
$consulta->execute([$_SESSION['usuario_id']]);
$conta = $consulta->fetch();

$consulta = $pdo->prepare('SELECT COUNT(*) FROM pedidos WHERE usuario_id = ?');
$consulta->execute([$_SESSION['usuario_id']]);
$quantidadePedidos = (int) $consulta->fetchColumn();

$consulta = $pdo->prepare('SELECT id, total, criado_em FROM pedidos WHERE usuario_id = ? ORDER BY id DESC LIMIT 1');
$consulta->execute([$_SESSION['usuario_id']]);
$ultimo = $consulta->fetch();

$naPerfil = $titulo === 'Minha conta';
?>
    <div class="conta-topo">
      <span class="conta-avatar" aria-hidden="true"><?= htmlspecialchars(preg_match('/^./u', $conta['nome'], $letra) ? $letra[0] : '?') ?></span>
      <div>
        <strong><?= htmlspecialchars($conta['nome']) ?></strong>
        <span><?= htmlspecialchars($conta['email']) ?></span>
      </div>
      <a href="auth/logout.php">Sair</a>
    </div>
    <nav class="conta-abas" aria-label="Minha conta">
      <a href="perfil.php"<?= $naPerfil ? ' aria-current="page"' : '' ?>>Meus dados</a>
      <a href="meus-pedidos.php"<?= !$naPerfil ? ' aria-current="page"' : '' ?>>Meus pedidos <b><?= $quantidadePedidos ?></b></a>
    </nav>
<?php if ($naPerfil && $ultimo): ?>
    <a class="conta-ultimo" href="meus-pedidos.php">
      <span><small>Último pedido</small><strong>Nº <?= (int) $ultimo['id'] ?> · <?= date('d/m/Y', strtotime($ultimo['criado_em'])) ?></strong></span>
      <span><strong>R$ <?= number_format((float) $ultimo['total'], 2, ',', '.') ?></strong><small>Ver pedidos →</small></span>
    </a>
<?php endif; ?>
