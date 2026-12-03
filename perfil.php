<?php
require_once 'includes/sessao.php';
require_once 'config/conexao.php';

// só entra quem fez login
if (!isset($_SESSION['usuario_id'])) {
    header('Location: login.php');
    exit;
}
$id = $_SESSION['usuario_id'];
$aviso = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $acao = $_POST['acao'] ?? '';

    // DELETE: exclui a própria conta
    if ($acao === 'excluir') {
        $stmt = $pdo->prepare('DELETE FROM usuarios WHERE id = ?');
        $stmt->execute([$id]);
        session_unset();
        session_destroy();
        header('Location: login.php?sucesso=excluido');
        exit;
    }

    // UPDATE: troca a senha, conferindo a atual
    if ($acao === 'senha') {
        $atual = $_POST['senha_atual'] ?? '';
        $nova = $_POST['nova_senha'] ?? '';
        $confirmacao = $_POST['confirmar_senha'] ?? '';

        $stmt = $pdo->prepare('SELECT senha FROM usuarios WHERE id = ?');
        $stmt->execute([$id]);
        $hash = (string) $stmt->fetchColumn();

        if (!password_verify($atual, $hash)) {
            $aviso = 'A senha atual está incorreta.';
        } elseif (strlen($nova) < 6) {
            $aviso = 'A nova senha precisa ter pelo menos 6 caracteres.';
        } elseif ($nova !== $confirmacao) {
            $aviso = 'A confirmação não é igual à nova senha.';
        } else {
            $stmt = $pdo->prepare('UPDATE usuarios SET senha = ? WHERE id = ?');
            $stmt->execute([password_hash($nova, PASSWORD_DEFAULT), $id]);
            session_regenerate_id(true);
            $aviso = 'Senha alterada.';
        }
    }

    // UPDATE: altera nome, e-mail e telefone
    if ($acao === 'salvar') {
        $nome = trim($_POST['nome'] ?? '');
        $email = trim($_POST['email'] ?? '');
        $telefone = trim($_POST['telefone'] ?? '');
        $cpf = trim($_POST['cpf'] ?? '');
        $cep = trim($_POST['cep'] ?? '');

        if ($nome === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $aviso = 'Informe um nome e um e-mail válido.';
        } elseif ((!preg_match('/^\d{3}\.\d{3}\.\d{3}-\d{2}$/', $cpf))
            || ($cep !== '' && !preg_match('/^\d{5}-\d{3}$/', $cep))) {
            $aviso = 'Confira o formato do CPF e do CEP.';
        } else {
            $stmt = $pdo->prepare('SELECT id FROM usuarios WHERE email = ? AND id <> ?');
            $stmt->execute([$email, $id]);
            if ($stmt->fetch()) {
                $aviso = 'Este e-mail já está em uso.';
            } else {
                // CEP novo: descarta o endereço antigo, para o carrinho usar o novo
                $stmt = $pdo->prepare('SELECT cep FROM usuarios WHERE id = ?');
                $stmt->execute([$id]);
                if ((string) $stmt->fetchColumn() !== $cep) {
                    $stmt = $pdo->prepare('UPDATE dados_usuario SET endereco = NULL WHERE usuario_id = ?');
                    $stmt->execute([$id]);
                }

                $stmt = $pdo->prepare('UPDATE usuarios SET nome = ?, email = ?, telefone = ?, cpf = ?, cep = ? WHERE id = ?');
                $stmt->execute([$nome, $email, $telefone, $cpf, $cep, $id]);
                $_SESSION['nome'] = $nome;
                $aviso = 'Dados atualizados.';
            }
        }
    }
}

// READ: busca os dados do usuário logado
$stmt = $pdo->prepare('SELECT nome, email, telefone, cpf, cep FROM usuarios WHERE id = ?');
$stmt->execute([$id]);
$usuario = $stmt->fetch();
if (!$usuario) {
    header('Location: auth/logout.php');
    exit;
}
$titulo = 'Minha conta';
require 'includes/topo.php';
?>
<?php require 'includes/menu-conta.php'; ?>
    <p role="status"><?= $aviso ?></p>
    <form method="post" class="form-endereco">
      <input type="hidden" name="acao" value="salvar">
      <div class="campo campo-6"><label for="nome">Nome</label>
        <input type="text" id="nome" name="nome" maxlength="100" value="<?= htmlspecialchars($usuario['nome']) ?>" required></div>
      <div class="campo campo-6"><label for="email">E-mail</label>
        <input type="email" id="email" name="email" maxlength="150" value="<?= htmlspecialchars($usuario['email']) ?>" required></div>
      <div class="campo campo-6"><label for="telefone">Telefone (opcional)</label>
        <input type="tel" id="telefone" name="telefone" maxlength="20" value="<?= htmlspecialchars($usuario['telefone'] ?? '') ?>"></div>
      <div class="campo campo-6"><label for="cpf">CPF (fictício)</label>
        <input type="text" id="cpf" name="cpf" data-mascara="cpf" inputmode="numeric" maxlength="14" pattern="\d{3}\.\d{3}\.\d{3}-\d{2}" required placeholder="000.000.000-00" value="<?= htmlspecialchars($usuario['cpf'] ?? '') ?>"></div>
      <div class="campo campo-6"><label for="cep">CEP (opcional)</label>
        <input type="text" id="cep" name="cep" data-mascara="cep" inputmode="numeric" maxlength="9" pattern="\d{5}-\d{3}" placeholder="00000-000" value="<?= htmlspecialchars($usuario['cep'] ?? '') ?>"></div>
      <div class="campo-6"><button type="submit" class="botao">Salvar alterações</button></div>
    </form>

    <details class="conta-senha"<?= ($_POST['acao'] ?? '') === 'senha' ? ' open' : '' ?>>
    <summary>Alterar senha</summary>
    <form method="post" class="form-endereco">
      <input type="hidden" name="acao" value="senha">
      <div class="campo campo-6"><label for="senha_atual">Senha atual</label>
        <input type="password" id="senha_atual" name="senha_atual" autocomplete="current-password" required></div>
      <div class="campo campo-6"><label for="nova_senha">Nova senha (mínimo 6 caracteres)</label>
        <input type="password" id="nova_senha" name="nova_senha" autocomplete="new-password" minlength="6" required></div>
      <div class="campo campo-6"><label for="confirmar_senha">Confirmar nova senha</label>
        <input type="password" id="confirmar_senha" name="confirmar_senha" autocomplete="new-password" minlength="6" required></div>
      <div class="campo-6"><button type="submit" class="botao">Alterar senha</button></div>
    </form>
    </details>

    <div class="acoes-conta">
    <form method="post" onsubmit="return confirm('Excluir sua conta? Essa ação não pode ser desfeita.');">
      <input type="hidden" name="acao" value="excluir">
      <button type="submit" class="botao botao-secundario">Excluir minha conta</button>
    </form>
    </div>
    <script src="js/mascaras.js"></script>
<?php require 'includes/rodape.php'; ?>
