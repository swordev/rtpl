import { defineTpl, RawRes, SecretRes } from "../../src/index.js";
import install from "../../src/actions/install.js";
import {
  defineTplConfig,
  resolveTplConfig,
} from "../../src/utils/self/config.js";
import { mkdtemp, readFile, rm } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  config: undefined as any,
  onExec: undefined as undefined | ((path: string) => Promise<void>),
}));

vi.mock("../../src/utils/self/config.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  parseTplConfigFile: async () => state.config,
}));

vi.mock("../../src/utils/self/install.js", async (importOriginal) => {
  const original =
    await importOriginal<typeof import("../../src/utils/self/install.js")>();
  return {
    ...original,
    execFileAction: async (
      ...args: Parameters<typeof original.execFileAction>
    ) => {
      await state.onExec?.(args[2]);
      return original.execFileAction(...args);
    },
  };
});

let dir: string;

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), "rtpl-install-action-"));
  state.onExec = undefined;
  state.config = resolveTplConfig(
    defineTplConfig({
      root: dir,
      backup: { enabled: false },
      templates: [
        defineTpl({
          name: "app",
          resources: () => ({
            a: new RawRes({ data: "a" }),
            b: new RawRes({ data: "b" }),
            secret: new SecretRes({}),
          }),
        }),
      ],
    }),
  );
});

afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

const readJson = async (path: string) =>
  JSON.parse((await readFile(path)).toString());

const run = () =>
  install({ config: "", dryRun: false, confirm: true, lines: 0 });

describe("install action", () => {
  it("keeps the lock and the secrets in sync with every change", async () => {
    const seen: Record<string, { lock: string[]; secrets: string[] }> = {};
    state.onExec = async (path) => {
      seen[path] = {
        lock: Object.keys((await readJson(state.config.paths.lock)).files),
        secrets: Object.keys(await readJson(state.config.paths.secrets)),
      };
    };
    expect((await run()).exitCode).toBe(0);

    // Secrets are stored before any file is written.
    expect(seen["resources/app/a"].secrets).toEqual([
      "resources/app/secret.secret",
    ]);
    // New files are tracked before being created and earlier ones are kept.
    expect(seen["resources/app/a"].lock).toEqual(["resources/app/a"]);
    expect(seen["resources/app/b"].lock).toEqual([
      "resources/app/a",
      "resources/app/b",
    ]);
  });

  it("untracks files that could not be created", async () => {
    state.onExec = async (path) => {
      if (path === "resources/app/b") throw new Error("boom");
    };
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect((await run()).exitCode).toBe(1);

    const lock = await readJson(state.config.paths.lock);
    expect(Object.keys(lock.files).sort()).toEqual([
      "resources/app/a",
      "resources/app/secret.secret",
    ]);
  });

  it("adds again files tracked by an interrupted install", async () => {
    // State left by a crash right after `b` was tracked: the lock lists it
    // but the file does not exist.
    await run();
    await rm(join(dir, "resources/app/b"));

    expect((await run()).exitCode).toBe(0);
    expect((await readFile(join(dir, "resources/app/b"))).toString()).toBe("b");
  });
});
