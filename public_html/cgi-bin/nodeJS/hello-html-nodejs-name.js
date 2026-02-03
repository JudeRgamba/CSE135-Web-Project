#!/usr/bin/env node

console.log("Cache-Control: no-cache");
console.log("Content-Type: text/html\n");

console.log("<!DOCTYPE html>");
console.log("<html>");
console.log("<head>");
console.log("<title>Hello CGI World</title>");
console.log("</head>");
console.log("<body>");

console.log("<h1 align=center>Hello HTML World</h1><hr/>");
console.log("<p>Hello World, CSE 135 ROCKS!</p>");
console.log("<p>This page was generated with the javascript programming language</p>");

const date = new Date().toString();
console.log(`<p>This program was generated at: ${date}</p>`);

// IP Address is an environment variable when using CGI
const address = process.env.REMOTE_ADDR || 'Unknown';
console.log(`<p>Your current IP Address is: ${address}</p>`);

console.log("</body>");
console.log("</html>");