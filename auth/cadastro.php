<?php
session_start();
require_once '../config/conexao.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $nome = trim($_POST['nome']);
    $email = trim($_POST['email']);
    $senha = $_POST['senha'];

    if (empty($nome) || empty($email) || empty($senha)) {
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
    $stmt = $pdo->prepare("INSERT INTO usuarios (nome, email, senha_hash) VALUES (?, ?, ?)");
    
    if ($stmt->execute([$nome, $email, $senhaHash])) {
        header("Location: ../login.php?sucesso=cadastrado");
    } else {
        header("Location: ../cadastro.php?erro=falha_cadastro");
    }
    exit;
}