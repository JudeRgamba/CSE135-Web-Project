#!/usr/bin/env python3

import os

print("Cache-Control: no-cache")
print("Content-type: text/html\n")

print("<html>")
print("<head><title>Environment Variables</title></head>")
print("<body>")

print("<h1 align='center'>Environment Variables</h1><hr />")

for key in sorted(os.environ.keys()):
    print(f"{key} = {os.environ[key]}<br />")

print("</body>")
print("</html>")
