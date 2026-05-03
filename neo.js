#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const readline = require("readline");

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

const BUCKETS = [
  "Today-ish",
  "Soon-ish",
  "Eventually",
  "Tiny Goblin Tasks",
  "Waiting on Someone Else",
];

function showHelp() {
  console.log(`Neo

Usage:
  neo dump "thought to capture"
  neo chaos
  neo tidy [--move]
  neo tidy categorize
  neo today
  neo today set "today's focus"
  neo today add "extra note"
  neo today clear
  neo done <task-number>

Commands:
  dump      Capture raw input in inbox.md
  chaos     Show raw inbox content
  tidy      Review inbox entries or move them into tasks
  categorize Review inbox entries and assign soft buckets
  today     Show/edit today's focus list
  done      Mark a task complete
  tasks     Show current task list
  archive   Show completed work`);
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
  process.stdout.write(readFile(FILES.inbox));
}

function readFile(file) {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
}

function parseInbox() {
  const raw = readFile(FILES.inbox).trim();
  const lines = raw.split(/\r?\n/);
  const items = [];
  let current = null;

  for (const line of lines) {
    const tsMatch = line.match(/^<!--\s*(.+?)\s*-->$/);
    if (tsMatch) {
      current = { timestamp: tsMatch[1], text: "" };
      items.push(current);
      continue;
    }

    const itemMatch = line.match(/^[-*]\s+(.*)$/);
    if (itemMatch && current) {
      current.text = itemMatch[1].trim();
    }
  }

  return items.filter((item) => item.text);
}

function listInbox() {
  const items = parseInbox();

  if (!items.length) {
    console.log("Inbox is empty.");
    return;
  }

  console.log("Inbox entries:\n");
  items.forEach((item, index) => {
    console.log(`${index + 1}. ${item.text}`);
    console.log(`   captured: ${item.timestamp}`);
    console.log("");
  });
  console.log("Run `neo tidy --move` to move all inbox items into tasks.");
}

function moveInboxToTasks() {
  const items = parseInbox();

  if (!items.length) {
    console.log("Nothing to move. Inbox is empty.");
    return;
  }

  const taskLines = items.map((item) => `- [ ] ${item.text}  <!-- from inbox ${item.timestamp} -->`).join("\n") + "\n\n";
  const tasksContent = readFile(FILES.tasks).trim();
  const updatedTasks = `${tasksContent ? tasksContent + "\n" : "# Tasks\n\n"}${taskLines}`;

  fs.writeFileSync(FILES.tasks, updatedTasks, "utf8");
  fs.writeFileSync(FILES.inbox, "# Inbox\n\n", "utf8");

  console.log(`Moved ${items.length} item(s) from inbox to tasks.`);
}

function bucketSuggestion(text) {
  const lower = text.toLowerCase();
  if (/(today|urgent|asap|now|this morning|this afternoon|soon)/.test(lower)) {
    return "Today-ish";
  }
  if (/(waiting on|waiting for|waiting|reply|respond|call|email|follow up|follow-up|ask|check in)/.test(lower)) {
    return "Waiting on Someone Else";
  }
  if (/(later|eventually|someday|maybe|whenever|if I|if you|not now)/.test(lower)) {
    return "Eventually";
  }
  if (lower.length < 75 || /^(quick|tiny|small|simple|easy)\b/.test(lower)) {
    return "Tiny Goblin Tasks";
  }
  return "Soon-ish";
}

function askQuestion(rl, prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer.trim());
    });
  });
}

function writeTaskToBucket(bucket, item) {
  const raw = readFile(FILES.tasks).trim();
  const lines = raw.split(/\r?\n/);
  const heading = `## ${bucket}`;
  let insertIndex = lines.length;
  let found = false;

  for (let i = 0; i < lines.length; i += 1) {
    if (lines[i].trim() === heading) {
      found = true;
      insertIndex = i + 1;
      while (insertIndex < lines.length && lines[insertIndex].trim() && !lines[insertIndex].startsWith("## ")) {
        insertIndex += 1;
      }
      break;
    }
  }

  const entry = `- [ ] ${item.text}  <!-- from inbox ${item.timestamp} -->`;
  if (!raw) {
    const content = `# Tasks\n\n${heading}\n\n${entry}\n\n`;
    fs.writeFileSync(FILES.tasks, content, "utf8");
    return;
  }

  if (!found) {
    lines.push("", heading, "", entry, "");
  } else {
    lines.splice(insertIndex, 0, entry);
  }

  fs.writeFileSync(FILES.tasks, lines.join("\n"), "utf8");
}

function rebuildInbox(items) {
  const body = items
    .map((item) => `<!-- ${item.timestamp} -->\n- ${item.text}\n`)
    .join("\n");
  fs.writeFileSync(FILES.inbox, `# Inbox\n\n${body}${body ? "\n" : ""}`, "utf8");
}

