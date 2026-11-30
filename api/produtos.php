
<?php

require_once __DIR__ . '/../config/conexao.php';

header('Content-Type: application/json; charset=utf-8');

try {
    $sql = "
        SELECT
            p.id,
            p.nome AS titulo,
            p.autor,
            p.genero,
            p.preco,
            p.categoria,
            p.editora,
            p.descricao,
            p.estoque,
            p.isbn10,
            p.isbn13,
            p.edicao,
            p.paginas,
            p.publicacao,
            p.dimensoes,
            p.resenha_completa,
            p.idioma,
            p.tipo_capa,
            p.serie,
            i.id AS imagem_id
        FROM produtos p
        LEFT JOIN imagens i
            ON i.produto_id = p.id
            AND i.categoria = 'produtos'
        ORDER BY p.id ASC
    ";

    $stmt = $pdo->query($sql);
    $produtos = $stmt->fetchAll();

    echo json_encode(
        $produtos,
        JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
    );

} catch (PDOException $e) {
    http_response_code(500);

    echo json_encode([
        'erro' => 'Não foi possível consultar os produtos.'
    ]);
}
