#!/usr/bin/env php

<?php
header("Cache-Control: no-cache");
header("Content-Type: text/html");

echo "<!DOCTYPE html>";
echo "<html>";
echo "<head>";
echo "<title>Hello CGI World</title>";
echo "</head>";
echo "<body>";

echo "<h1 align=center>Hello HTML World</h1><hr/>";
echo "<p>Hello World, CSE 135 ROCKS!</p>";
echo "<p>This page was generated with the PHP programming language</p>";

$date = date("D M d H:i:s Y");
echo "<p>This program was generated at: $date</p>";

// IP Address is an environment variable when using CGI
$address = $_SERVER['REMOTE_ADDR'] ?? 'Unknown';
echo "<p>Your current IP Address is: $address</p>";

echo "</body>";
echo "</html>";
?>