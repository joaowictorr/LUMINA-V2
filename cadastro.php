<?php
require_once 'includes/sessao.php';
$mensagens = [
    'campos_vazios'   => 'Preencha todos os campos corretamente.',
    'email_existente' => 'Este e-mail já está cadastrado.',
    'falha_cadastro'  => 'Não foi possível concluir o cadastro.',
];
$aviso = $mensagens[$_GET['erro'] ?? ''] ?? '';
$titulo = 'Criar conta';
require 'includes/topo.php';
?>
    <p role="alert"><?= $aviso ?></p>
    <form action="auth/cadastro.php" method="post" class="form-endereco">
      <div class="campo campo-6"><label for="nome">Nome</label>
        <input type="text" id="nome" name="nome" maxlength="100" required></div>
      <div class="campo campo-6"><label for="email">E-mail</label>
        <input type="email" id="email" name="email" maxlength="150" required></div>
      <div class="campo campo-6"><label for="senha">Senha (mínimo 6 caracteres)</label>
        <input type="password" id="senha" name="senha" minlength="6" required></div>
      <div class="campo campo-6"><label for="cpf">CPF (fictício)</label>
        <input type="text" id="cpf" name="cpf" data-mascara="cpf" inputmode="numeric" maxlength="14" pattern="\d{3}\.\d{3}\.\d{3}-\d{2}" required placeholder="000.000.000-00"></div>
      <div class="campo campo-6"><label for="cep">CEP (opcional)</label>
        <input type="text" id="cep" name="cep" data-mascara="cep" inputmode="numeric" maxlength="9" pattern="\d{5}-\d{3}" placeholder="00000-000"></div>
      <div class="campo-6"><button type="submit" class="botao">Cadastrar</button></div>
    </form>
    <p>Já tem conta? <a href="login.php">Entrar</a></p>
    <script src="js/mascaras.js"></script>
<?php require 'includes/rodape.php'; ?>
