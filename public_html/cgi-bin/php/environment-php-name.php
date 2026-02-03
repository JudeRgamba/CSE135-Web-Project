#!/usr/bin/env php

<?php
header("Cache-Control: no-cache");
header("Content-Type: text/html");

echo "<html>";
echo "<head><title>Environment Variables</title></head>";
echo "<body>";

echo "<h1 align='center'>Environment Variables</h1><hr />";

foreach ($_SERVER as $key => $value) {
    echo "$key = $value<br />";
}

echo "</body>";
echo "</html>";
?>

