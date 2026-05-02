#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

const ROOT = __dirname;
const FILES = {
  inbox: path.join(ROOT, "inbox.md"),
  tasks: path.join(ROOT, "tasks.md"),
  today: path.join(ROOT, "today.md"),
  archive: path.join(ROOT, "archive.md"),
  rules: path.join(ROOT, "neo.md"),
};

function ensureFiles() {
  const defaults = {
    [FILES.inbox]: "# Inbox\n\n",
    [FILES.tasks]: "# Tasks\n\n",
    [FILES.today]: "# Today\n\n",
    [FILES.archive]: "# Archive\n\n",
    [FILES.rules]: "# Neo Rules\n\n",
  };

  for (const [file, content] of Object.entries(defaults)) {
    if (!fs.existsSync(file)) {
      fs.writeFileSync(file, content, "utf8");
    }
  }
}

function showHelp() {
  console.log(`Neo

Usage:
  neo dump "thought to capture"
  neo chaos

Commands:
  dump    Capture raw input in inbox.md
  chaos   Show inbox.md
  tidy    Not implemented yet
  today   Not implemented yet
  done    Not implemented yet`);
}

function appendDump(input) {
  const text = input.trim();

  if (!text) {
    console.error("Nothing to capture.");
    process.exitCode = 1;
    return;
  }

  const timestamp = new Date().toISOString();
  fs.appendFileSync(FILES.inbox, `<!-- ${timestamp} -->\n- ${text}\n\n`, "utf8");
  console.log("Captured.");
}

function showChaos() {
  process.stdout.write(fs.readFileSync(FILES.inbox, "utf8"));
}

function notImplemented(command) {
  console.log(`${command} is not implemented yet.`);
}

function main() {
  ensureFiles();

  const [command, ...args] = process.argv.slice(2);

  switch (command) {
    case "dump":
      appendDump(args.join(" "));
      break;
    case "chaos":
      showChaos();
      break;
    case "tidy":
    case "today":
    case "done":
      notImplemented(command);
      break;
    case undefined:
    case "help":
    case "--help":
    case "-h":
      showHelp();
      break;
    default:
      console.error(`Unknown command: ${command}`);
      console.error("");
      showHelp();
      process.exitCode = 1;
  }
}

main();
