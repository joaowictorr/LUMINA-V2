<?php

require_once __DIR__ . '/../config/conexao.php';

$id = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
$nome = $_GET['nome'] ?? '';
$categoria = $_GET['categoria'] ?? '';

try {
    if ($id && $id > 0) {
        $stmt = $pdo->prepare(
            "SELECT nome, tipo_mime, dados
             FROM imagens
             WHERE id = :id
             LIMIT 1"
        );

        $stmt->execute(['id' => $id]);

    } elseif (
        is_string($nome) &&
        $nome !== '' &&
        in_array($categoria, ['banner', 'logo', 'parceiro', 'produtos'], true)
    ) {
        $stmt = $pdo->prepare(
            "SELECT nome, tipo_mime, dados
             FROM imagens
             WHERE nome = :nome
             AND categoria = :categoria
             LIMIT 1"
        );

        $stmt->execute([
            'nome' => $nome,
            'categoria' => $categoria
        ]);

    } else {
        http_response_code(400);
        exit('Parâmetros inválidos.');
    }

    $imagem = $stmt->fetch();

    if (!$imagem) {
        http_response_code(404);
        exit('Imagem não encontrada.');
    }

    header('Content-Type: ' . $imagem['tipo_mime']);
    header('Content-Length: ' . strlen($imagem['dados']));
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: public, max-age=86400');

    if (($_GET['download'] ?? '') === '1') {
        header(
            "Content-Disposition: attachment; filename*=UTF-8''" .
            rawurlencode($imagem['nome'])
        );
    }

    echo $imagem['dados'];
    exit;

} catch (PDOException $e) {
    http_response_code(500);
    exit('Não foi possível carregar a imagem.');
}