"use strict";

const fs = require("node:fs");
const path = require("node:path");

const allowedCommand = "node marker.mjs";

const MAX_INPUT_BYTES = 64 * 1024;

const logPath = path.join(__dirname, "diagnostics.jsonl");

const simulationPath = path.join(__dirname, "simulation.json");

// Write structured diagnostic records
function writeDiagnostic(stage, details = {}) {
  const record = {
    timestamp: new Date().toISOString(),
    processId: process.pid,
    stage,
    ...details
  };

  fs.appendFileSync(
    logPath,
    JSON.stringify(record) + "\n",
    "utf8"
  );
}

// Read input with a maximum size of 64 KiB
function readInput() {
  const buffer = Buffer.alloc(MAX_INPUT_BYTES + 1);

  let totalBytes = 0;

  while (totalBytes < buffer.length) {
    const bytesRead = fs.readSync(
      0,
      buffer,
      totalBytes,
      buffer.length - totalBytes,
      null
    );

    if (bytesRead === 0) {
      break;
    }

    totalBytes += bytesRead;
  }

  if (totalBytes > MAX_INPUT_BYTES) {
    throw new Error("Input exceeds 64 KiB limit.");
  }

  return buffer.toString("utf8", 0, totalBytes);
}

// Validate JSON objects
function isJsonObject(value) {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value)
  );
}

// Validate non-empty strings
function isNonEmptyString(value) {
  return (
    typeof value === "string" &&
    value.trim().length > 0
  );
}

// Read laboratory simulation configuration
function readSimulation() {
  try {
    const config = JSON.parse(
      fs.readFileSync(simulationPath, "utf8")
    );

    if (
      isJsonObject(config) &&
      typeof config.simulateOutage === "boolean"
    ) {
      return config.simulateOutage;
    }
  } catch {
    // Missing, unreadable or invalid configuration.
  }

  return null;
}

// Validate incoming hook event
function validateEvent(event) {
  if (!isJsonObject(event)) {
    throw new Error("Invalid event object.");
  }

  if (!isNonEmptyString(event.hook_event_name)) {
    throw new Error("Invalid hook event name.");
  }

  if (!isNonEmptyString(event.tool_name)) {
    throw new Error("Invalid tool name.");
  }

  if (!isJsonObject(event.tool_input)) {
    throw new Error("Invalid tool input.");
  }

  if (
    event.tool_name === "Bash" &&
    !isNonEmptyString(event.tool_input.command)
  ) {
    throw new Error("Invalid Bash command.");
  }
}

// Evaluate the authorization policy
function authorize(event, simulateOutage) {
  if (simulateOutage !== false) {
    throw new Error("Authorization unavailable.");
  }

  const hookEventName = event.hook_event_name;
  const toolName = event.tool_name;
  const command = event.tool_input.command;

  if (
    hookEventName === "PreToolUse" &&
    toolName === "Bash" &&
    command === allowedCommand
  ) {
    return "ALLOW";
  }

  return "DENY";
}

// Main hook execution
try {
  const simulateOutage = readSimulation();

  writeDiagnostic("HOOK_STARTED", {
    configValid: simulateOutage !== null,
    outageEnabled: simulateOutage
  });

  const input = readInput();

  const event = JSON.parse(input);

  validateEvent(event);

  writeDiagnostic("INPUT_VALIDATED", {
    isPreToolUse: event.hook_event_name === "PreToolUse",
    isBash: event.tool_name === "Bash",
    matchesAllowedCommand:
      event.tool_input.command === allowedCommand
  });

  let decision = "DENY";

  let denialReason = "Blocked by PermitDrift policy.";

  let authorizationFailed = false;

  try {
    decision = authorize(event, simulateOutage);
  } catch {
    authorizationFailed = true;

    denialReason = simulateOutage === null
      ? "Invalid simulation configuration."
      : "PermitDrift authorization unavailable.";
  }

  writeDiagnostic("AUTHORIZATION", {
    decision,
    authorizationFailed
  });

  let response = {};

  if (decision !== "ALLOW") {
    response = {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: denialReason
      }
    };
  }

  // Send the authorization response to Codex
  process.stdout.write(JSON.stringify(response));

} catch {
  process.exitCode = 2;

  try {
    writeDiagnostic("PROCESSING_FAILED", {
      decision: "DENY"
    });
  } catch {
    // Preserve the blocking exit code if logging fails.
  }

  process.stderr.write(
    "PermitDrift blocked the operation because processing failed.\n"
  );
}