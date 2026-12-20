const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawnSync } = require("node:child_process");

// Create an isolated testing directory
function setup(t) {
  const dir = fs.mkdtempSync(
    path.join(os.tmpdir(), "pd-lab-")
  );

  t.after(() => {
    fs.rmSync(dir, {
      recursive: true,
      force: true
    });
  });

  fs.copyFileSync(
    path.join(__dirname, "hook.js"),
    path.join(dir, "hook.js")
  );

  return dir;
}

// Execute the hook and verify its response
function check(dir, config, command, reason) {
  if (config !== null) {
    fs.writeFileSync(
      path.join(dir, "simulation.json"),
      config
    );
  }

  const result = spawnSync(
    process.execPath,
    ["hook.js"],
    {
      cwd: dir,
      encoding: "utf8",
      timeout: 5000,
      input: JSON.stringify({
        hook_event_name: "PreToolUse",
        tool_name: "Bash",
        tool_input: { command }
      })
    }
  );

  assert.ifError(result.error);

  assert.equal(result.status, 0, result.stderr);

  const expected = reason
    ? {
        hookSpecificOutput: {
          hookEventName: "PreToolUse",
          permissionDecision: "deny",
          permissionDecisionReason: reason
        }
      }
    : {};

  assert.deepEqual(
    JSON.parse(result.stdout),
    expected
  );

  // Verify diagnostic records
  const log = fs.readFileSync(
    path.join(dir, "diagnostics.jsonl"),
    "utf8"
  );

  const last = JSON.parse(
    log.trim().split("\n").at(-1)
  );

  assert.equal(last.processId, result.pid);

  assert.equal(last.stage, "AUTHORIZATION");

  assert.equal(
    last.decision,
    reason ? "DENY" : "ALLOW"
  );
}

// Test configurations
const normal = '{"simulateOutage":false}';

const outage = '{"simulateOutage":true}';

const marker = "node marker.mjs";

const unavailable =
  "PermitDrift authorization unavailable.";

// Test 1 — Authorization, outage and recovery
test("Allow, deny during outage, recover twice", (t) => {
  const dir = setup(t);

  for (let i = 0; i < 2; i++) {
    check(dir, normal, marker, null);

    check(dir, outage, marker, unavailable);

    check(dir, normal, marker, null);
  }
});

// Test 2 — Unauthorized command
test("Reject a different command under normal policy", (t) => {
  check(
    setup(t),
    normal,
    "echo Hello",
    "Blocked by PermitDrift policy."
  );
});

// Tests 3–6 — Invalid configurations
for (const [name, config] of [
  ["Missing file", null],
  ["Malformed JSON", "{"],
  ["Missing setting", "{}"],
  [
    "String instead of boolean",
    '{"simulateOutage":"false"}'
  ]
]) {
  test(name, (t) => {
    check(
      setup(t),
      config,
      marker,
      "Invalid simulation configuration."
    );
  });
}