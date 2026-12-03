<!DOCTYPE html>
<html lang="pt-br">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title><?= htmlspecialchars($titulo) ?> | Lumina Livros</title>
  <link rel="stylesheet" href="css/main.css">
</head>
<body>
  <header class="cabecalho">
    <a href="homepage.html" class="logo">
      <img src="api/imagem.php?categoria=logo&nome=lumina-logo-escuro.svg" data-logo-fixa alt="Lumina Livros">
    </a>
    <nav>
      <ul class="menu-principal">
        <li><a href="homepage.html">Início</a></li>
        <li><a href="catalogo.html">Catálogo</a></li>
        <li><a href="categorias.html">Categorias</a></li>
        <li><a href="meus-pedidos.php"<?= $titulo === 'Meus pedidos' ? ' class="ativo"' : '' ?>>Meus pedidos</a></li>
        <li><a href="empresa.html">Empresa</a></li>
        <li><a href="documento.html">Documentos</a></li>
      </ul>
    </nav>
  </header>
  <main class="container pagina-conta" style="max-width: 680px; padding-top: 2.5rem; padding-bottom: 3rem;">
    <h1><?= htmlspecialchars($titulo) ?></h1>
