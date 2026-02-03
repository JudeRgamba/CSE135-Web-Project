#!/usr/bin/env python3

import json
import os
import time

print("Cache-Control: no-cache")
print("Content-type: application/json\n")

date = time.ctime()
address = os.environ.get("REMOTE_ADDR", "unknown")

message = {
    "title": "Hello, Python!",
    "heading": "Hello, Python!",
    "message": "This page was generated with the Python programming language",
    "time": date,
    "IP": address
}

print(json.dumps(message))
