#!/usr/bin/env node
"use strict";
const fs = require("node:fs");
const { review } = require("./review.js");

// Default output deliberately omits the input and the matched text.
try {
  const source = fs.readFileSync(process.argv[2] || 0, "utf8");
  const { findings, checks, context } = review(source);
  const result = findings.map(({id, title, weight, spans}) => ({
    id, title, weight, occurrences: spans.length
  }));
  console.log(JSON.stringify({ checks, context, findings: result }, null, 2));
} catch (error) {
  console.error("Cannot read input. Pass a text file or pipe a job post to stdin.");
  process.exitCode = 1;
}
