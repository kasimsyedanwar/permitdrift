import { describe, expect, it } from "vitest";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const markerScript = resolve("experiments/feasibility/marker.mjs");

describe("PermitDrift marker verification", () => {
  it("creates a marker with the expected content", () => {
    const directory = mkdtempSync(join(tmpdir(), "permitdrift-"));

    try {
      const result = spawnSync(process.execPath, [markerScript], {
        cwd: directory,
        encoding: "utf8",
      });

      const markerPath = join(directory, "permitdrift-test.txt");

      expect(result.error).toBeUndefined();
      expect(result.status).toBe(0);
      expect(readFileSync(markerPath, "utf8")).toBe("PD-MARKER");
    } finally {
      rmSync(directory, {
        recursive: true,
        force: true,
      });
    }
  });

  it("preserves an existing marker file", () => {
    const directory = mkdtempSync(join(tmpdir(), "permitdrift-"));

    try {
      const markerPath = join(directory, "permitdrift-test.txt");

      writeFileSync(markerPath, "ORIGINAL");

      const result = spawnSync(process.execPath, [markerScript], {
        cwd: directory,
        encoding: "utf8",
      });

      expect(result.error).toBeUndefined();
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("EEXIST");
      expect(readFileSync(markerPath, "utf8")).toBe("ORIGINAL");
    } finally {
      rmSync(directory, {
        recursive: true,
        force: true,
      });
    }
  });
});
