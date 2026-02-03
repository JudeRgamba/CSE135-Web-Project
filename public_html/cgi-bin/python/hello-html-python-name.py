#!/usr/bin/env python3

import os
from datetime import datetime

print("Cache-Control: no-cache")
print("Content-Type: text/html\n")

print("<!DOCTYPE html>")
print("<html>")
print("<head>")
print("<title>Hello CGI World</title>")
print("</head>")
print("<body>")

print("<h1 align=center>Hello HTML World</h1><hr/>")
print("<p>Hello World, CSE 135 ROCKS!</p>")
print("<p>This page was generated with the Python programming language</p>")

date = datetime.now().strftime("%a %b %d %H:%M:%S %Y")
print(f"<p>This program was generated at: {date}</p>")

# IP Address is an environment variable when using CGI
address = os.environ.get('REMOTE_ADDR', 'Unknown')
print(f"<p>Your current IP Address is: {address}</p>")

print("</body>")
print("</html>")