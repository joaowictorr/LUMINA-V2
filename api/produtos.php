
<?php

require_once __DIR__ . '/../config/conexao.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $sql = "SELECT
                id,
                nome AS titulo,
                autor,
                genero,
                preco,
                imagem,
                categoria,
                editora,
                descricao,
                estoque
            FROM produtos
            ORDER BY id ASC";

    $consulta = $pdo->query($sql);

    $produtos = $consulta->fetchAll();

    echo json_encode(
        $produtos,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'erro' => 'Não foi possível consultar os produtos.'
    ], JSON_UNESCAPED_UNICODE);
}
