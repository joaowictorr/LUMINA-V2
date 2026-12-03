<?php
require_once __DIR__ . '/../includes/sessao.php';
require_once '../config/conexao.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nome = trim($_POST['nome']);
    $email = trim($_POST['email']);
    $senha = $_POST['senha'];
    $cpf = trim($_POST['cpf'] ?? '');
    $cep = trim($_POST['cep'] ?? '');

    // CPF obrigatório e CEP opcional; confere só o formato (simulação)
    if ((!preg_match('/^\d{3}\.\d{3}\.\d{3}-\d{2}$/', $cpf))
        || ($cep !== '' && !preg_match('/^\d{5}-\d{3}$/', $cep))) {
        header("Location: ../cadastro.php?erro=campos_vazios");
        exit;
    }

    if (empty($nome) || empty($email) || empty($senha) || strlen($senha) < 6 || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        header("Location: ../cadastro.php?erro=campos_vazios");
        exit;
    }

    
    $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE email = ?");
    $stmt->execute([$email]);
    if ($stmt->fetch()) {
        header("Location: ../cadastro.php?erro=email_existente");
        exit;
    }

    
    $senhaHash = password_hash($senha, PASSWORD_DEFAULT);
    $stmt = $pdo->prepare("INSERT INTO usuarios (nome, email, senha, cpf, cep) VALUES (?, ?, ?, ?, ?)");
    
    if ($stmt->execute([$nome, $email, $senhaHash, $cpf, $cep])) {
        header("Location: ../login.php?sucesso=cadastrado");
    } else {
        header("Location: ../cadastro.php?erro=falha_cadastro");
    }
    exit;
}