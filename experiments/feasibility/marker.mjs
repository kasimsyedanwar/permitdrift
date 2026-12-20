import { writeFileSync } from "node:fs";

writeFileSync("permitdrift-test.txt", "PD-MARKER", {
  flag: "wx",
});
