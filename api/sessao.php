<?php
// Informa ao JavaScript se há alguém logado.
require_once __DIR__ . '/../includes/sessao.php';
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
echo json_encode([
    'logado' => isset($_SESSION['usuario_id']),
    'id'     => $_SESSION['usuario_id'] ?? null,
    'nome'   => $_SESSION['nome'] ?? null
]);
