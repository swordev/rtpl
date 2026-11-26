import { applyAttrs, attrsSupported } from "./attrs.js";
import { randomBytes } from "crypto";
import {
  mkdir,
  readdir,
  readFile,
  realpath,
  rename,
  rm,
  stat,
  writeFile,
} from "fs/promises";
import { basename, dirname, join, relative } from "path";

export async function statIfExists(path: string) {
  try {
    return await stat(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
}

export async function realpathIfExists(path: string) {
  try {
    return await realpath(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
}

export type WriteFileAtomicOptions = {
  mode?: number;
  uid?: number;
  gid?: number;
};

/**
 * Writes the file to a temporary sibling and renames it over the target, so
 * readers only ever see the old or the new contents.
 *
 * Symlinks are followed and, unless given, the mode and owner of the existing
 * file are kept (the owner on a best-effort basis).
 */
export async function writeFileAtomic(
  path: string,
  data: string | Uint8Array,
  options: WriteFileAtomicOptions = {},
) {
  const target = (await realpathIfExists(path)) ?? path;
  const stats = await statIfExists(target);
  const current = stats?.isFile() ? stats : undefined;
  const mode = options.mode ?? (current ? current.mode & 0o7777 : undefined);
  const tmp = join(
    dirname(target),
    `.${basename(target)}.${randomBytes(6).toString("hex")}.tmp`,
  );
  try {
    // `wx` never reuses an existing file and `flush` syncs the contents to
    // disk before the rename. Never expose the contents with wider permissions
    // than the final ones (the umask may still narrow them).
    await writeFile(tmp, data, {
      flag: "wx",
      mode: mode === undefined ? 0o666 : 0o600,
      flush: true,
    });
  } catch (error) {
    // The file belongs to someone else.
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw error;
    await rm(tmp, { force: true });
    throw error;
  }
  // From here on the temporary file is ours, so it is safe to remove it.
  try {
    if (attrsSupported()) {
      const owned = options.uid !== undefined || options.gid !== undefined;
      try {
        await applyAttrs(tmp, {
          uid: options.uid ?? current?.uid,
          gid: options.gid ?? current?.gid,
        });
      } catch (error) {
        if (owned || (error as NodeJS.ErrnoException).code !== "EPERM")
          throw error;
      }
      // After `chown` since it can clear the setuid/setgid bits.
      await applyAttrs(tmp, { mode });
    }
    await rename(tmp, target);
  } catch (error) {
    await rm(tmp, { force: true });
    throw error;
  }
}

export async function checkPath(path: string) {
  return !!(await statIfExists(path));
}

export async function findPath(paths: string[]): Promise<string | undefined> {
  for (const path of paths) {
    if (await checkPath(path)) return path;
  }
}
export async function readIfExists(path: string) {
  try {
    return await readFile(path);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EISDIR") return;
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return;
    throw error;
  }
}

export async function mkrdir(dir: string, baseDir?: string) {
  const relativeDir = baseDir ? relative(baseDir, dir) : dir;
  const folders = relativeDir.split(/[\\/]/g);
  const dirs: string[] = [];
  let path = baseDir ?? "";
  for (const folder of folders) {
    path = join(path, folder);
    try {
      await mkdir(path);
      dirs.push(path);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error;
    }
  }
  return dirs;
}

export async function readAnyFile(path: string) {
  if (/\.[cm]?[jt]s$/i.test(path)) {
    const object = await import(`file://${path}`);
    return object.default ?? object;
  } else if (/\.json$/i.test(path)) {
    const buffer = await readFile(path);
    return JSON.parse(buffer.toString());
  } else {
    throw new Error(`Invalid extension: ${path}`);
  }
}

export type DeletionPolicyOptions = {
  keepLast?: number;
};

export async function deleteByPolicy(
  path: string,
  options: DeletionPolicyOptions,
  filter: (file: string) => boolean,
) {
  let inputFiles = (await readdir(path)).filter(filter);
  let removeFiles: string[] = [];
  if (options.keepLast)
    removeFiles = inputFiles.sort().reverse().slice(options.keepLast);
  for (const file of removeFiles) await rm(join(path, file));
  return removeFiles;
}