async function categorizeInbox() {
  const items = parseInbox();

  if (!items.length) {
    console.log("Inbox is empty.");
    return;
  }

  const remaining = [];
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  for (const item of items) {
    console.log("\n---\n");
    console.log(item.text);
    console.log(`captured: ${item.timestamp}`);
    const suggestion = bucketSuggestion(item.text);

    console.log("\nSuggested bucket:");
    BUCKETS.forEach((bucket, index) => {
      const label = bucket === suggestion ? `${bucket} (suggested)` : bucket;
      console.log(`  ${index + 1}. ${label}`);
    });
    console.log(`  k. Keep in inbox`);
    console.log(`  q. Quit and keep remaining items in inbox`);

    const answer = await askQuestion(rl, `Choose bucket [1-${BUCKETS.length}] (default ${suggestion}): `);
    if (answer.toLowerCase() === "q") {
      remaining.push(item, ...items.slice(items.indexOf(item) + 1));
      break;
    }
    if (answer.toLowerCase() === "k") {
      remaining.push(item);
      continue;
    }

    const choice = Number(answer || (BUCKETS.indexOf(suggestion) + 1));
    if (!Number.isInteger(choice) || choice < 1 || choice > BUCKETS.length) {
      console.log("Keeping item in inbox.");
      remaining.push(item);
      continue;
    }

    writeTaskToBucket(BUCKETS[choice - 1], item);
    console.log(`Moved to ${BUCKETS[choice - 1]}.`);
  }

  rl.close();
  rebuildInbox(remaining);
  console.log("\nCategorization complete.");
}

function parseTasks() {
  const raw = readFile(FILES.tasks);
  const lines = raw.split(/\r?\n/);
  const tasks = [];

  lines.forEach((line, index) => {
    const match = line.match(/^(- \[( |x)\] )(.+)$/);
    if (match) {
      tasks.push({
        lineIndex: index,
        status: match[2] === "x" ? "done" : "todo",
        text: match[3].trim(),
      });
    }
  });

  return tasks;
}

function showTasks() {
  const raw = readFile(FILES.tasks).trim();
  if (!raw) {
    console.log("No tasks yet.");
    return;
  }

  const tasks = parseTasks();
  if (!tasks.length) {
    console.log(raw);
    return;
  }

  console.log("Tasks:\n");
  tasks.forEach((task, index) => {
    const marker = task.status === "done" ? "x" : " ";
    console.log(`${index + 1}. [${marker}] ${task.text}`);
  });
}

function archiveTask(taskText) {
  const timestamp = new Date().toISOString();
  fs.appendFileSync(FILES.archive, `<!-- ${timestamp} -->\n- ${taskText}\n\n`, "utf8");
}

function markTaskDone(args) {
  const tasks = parseTasks();

  if (!args.length) {
    if (!tasks.length) {
      console.log("No tasks to mark done.");
      return;
    }
    console.log("Task numbers:\n");
    tasks.forEach((task, index) => {
      const marker = task.status === "done" ? "x" : " ";
      console.log(`${index + 1}. [${marker}] ${task.text}`);
    });
    console.log("\nUse `neo done <number>` to mark a task complete.");
    return;
  }

  const selected = Number(args[0]);
  if (!Number.isInteger(selected) || selected < 1 || selected > tasks.length) {
    console.error("Please provide a valid task number.");
    process.exitCode = 1;
    return;
  }

  const task = tasks[selected - 1];
  if (task.status === "done") {
    console.log("That task is already complete.");
    return;
  }

  const rawLines = readFile(FILES.tasks).split(/\r?\n/);
  rawLines[task.lineIndex] = rawLines[task.lineIndex].replace("- [ ]", "- [x]");
  fs.writeFileSync(FILES.tasks, rawLines.join("\n"), "utf8");
  archiveTask(task.text);
  console.log(`Marked task ${selected} complete.`);
}

function showToday(args) {
  if (!args.length) {
    const content = readFile(FILES.today).trim();
    console.log(content || "# Today\n\n");
    return;
  }

  const subcommand = args[0];
  const remainder = args.slice(1).join(" ").trim();
  const current = readFile(FILES.today).trim() || "# Today\n\n";
  const lines = current.split(/\r?\n/);

  switch (subcommand) {
    case "set": {
      if (!remainder) {
        console.error("Provide a focus line after `neo today set`.");
        process.exitCode = 1;
        return;
      }
      fs.writeFileSync(FILES.today, `# Today\n\n- ${remainder}\n`, "utf8");
      console.log("Today focus set.");
      break;
    }
    case "add": {
      if (!remainder) {
        console.error("Provide text after `neo today add`.");
        process.exitCode = 1;
        return;
      }
      const body = lines.length > 1 ? `${current.trim()}\n- ${remainder}\n` : `# Today\n\n- ${remainder}\n`;
      fs.writeFileSync(FILES.today, body, "utf8");
      console.log("Added to today.");
      break;
    }
    case "clear": {
      fs.writeFileSync(FILES.today, "# Today\n\n", "utf8");
      console.log("Cleared today's focus.");
      break;
    }
    default:
      console.error(`Unknown today subcommand: ${subcommand}`);
      process.exitCode = 1;
  }
}

function showArchive() {
  const content = readFile(FILES.archive).trim();
  if (!content) {
    console.log("Archive is empty.");
    return;
  }
  process.stdout.write(content + "\n");
}

async function main() {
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
      if (args.includes("--move") || args.includes("-m")) {
        moveInboxToTasks();
      } else if (args.includes("categorize") || args.includes("--categorize")) {
        await categorizeInbox();
      } else {
        listInbox();
      }
      break;
    case "categorize":
      await categorizeInbox();
      break;
    case "today":
      showToday(args);
      break;
    case "done":
      markTaskDone(args);
      break;
    case "tasks":
      showTasks();
      break;
    case "archive":
      showArchive();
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
