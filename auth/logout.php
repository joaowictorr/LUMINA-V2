<?php
require_once __DIR__ . '/../includes/sessao.php';
session_unset();
session_destroy();
header("Location: ../homepage.html");
exit;