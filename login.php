<?php
require_once 'includes/sessao.php';
if (isset($_SESSION['usuario_id'])) {
    header('Location: perfil.php');
    exit;
}
$aviso = '';
if (($_GET['erro'] ?? '') === 'credenciais_invalidas') $aviso = 'E-mail ou senha incorretos.';
if (($_GET['sucesso'] ?? '') === 'cadastrado') $aviso = 'Cadastro realizado! Faça seu login.';
if (($_GET['sucesso'] ?? '') === 'excluido') $aviso = 'Sua conta foi excluída.';
$titulo = 'Entrar';
require 'includes/topo.php';
?>
    <p role="status"><?= $aviso ?></p>
    <form action="auth/login.php" method="post" class="form-endereco">
      <div class="campo campo-6"><label for="email">E-mail</label>
        <input type="email" id="email" name="email" required></div>
      <div class="campo campo-6"><label for="senha">Senha</label>
        <input type="password" id="senha" name="senha" required></div>
      <div class="campo-6"><button type="submit" class="botao">Entrar</button></div>
    </form>
    <p>Não tem conta? <a href="cadastro.php">Cadastre-se</a></p>
<?php require 'includes/rodape.php'; ?>
