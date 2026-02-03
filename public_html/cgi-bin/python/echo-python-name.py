#!/usr/bin/env python3
import json
import os
import sys
import time
from urllib.parse import parse_qs

print("Cache-Control: no-cache")
print("Content-type: application/json")
print()  # Proper header termination

date = time.ctime()
address = os.environ.get("REMOTE_ADDR", "unknown")
method = os.environ.get("REQUEST_METHOD", "unknown")  # ✅ Added
content_type = os.environ.get("CONTENT_TYPE", "")      # ✅ Added
user_agent = os.environ.get("HTTP_USER_AGENT", "unknown")
hostname = os.environ.get("SERVER_NAME", "unknown")
query_string = os.environ.get("QUERY_STRING", "")

received_data = {}

# ✅ Added: Handle different methods
if method == "GET":
    if query_string:
        parsed = parse_qs(query_string)
        received_data = {k: v[0] if len(v) == 1 else v for k, v in parsed.items()}

elif method in ["POST", "PUT", "DELETE"]:
    content_length = int(os.environ.get("CONTENT_LENGTH", 0))
    
    if content_length > 0:
        request_body = sys.stdin.read(content_length)
        
        # ✅ Added: Handle different encodings
        if "application/json" in content_type:
            received_data = json.loads(request_body)
        else:
            parsed = parse_qs(request_body)
            received_data = {k: v[0] if len(v) == 1 else v for k, v in parsed.items()}

# ✅ Changed: Echo the received data
response = {
    "status": "success",
    "echo": {
        "method": method,
        "encoding": content_type,
        "received_data": received_data
    },
    "server_info": {
        "hostname": hostname,
        "timestamp": date,
        "user_agent": user_agent,
        "client_ip": address
    }
}

print(json.dumps(response, indent=2))