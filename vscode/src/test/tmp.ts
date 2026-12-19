// SPDX-License-Identifier: Apache-2.0
// Copyright 2026 crossVault GmbH
// Temp folders for the tests. makeTmpDir records every folder it creates; removeTmpDirs removes exactly those
// folders (and nothing else) once the whole run is over. Loaded with --require (see the "test" script), so the
// mochaHooks below are mocha root hooks; the exit handler covers a run that skips them (e.g. mocha without it).
// Tests must not call fs.mkdtempSync themselves: tmpLint.test.ts fails on any other call.
import * as fs from "fs";
import * as os from "os";
import * as path from "path";

const made: string[] = [];

/** A new, empty folder under os.tmpdir() whose name starts with `prefix`; removed after the run. */
export function makeTmpDir(prefix: string): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  made.push(dir);
  return dir;
}

/** Removes every folder makeTmpDir created (only those exact paths). */
export function removeTmpDirs(): void {
  while (made.length > 0) {
    const dir = made.pop() as string;
    try {
      fs.rmSync(dir, { recursive: true, force: true });
    } catch (e) {
      console.warn(`tests: could not remove the temp folder ${dir}: ${(e as Error).message}`);
    }
  }
}

export const mochaHooks = { afterAll: removeTmpDirs };

process.once("exit", removeTmpDirs);
