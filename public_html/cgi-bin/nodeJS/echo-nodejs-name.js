#!/usr/bin/env node

const querystring = require('querystring');

// Get request metadata
const date = new Date().toString();
const address = process.env.REMOTE_ADDR || "unknown";
const method = process.env.REQUEST_METHOD || "unknown";
const contentType = process.env.CONTENT_TYPE || "";
const userAgent = process.env.HTTP_USER_AGENT || "unknown";
const hostname = process.env.SERVER_NAME || "unknown";
const queryString = process.env.QUERY_STRING || "";

let receivedData = {};

// Function to output response
function sendResponse(data) {
  console.log("Cache-Control: no-cache");
  console.log("Content-type: application/json");
  console.log(""); // Empty line to end headers
  console.log(JSON.stringify(data, null, 2));
}

// Handle GET requests (data in query string)
if (method === "GET") {
  if (queryString) {
    receivedData = querystring.parse(queryString);
  }
  
  const response = {
    status: "success",
    echo: {
      method: method,
      encoding: contentType || "none",
      received_data: receivedData
    },
    server_info: {
      hostname: hostname,
      timestamp: date,
      user_agent: userAgent,
      client_ip: address
    }
  };
  
  sendResponse(response);
}
// Handle POST, PUT, DELETE (data in request body)
else if (["POST", "PUT", "DELETE"].includes(method)) {
  let body = "";
  
  process.stdin.on('data', chunk => {
    body += chunk.toString();
  });
  
  process.stdin.on('end', () => {
    try {
      // Parse based on content type
      if (contentType.includes("application/json")) {
        receivedData = JSON.parse(body);
      } else {
        // application/x-www-form-urlencoded
        receivedData = querystring.parse(body);
      }
    } catch (e) {
      receivedData = { error: `Failed to parse request: ${e.message}` };
    }
    
    const response = {
      status: "success",
      echo: {
        method: method,
        encoding: contentType || "none",
        received_data: receivedData
      },
      server_info: {
        hostname: hostname,
        timestamp: date,
        user_agent: userAgent,
        client_ip: address
      }
    };
    
    sendResponse(response);
  });
} else {
  // Unknown method
  const response = {
    status: "error",
    message: `Unsupported method: ${method}`,
    server_info: {
      hostname: hostname,
      timestamp: date,
      user_agent: userAgent,
      client_ip: address
    }
  };
  
  sendResponse(response);
}