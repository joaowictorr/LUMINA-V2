<?php
// Entrega a tabela de frete ao carrinho.
require_once __DIR__ . '/../includes/frete.php';
header('Content-Type: application/json; charset=utf-8');
echo json_encode(FRETES);
