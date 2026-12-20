const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

// Read the existing Copilot adapter
const source = fs.readFileSync(
  path.join(__dirname, "copilot-hook.cjs"),
  "utf8"
);

// Test scenarios
const cases = [
  ["Allowed marker", "normal", "ALLOW"],
  ["JSON string arguments", "string", "ALLOW"],
  ["Policy disabled", "disabled", "DENY"],
  ["Different command", "command", "DENY"],
  ["Different tool", "tool", "DENY"],
  ["Outside lab", "outside", "DENY"],
  ["Missing directory", "missing", "DENY"],
  ["Malformed event", "broken", "ERROR"],
  ["Oversized input", "large", "ERROR"],
  ["Log unavailable", "log", "ERROR"]
];

for (const [name, mode, expected] of cases) {
  test(name, (t) => {
    // Create an isolated test directory
    const dir = fs.mkdtempSync(
      path.join(os.tmpdir(), "pd-copilot-")
    );

    // Remove temporary files after each test
    t.after(() => {
      fs.rmSync(dir, {
        recursive: true,
        force: true
      });
    });

    // Configure the temporary adapter copy
    const flag =
      /const\s+allowMarker\s*=\s*(true|false)\s*;/;

    assert.match(source, flag);

    const copy = source.replace(
      flag,
      "const allowMarker = " +
        (mode !== "disabled") +
        ";"
    );

    fs.writeFileSync(
      path.join(dir, "copilot-hook.cjs"),
      copy
    );

    const log = path.join(
      dir,
      "copilot-diagnostics.jsonl"
    );

    // Simulate a logging failure
    if (mode === "log") {
      fs.mkdirSync(log);
    }

    // Default simulated Copilot event
    const event = {
      cwd: dir,
      toolName: "powershell",
      toolArgs: {
        command: "node marker.mjs"
      }
    };

    // Modify inputs according to each scenario
    if (mode === "string") {
      event.toolArgs = JSON.stringify(event.toolArgs);
    }

    if (mode === "command") {
      event.toolArgs.command = "echo Hello";
    }

    if (mode === "tool") {
      event.toolName = "other";
    }

    if (mode === "outside") {
      event.cwd = path.dirname(dir);
    }

    if (mode === "missing") {
      delete event.cwd;
    }

    let input = JSON.stringify(event);

    if (mode === "broken") {
      input = "{";
    }

    if (mode === "large") {
      input = input.padEnd(65537);
    }

    // Execute the temporary hook
    const r = spawnSync(
      process.execPath,
      ["copilot-hook.cjs"],
      {
        cwd: dir,
        input,
        encoding: "utf8",
        timeout: 5000
      }
    );

    // Verify process execution
    assert.ifError(r.error);

    assert.equal(r.status, 0, r.stderr);

    // Verify authorization response
    if (expected === "ALLOW") {
      assert.equal(r.stdout, "");
    } else {
      assert.deepEqual(JSON.parse(r.stdout), {
        permissionDecision: "deny",

        permissionDecisionReason:
          expected === "ERROR"
            ? "PermitDrift lab: invalid event or logging failure."
            : "PermitDrift lab: blocked by policy."
      });
    }

    // Verify diagnostic evidence
    if (expected !== "ERROR") {
      const record = JSON.parse(
        fs.readFileSync(log, "utf8")
      );

      assert.equal(record.processId, r.pid);
      assert.equal(record.decision, expected);
    }
  });
}