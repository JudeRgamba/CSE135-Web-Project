#!/usr/bin/env php
<?php

header("Cache-Control: no-cache");
header("Content-Type: application/json");

// Get request metadata
$date = date("r");
$address = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$method = $_SERVER['REQUEST_METHOD'] ?? 'unknown';
$contentType = $_SERVER['CONTENT_TYPE'] ?? '';
$userAgent = $_SERVER['HTTP_USER_AGENT'] ?? 'unknown';
$hostname = $_SERVER['SERVER_NAME'] ?? 'unknown';

$receivedData = [];

try {
    // Handle GET requests (data in query string)
    if ($method === 'GET') {
        $receivedData = $_GET;
    }
    // Handle POST, PUT, DELETE (data in request body)
    elseif (in_array($method, ['POST', 'PUT', 'DELETE'])) {
        // Parse based on content type
        if (strpos($contentType, 'application/json') !== false) {
            // JSON data
            $rawInput = file_get_contents('php://input');
            $receivedData = json_decode($rawInput, true);
            
            if (json_last_error() !== JSON_ERROR_NONE) {
                $receivedData = ['error' => 'Failed to parse JSON: ' . json_last_error_msg()];
            }
        } else {
            // Form-urlencoded data
            if ($method === 'POST') {
                $receivedData = $_POST;
            } else {
                // For PUT/DELETE, manually parse the input
                $rawInput = file_get_contents('php://input');
                parse_str($rawInput, $receivedData);
            }
        }
    }
} catch (Exception $e) {
    $receivedData = ['error' => 'Failed to parse request: ' . $e->getMessage()];
}

// Build response
$response = [
    'status' => 'success',
    'echo' => [
        'method' => $method,
        'encoding' => $contentType ?: 'none',
        'received_data' => $receivedData
    ],
    'server_info' => [
        'hostname' => $hostname,
        'timestamp' => $date,
        'user_agent' => $userAgent,
        'client_ip' => $address
    ]
];

// Output JSON response
echo json_encode($response, JSON_PRETTY_PRINT);
?>