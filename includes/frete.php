<?php
// Frete simulado: valor e prazo fixos por região.
const FRETES = [
    'Sudeste'      => ['valor' => 15.41, 'dias' => 7,  'ufs' => ['ES', 'MG', 'RJ', 'SP']],
    'Centro-Oeste' => ['valor' => 12.90, 'dias' => 5,  'ufs' => ['DF', 'GO', 'MS', 'MT']],
    'Sul'          => ['valor' => 18.75, 'dias' => 8,  'ufs' => ['PR', 'RS', 'SC']],
    'Nordeste'     => ['valor' => 22.30, 'dias' => 10, 'ufs' => ['AL', 'BA', 'CE', 'MA', 'PB', 'PE', 'PI', 'RN', 'SE']],
    'Norte'        => ['valor' => 28.60, 'dias' => 12, 'ufs' => ['AC', 'AM', 'AP', 'PA', 'RO', 'RR', 'TO']],
];

function freteDaUf($uf) {
    foreach (FRETES as $regiao => $frete) {
        if (in_array($uf, $frete['ufs'], true)) return ['regiao' => $regiao] + $frete;
    }
    return null;
}
