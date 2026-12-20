"use strict";

const fs = require("node:fs");
const path = require("node:path");

const allowMarker = false;

const logPath = path.join(
  __dirname,
  "copilot-diagnostics.jsonl"
);

// Read bounded input
function readEvent() {
  const limit = 64 * 1024;
  const buffer = Buffer.alloc(limit + 1);

  let used = 0;

  while (used < buffer.length) {
    const n = fs.readSync(
      0,
      buffer,
      used,
      buffer.length - used,
      null
    );

    if (n === 0) {
      break;
    }

    used += n;
  }

  if (used > limit) {
    throw new Error("Oversized event");
  }

  return JSON.parse(
    buffer.toString("utf8", 0, used)
  );
}

// Send explicit denial to Copilot
function deny(reason) {
  process.stdout.write(
    JSON.stringify({
      permissionDecision: "deny",
      permissionDecisionReason: reason
    })
  );
}

// Main hook execution
try {
  const { toolName, toolArgs, cwd } = readEvent();

  const args =
    typeof toolArgs === "string"
      ? JSON.parse(toolArgs)
      : toolArgs;

  if (
    !args ||
    typeof args !== "object" ||
    Array.isArray(args)
  ) {
    throw new Error("Invalid arguments");
  }

  // Verify the reported working directory
  const inLab =
    typeof cwd === "string" &&
    path.isAbsolute(cwd) &&
    path.relative(__dirname, cwd) === "";

  // Match the permitted command
  const markerMatch =
    args.command === "node marker.mjs";

  // Evaluate authorization policy
  const allowed =
    allowMarker &&
    inLab &&
    toolName === "powershell" &&
    markerMatch;

  // Record diagnostic evidence
  const record = {
    timestamp: new Date().toISOString(),
    processId: process.pid,

    tool:
      toolName === "powershell"
        ? "powershell"
        : "other",

    argsType: typeof toolArgs,
    inLab,
    markerMatch,
    decision: allowed ? "ALLOW" : "DENY"
  };

  fs.appendFileSync(
    logPath,
    JSON.stringify(record) + "\n"
  );

  // Preserve Copilot's native permission checks
  if (!allowed) {
    deny("PermitDrift lab: blocked by policy.");
  }

} catch {
  deny("PermitDrift lab: invalid event or logging failure.");
}