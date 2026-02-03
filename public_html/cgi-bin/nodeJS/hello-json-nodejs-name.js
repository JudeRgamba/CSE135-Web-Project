#!/usr/bin/env node

const date = new Date().toString();
const address = process.env.REMOTE_ADDR || "unknown";

const message = {
  title: "Hello, JavaScript!",
  heading: "Hello, JavaScript!",
  message: "This page was generated with the JavaScript programming language",
  time: date,
  IP: address
};

console.log("Cache-Control: no-cache");
console.log("Content-type: application/json\n");
console.log(JSON.stringify(message));
