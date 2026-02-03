#!/usr/bin/env node
const fs = require('fs');
const qs = require('querystring');
const path = require('path');
const crypto = require('crypto');

const SESSION_DIR = '/tmp';
const COOKIE_NAME = 'NODE_SESSION_ID';

// --- HELPERS ---
function getCookie(name) {
    const raw = process.env.HTTP_COOKIE || "";
    const match = raw.match(new RegExp('(^| )' + name + '=([^;]+)'));
    return match ? match[2] : null;
}

function getSession() {
    let id = getCookie(COOKIE_NAME);
    let isNew = false;
    let data = {};

    if (!id) {
        id = crypto.randomUUID();
        isNew = true;
    } else {
        const filePath = path.join(SESSION_DIR, `node_sess_${id}.json`);
        if (fs.existsSync(filePath)) {
            try { data = JSON.parse(fs.readFileSync(filePath)); } catch(e){}
        }
    }
    return { id, data, isNew };
}

// --- MAIN EXECUTION ---
// We must read STDIN to see if there is POST data
let body = '';
process.stdin.on('data', chunk => { body += chunk; });
process.stdin.on('end', () => {
    
    // 1. Setup Session
    const session = getSession();
    const sessFile = path.join(SESSION_DIR, `node_sess_${session.id}.json`);
    
    // 2. Parse Inputs
    const query = qs.parse(process.env.QUERY_STRING || "");
    const post = qs.parse(body);
    const method = process.env.REQUEST_METHOD;

    // LOGIC: CLEAR
    if (query.action === 'clear') {
        if (fs.existsSync(sessFile)) fs.unlinkSync(sessFile);
        console.log("Content-Type: text/html");
        console.log("Location: state-nodejs-session.js");
        console.log("");
        return;
    }

    // LOGIC: SAVE (POST)
    if (method === 'POST' && post.username) {
        session.data.username = post.username;
        fs.writeFileSync(sessFile, JSON.stringify(session.data));
        
        console.log(`Set-Cookie: ${COOKIE_NAME}=${session.id}; Path=/`);
        console.log("Content-Type: text/html");
        console.log("Location: state-nodejs-session.js");
        console.log("");
        return;
    }

    // LOGIC: RENDER
    if (session.isNew) {
        console.log(`Set-Cookie: ${COOKIE_NAME}=${session.id}; Path=/`);
    }
    console.log("Content-Type: text/html\n");

    const savedName = session.data.username;

    console.log(`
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
<title>Node State Demo</title>
    </head>
    <!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-L0VNC8ERGE"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());

  gtag('config', 'G-L0VNC8ERGE');
</script>
    <style>body { font-family:'Trebuchet MS', sans-serif; padding: 20px; }</style>
    <body>
    `);

    if (savedName) {
        // View 2
        console.log(`
            <h1>NodeJS: Saved Data Screen</h1>
            <div style="border: 2px solid orange; padding: 15px; background: #fff8e1;">
                <p>Welcome back, <strong>${savedName}</strong>!</p>
                <p>This data is stored via NodeJS FileSystem.</p>
            </div>
            <br>
            <a href="state-nodejs-session.js?action=clear"><button>Clear Data</button></a>
        `);
    } else {
        // View 1
        console.log(`
            <h1>NodeJS: Input Screen</h1>
            <div style="border: 1px solid #ccc; padding: 15px;">
                <p>No session data found. Please enter your name.</p>
                <form method="POST" action="state-nodejs-session.js">
                    <input type="text" name="username" placeholder="Enter your name" required>
                    <button type="submit">Save Session</button>
                </form>
            </div>
        `);
    }
    
    console.log("</body></html>");
});