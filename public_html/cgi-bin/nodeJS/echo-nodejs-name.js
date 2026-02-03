#!/usr/bin/env node

const os = require("os");

// Request metadata
const method = process.env.REQUEST_METHOD || "";
const contentType = process.env.CONTENT_TYPE || "";
const length = parseInt(process.env.CONTENT_LENGTH || "0");

// Read body
let body = "";
process.stdin.on("data", chunk => body += chunk);
process.stdin.on("end", () => {

  let data = {};

  if (contentType.includes("application/json")) {
    try {
      data = JSON.parse(body);
    } catch {}
  } else {
    body.split("&").forEach(pair => {
      const [k, v] = pair.split("=");
      if (k) data[decodeURIComponent(k)] = decodeURIComponent(v || "");
    });
  }

  // Include query string
  if (process.env.QUERY_STRING) {
    process.env.QUERY_STRING.split("&").forEach(pair => {
      const [k, v] = pair.split("=");
      if (k) data[decodeURIComponent(k)] = decodeURIComponent(v || "");
    });
  }

  const response = {
    hostname: os.hostname(),
    method,
    time: new Date().toISOString(),
    ip: process.env.REMOTE_ADDR,
    user_agent: process.env.HTTP_USER_AGENT,
    data
  };

  console.log("Cache-Control: no-cache");
  console.log("Content-Type: application/json\n");
  console.log(JSON.stringify(response, null, 2));
});
