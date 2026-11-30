
<?php

require_once 'config/conexao.php';

// Localiza o arquivo JSON
$caminhoArquivo = __DIR__ . '/produtos.json';

if (!file_exists($caminhoArquivo)) {
    die('Erro: arquivo produtos.json não encontrado.');
}

// Lê o JSON e remove eventual BOM do Windows
$json = file_get_contents($caminhoArquivo);
$json = preg_replace('/^\xEF\xBB\xBF/', '', $json);

// Converte o JSON em array PHP
$produtos = json_decode($json, true);

if (json_last_error() !== JSON_ERROR_NONE) {
    die('Erro ao ler JSON: ' . json_last_error_msg());
}

if (!is_array($produtos) || count($produtos) !== 70) {
    die('Erro: esperávamos encontrar exatamente 70 livros.');
}

// Evita uma segunda importação acidental
$consulta = $pdo->query('SELECT COUNT(*) FROM produtos');

if ((int) $consulta->fetchColumn() > 0) {
    die('Importação cancelada: já existem produtos cadastrados.');
}

$sql = "INSERT INTO produtos (
    id,
    nome,
    descricao,
    preco,
    estoque,
    imagem,
    categoria,
    autor,
    genero,
    editora,
    isbn10,
    isbn13,
    edicao,
    paginas,
    publicacao,
    dimensoes,
    resenha_completa,
    idioma,
    tipo_capa,
    serie
) VALUES (
    :id,
    :nome,
    :descricao,
    :preco,
    :estoque,
    :imagem,
    :categoria,
    :autor,
    :genero,
    :editora,
    :isbn10,
    :isbn13,
    :edicao,
    :paginas,
    :publicacao,
    :dimensoes,
    :resenha_completa,
    :idioma,
    :tipo_capa,
    :serie
)";

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare($sql);

    foreach ($produtos as $produto) {
        $stmt->execute([
            ':id' => $produto['id'],
            ':nome' => $produto['titulo'],
            ':descricao' => $produto['descricaoCurta'] ?? null,
            ':preco' => $produto['preco'],
            ':estoque' => 10,
            ':imagem' => $produto['imagem'] ?? null,
            ':categoria' => $produto['categoria'] ?? null,
            ':autor' => $produto['autor'] ?? null,
            ':genero' => $produto['genero'] ?? null,
            ':editora' => $produto['editora'] ?? null,
            ':isbn10' => $produto['isbn10'] ?? null,
            ':isbn13' => $produto['isbn13'] ?? null,
            ':edicao' => $produto['edicao'] ?? null,
            ':paginas' => $produto['paginas'] ?? null,
            ':publicacao' => $produto['publicacao'] ?? null,
            ':dimensoes' => $produto['dimensoes'] ?? null,
            ':resenha_completa' => $produto['resenhaCompleta'] ?? null,
            ':idioma' => $produto['idioma'] ?? null,
            ':tipo_capa' => $produto['tipoCapa'] ?? null,
            ':serie' => $produto['serie'] ?? null
        ]);
    }

    $pdo->commit();

    echo 'Sucesso! Os 70 livros foram cadastrados.';
    echo '<br>Estoque inicial: 10 unidades por livro.';

} catch (PDOException $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }

    die('Erro durante a importação. Nenhum cadastro foi concluído.');
}
