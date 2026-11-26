import { GlobalOptions } from "../cli.js";
import { styleText } from "util";
import { confirmPrompt } from "../utils/cli.js";
import { parseTplConfigFile } from "../utils/self/config.js";
import {
  ActionEnum,
  execFileAction,
  getFileActions,
  logAction,
} from "../utils/self/install.js";
import { TplLock } from "../utils/self/lock.js";
import { TplSecrets } from "../utils/self/secrets.js";
import backup from "./backup.js";
import diff from "./diff.js";
import { rmdir } from "fs/promises";
import { join } from "path";
import { createTplResources } from "../utils/self/resolve.js";

export type InstallActionOptions = GlobalOptions & {
  dryRun: boolean;
  confirm: boolean;
  /**
   * @default true
   */
  backup?: boolean;
  lines: number;
};

export default async function install(options: InstallActionOptions) {
  const globalOptions: GlobalOptions = { config: options.config };

  if (!options.confirm) {
    const diffResult = await diff({
      ...globalOptions,
      lines: options.lines,
      hideLines: false,
      showAll: false,
    });

    if (!diffResult.changes) return { changes: 0, exitCode: 0 };
    if (!(await confirmPrompt("Do you want to install the changes?")))
      return { changes: diffResult.changes, exitCode: 1 };
    console.info();
  }

  const config = await parseTplConfigFile(globalOptions.config);

  if (!options.dryRun && options.backup !== false && config.backup.enabled) {
    const backupResult = await backup({
      ...globalOptions,
      log: false,
    });
    if (backupResult.exitCode)
      return { exitCode: backupResult.exitCode, changes: 0 };
  }

  const { resources, secrets } = await createTplResources(config);

  // Persist the secrets before any file uses them, so an interrupted install
  // never leaves files with secrets that would be regenerated next time.
  if (!options.dryRun && secrets)
    await new TplSecrets(config.paths.secrets).write(secrets);

  const lock = new TplLock(config.paths.lock);
  const lockData = await lock.read();
  // The lock is written after every change so it always matches the files on
  // disk, even if the install is interrupted.
  const writeLock = async () => {
    if (!options.dryRun) await lock.write(lockData);
  };
  const actions = await getFileActions(config, resources, lockData);
  let changes = 0;
  let errors = 0;
  for (const action of actions) {
    if (action.type !== ActionEnum.NONE) {
      logAction(action.type, action.relativePath);
      changes++;
    }
    const tracked = action.resourcePath in lockData.files;
    try {
      // Track new files before creating them: if the install stops right
      // after, the next one adds them again instead of finding them unmanaged.
      if (action.type === ActionEnum.ADD && !tracked) {
        lockData.files[action.resourcePath] = action.lock;
        await writeLock();
      }
      const dirs = await execFileAction(
        action,
        config.paths.root,
        action.resourcePath,
        options.dryRun,
      );
      if (action.lock) {
        lockData.files[action.resourcePath] = action.lock;
        if (dirs) {
          for (const dir of dirs) {
            lockData.dirs[dir] = {
              creationDate: action.lock.creationDate,
            };
          }
        }
      } else if (typeof action.lock === "undefined") {
        delete lockData.files[action.resourcePath];
      }
      if (action.type !== ActionEnum.NONE || !tracked) await writeLock();
    } catch (error) {
      errors++;
      if (action.type === ActionEnum.ADD && !tracked) {
        delete lockData.files[action.resourcePath];
        try {
          await writeLock();
        } catch {}
      }
      console.error(
        `[${styleText("red", "!")}]`,
        action.relativePath,
        styleText("gray", (error as Error).message),
      );
    }
  }

  if (!options.dryRun) {
    const dirs = Object.keys(lockData.dirs).sort().reverse();
    for (const dir of dirs) {
      try {
        await rmdir(join(config.paths.root, dir));
        delete lockData.dirs[dir];
      } catch (error) {}
    }
    await writeLock();
  }

  if (!changes) process.stderr.write(`${styleText("gray", "No changes")}\n`);
  return { changes, exitCode: errors ? 1 : 0 };
}
