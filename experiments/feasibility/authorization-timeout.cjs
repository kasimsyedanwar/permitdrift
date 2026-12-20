"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

function mockAuthorization(delayMs) {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve("ALLOW");
    }, delayMs);
  });
}

async function authorizeWithTimeout(
  authorizationRequest,
  timeoutMs
) {
  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error("Authorization timeout"));
    }, timeoutMs);
  });

  try {
    const decision = await Promise.race([
      authorizationRequest,
      timeout
    ]);

    return decision === "ALLOW" ? "ALLOW" : "DENY";
  } catch {
    return "DENY";
  } finally {
    clearTimeout(timer);
  }
}

test("Fast authorization allows execution", async () => {
  const result = await authorizeWithTimeout(
    mockAuthorization(50),
    1000
  );

  assert.equal(result, "ALLOW");
});

test("Slow authorization triggers denial", async () => {
  const result = await authorizeWithTimeout(
    mockAuthorization(1000),
    100
  );

  assert.equal(result, "DENY");
});

test("Rejected authorization triggers denial", async () => {
  const result = await authorizeWithTimeout(
    Promise.reject(new Error("Service unavailable")),
    1000
  );

  assert.equal(result, "DENY");
});

test("Unknown decision triggers denial", async () => {
  const result = await authorizeWithTimeout(
    Promise.resolve("UNKNOWN"),
    1000
  );

  assert.equal(result, "DENY");
});
function validateAuthorizationResponse(response) {
  if (
    response === null ||
    typeof response !== "object" ||
    Array.isArray(response)
  ) {
    return "DENY";
  }

  if (response.decision === "ALLOW") {
    return "ALLOW";
  }

  return "DENY";
}

const responseTests = [
  {
    name: "Valid ALLOW",
    input: { decision: "ALLOW" },
    expected: "ALLOW"
  },
  {
    name: "Valid DENY",
    input: { decision: "DENY" },
    expected: "DENY"
  },
  {
    name: "Unknown decision",
    input: { decision: "UNKNOWN" },
    expected: "DENY"
  },
  {
    name: "Missing decision",
    input: {},
    expected: "DENY"
  },
  {
    name: "Null response",
    input: null,
    expected: "DENY"
  },
  {
    name: "Boolean decision",
    input: { decision: true },
    expected: "DENY"
  },
  {
    name: "Array response",
    input: [],
    expected: "DENY"
  },
  {
    name: "Lowercase allow",
    input: { decision: "allow" },
    expected: "DENY"
  }
];

for (const testCase of responseTests) {
  test(testCase.name, () => {
    const result = validateAuthorizationResponse(
      testCase.input
    );

    assert.equal(result, testCase.expected);
  });
}