#!/usr/bin/env php

<?php
header("Cache-Control: no-cache");
header("Content-Type: application/json");

$date = date("r");
$address = $_SERVER['REMOTE_ADDR'] ?? 'unknown';

$message = [
    "title" => "Hello, PHP!",
    "heading" => "Hello, PHP!",
    "message" => "This page was generated with the PHP programming language",
    "time" => $date,
    "IP" => $address
];

echo json_encode($message);
?>
