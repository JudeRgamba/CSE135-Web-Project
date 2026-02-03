#!/usr/bin/env python3
import os
import sys
import json
import cgi
import uuid
from http import cookies

# --- CONFIG ---
SESSION_DIR = '/tmp'
COOKIE_NAME = 'PY_SESSION_ID'

# --- HELPERS ---
def get_session():
    """Reads cookie, loads JSON data from /tmp"""
    cookie = cookies.SimpleCookie(os.environ.get("HTTP_COOKIE"))
    sess_id = cookie[COOKIE_NAME].value if COOKIE_NAME in cookie else None
    
    if sess_id:
        path = os.path.join(SESSION_DIR, f"py_sess_{sess_id}.json")
        if os.path.exists(path):
            with open(path, 'r') as f:
                return sess_id, json.load(f), False # False = not new
    
    # Create new session if none exists
    new_id = str(uuid.uuid4())
    return new_id, {}, True # True = is new

def save_session(sess_id, data):
    """Writes data to /tmp"""
    path = os.path.join(SESSION_DIR, f"py_sess_{sess_id}.json")
    with open(path, 'w') as f:
        json.dump(data, f)

def destroy_session(sess_id):
    """Deletes the file"""
    path = os.path.join(SESSION_DIR, f"py_sess_{sess_id}.json")
    if os.path.exists(path):
        os.remove(path)

# --- MAIN LOGIC ---
sess_id, sess_data, is_new = get_session()
form = cgi.FieldStorage()
action = form.getvalue('action') # Check for ?action=clear

# LOGIC: CLEAR
if action == 'clear':
    destroy_session(sess_id)
    print("Content-Type: text/html")
    print("Location: state-python-session.py") # Redirect
    print()
    sys.exit()

# LOGIC: SAVE (POST)
if os.environ.get('REQUEST_METHOD') == 'POST':
    username = form.getvalue('username')
    sess_data['username'] = username
    save_session(sess_id, sess_data)
    
    print(f"Set-Cookie: {COOKIE_NAME}={sess_id}; Path=/")
    print("Content-Type: text/html")
    print("Location: state-python-session.py") # Redirect
    print()
    sys.exit()

# LOGIC: RENDER VIEW
# If it's a new session, we must set the cookie now
if is_new:
    print(f"Set-Cookie: {COOKIE_NAME}={sess_id}; Path=/")

print("Content-Type: text/html\n")

saved_name = sess_data.get('username')

html = f"""
<!DOCTYPE html>
<html>
<head>
<!-- Privacy-friendly analytics by Plausible -->
<script async src="https://plausible.io/js/pa-6mUzJ5gLXB_ET3wkeurlg.js"></script>
<script>
  window.plausible=window.plausible||function(){(plausible.q=plausible.q||[]).push(arguments)},plausible.init=plausible.init||function(i){plausible.o=i||{}};
  plausible.init()
</script>
<script src="https://cdn.logr-in.com/LogRocket.min.js" crossorigin="anonymous"></script>
<script>window.LogRocket && window.LogRocket.init('sucjl8/cse-135-website');</script>
<title>Python State Demo</title>
</head>
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-L0VNC8ERGE"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-L0VNC8ERGE');
</script>
<style>body {{ font-family: 'Trebuchet MS', sans-serif; padding: 20px; }}</style>
<body>
"""

if saved_name:
    # Screen 2: Display
    html += f"""
    <h1>Python: Saved Data Screen</h1>
    <div style="border: 2px solid blue; padding: 15px; background: #eaf4ff;">
        <p>Welcome back, <strong>{saved_name}</strong>!</p>
        <p>This data is stored in a JSON file in /tmp.</p>
    </div>
    <br>
    <a href="state-python-session.py?action=clear"><button>Clear Data</button></a>
    """
else:
    # Screen 1: Input
    html += """
    <h1>Python: Input Screen</h1>
    <div style="border: 1px solid #ccc; padding: 15px;">
        <p>No session data found. Please enter your name.</p>
        <form method="POST" action="state-python-session.py">
            <input type="text" name="username" placeholder="Enter your name" required>
            <button type="submit">Save Session</button>
        </form>
    </div>
    """

html += "</body></html>"
print(html)