#!/usr/bin/env php

<?php
header("Cache-Control: no-cache");
header("Content-Type: application/json");

$method = $_SERVER['REQUEST_METHOD'];
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$raw = file_get_contents("php://input");

$data = [];

if (strpos($contentType, 'application/json') !== false) {
    $data = json_decode($raw, true) ?? [];
} else {
    parse_str($raw, $data);
}

foreach ($_GET as $k => $v) {
    $data[$k] = $v;
}

$response = [
    "hostname"   => gethostname(),
    "method"     => $method,
    "time"       => date("c"),
    "ip"         => $_SERVER['REMOTE_ADDR'],
    "user_agent" => $_SERVER['HTTP_USER_AGENT'],
    "data"       => $data
];

echo json_encode($response, JSON_PRETTY_PRINT);
