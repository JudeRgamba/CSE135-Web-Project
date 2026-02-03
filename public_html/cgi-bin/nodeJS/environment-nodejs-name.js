#!/usr/bin/env node

console.log("Cache-Control: no-cache");
console.log("Content-type: text/html\n");

console.log("<html>");
console.log("<head><title>Environment Variables</title></head>");
console.log("<body>");

console.log("<h1 align='center'>Environment Variables</h1><hr />");

Object.keys(process.env)
  .sort()
  .forEach(key => {
    console.log(`${key} = ${process.env[key]}<br />`);
  });

console.log("</body>");
console.log("</html>");
