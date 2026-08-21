<?php
declare(strict_types=1);

$_SERVER['REQUEST_METHOD'] = 'GET';
$_SERVER['REQUEST_URI'] = '/api/v1/health';
$_SERVER['HTTP_ORIGIN'] = 'http://localhost:5173';

require_once __DIR__ . '/../public/index.php';
