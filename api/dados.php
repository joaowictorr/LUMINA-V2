<?php
// Lê (GET) e salva (POST) o carrinho, os favoritos e o endereço do usuário logado.
require_once __DIR__ . '/../includes/sessao.php';
require_once __DIR__ . '/../config/conexao.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

if (!isset($_SESSION['usuario_id'])) {
    http_response_code(401);
    exit('{"erro":"Faça login."}');
}
$id = (int) $_SESSION['usuario_id'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $dados = json_decode(file_get_contents('php://input'), true);

    // confere o formato e se os dados são mesmo da conta logada
    if (!is_array($dados) || (int) ($dados['usuario'] ?? 0) !== $id
        || !is_array($dados['carrinho'] ?? null) || !is_array($dados['favoritos'] ?? null)) {
        http_response_code(400);
        exit('{"erro":"Dados inválidos."}');
    }

    $stmt = $pdo->prepare('REPLACE INTO dados_usuario (usuario_id, carrinho, favoritos, endereco) VALUES (?, ?, ?, ?)');
    $stmt->execute([
        $id,
        json_encode((object) $dados['carrinho']),
        json_encode(array_values($dados['favoritos'])),
        is_array($dados['endereco'] ?? null) ? json_encode($dados['endereco']) : null
    ]);
    exit('{"sucesso":true}');
}

$stmt = $pdo->prepare('SELECT carrinho, favoritos, endereco FROM dados_usuario WHERE usuario_id = ?');
$stmt->execute([$id]);
$linha = $stmt->fetch();

$consulta = $pdo->prepare('SELECT cep FROM usuarios WHERE id = ?');
$consulta->execute([$id]);
$cep = $consulta->fetchColumn();

echo json_encode([
    'cep'       => $cep ?: null,
    'endereco'  => $linha && $linha['endereco'] ? json_decode($linha['endereco'], true) : null,
    'carrinho'  => (object) ($linha ? json_decode($linha['carrinho'], true) : []),
    'favoritos' => $linha ? json_decode($linha['favoritos'], true) : []
]);
