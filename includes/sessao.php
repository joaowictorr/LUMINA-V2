<?php
// Inicia a sessão. SameSite=Lax impede que outro site envie formulários usando o login.
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
