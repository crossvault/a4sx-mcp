// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 crossVault GmbH
// The tests create temp folders only through makeTmpDir (../tmp.ts), which removes them after the run: a bare
// mkdtemp left one folder per call in the shared temp directory on every run.
import * as assert from "assert";
import * as fs from "fs";
import * as path from "path";

const TEST_SRC = path.join(__dirname, "..", "..", "..", "src", "test");   // out/test/unit -> src/test
const HELPER = path.join(TEST_SRC, "tmp.ts");

function sources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? sources(p) : /\.[cm]?[jt]s$/.test(e.name) ? [p] : [];
  });
}

describe("test temp folders", () => {
  it("no test calls mkdtemp outside the makeTmpDir helper", () => {
    assert.ok(fs.existsSync(HELPER), `the helper is missing: ${HELPER}`);
    const bare = sources(TEST_SRC)
      .filter((f) => f !== HELPER)
      .flatMap((f) => fs.readFileSync(f, "utf8").split("\n")
        .map((line, i) => ({ line, at: `${path.relative(TEST_SRC, f)}:${i + 1}` }))
        .filter(({ line }) => /\bmkdtemp(Sync)?\s*\(/.test(line))
        .map(({ at }) => at));
    assert.deepStrictEqual(bare, [], "use makeTmpDir from src/test/tmp.ts so the folder is removed after the run");
  });
});
