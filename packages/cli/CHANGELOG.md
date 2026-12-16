# @rtpl/cli

## 0.14.1

### Patch Changes

- [`8aa4ca4`](https://github.com/swordev/rtpl/commit/8aa4ca43c9af8b4250ba52a9c6c3662af79f16bf) Thanks [@juanrgm](https://github.com/juanrgm)! - Write resources, the lock file and the secrets file atomically (temporary file + rename), keeping the existing mode and owner when they are not declared.

- [`4b52d8d`](https://github.com/swordev/rtpl/commit/4b52d8d10f23cc356c44018270d9ae45ebbc32d4) Thanks [@juanrgm](https://github.com/juanrgm)! - Keep the lock and the secrets in sync during `install`: secrets are written before any resource and the lock after every change, so an interrupted install no longer leaves untracked files or secrets that would be regenerated

## 0.14.0

### Minor Changes

- [`66781f0`](https://github.com/swordev/rtpl/commit/66781f0dad8202ff2fac2f4793a01101897ca64d) Thanks [@juanrgm](https://github.com/juanrgm)! - Add file modes and owners to resources:

  - New `mode` (`0o640`, `"0640"` or `"640"`), `owner` and `group` (names or numeric ids) resource options, exposed as `res.mode`, `res.owner` and `res.group`. Undeclared attributes are not managed
  - `diff`, `check` and `install` compare them with the installed files, report attribute-only changes as `[P]` and apply them (`chown` before `chmod`; new files are created with the declared mode)
  - Backups store the mode, uid and gid of each file and `restore` applies them
  - Attributes are ignored on Windows
  - `DirRes` keeps `mode`, `owner` and `group` as custom options (directory attributes are not managed yet)

- [`06f1173`](https://github.com/swordev/rtpl/commit/06f1173c524b1fb4a97557ea728583016c23a3ea) Thanks [@juanrgm](https://github.com/juanrgm)! - Simplify resource classes (breaking):

  - Remove `ResType`, `MinimalRes`, `MinimalDirRes` and the static `isInstance` helpers of resources and `DelayedValue`; use `instanceof`
  - Remove resource symbols (`symbol` constructor argument, `res.symbol` and the `symbol` filter of the resource system)
  - Remove derived secrets (`new SecretRes(parentSecret)`)
  - Remove `res.options`, `res.resolved` and `res.config`; resources only keep `name`, `data` and `path`
  - `AbstractRes<TData>` only takes the data type parameter; resources with options define them (`DirRes<T, TConf>.config`, `IniRes.format`, `YamlRes.format`)
  - Replace `onDefaultExtension()` with the optional `extension` property
  - Replace `res.dirname` with `res.path.dirname` (`ResPath`) and remove the `DelayedValue` resolver
  - Remove the `ResConfig` type (use `DirConfig`)

- [`12956be`](https://github.com/swordev/rtpl/commit/12956be74c9b58477651bfd6dd36828b02e0afd3) Thanks [@juanrgm](https://github.com/juanrgm)! - - `check` no longer prompts for confirmation, so it fails with exit code 1 in non-interactive environments when there are changes
  - `--no-backup` now skips the backup in `install`, and dry runs no longer create backups or remove directories
  - Reject resource paths that escape the resources directory (`..` segments or sibling prefixes like `resources-other`)
  - Report the real error when an existing resource file cannot be read
  - Remove the unused `--filter` option and the `cli()` default options parameter

### Patch Changes

- [`655afd6`](https://github.com/swordev/rtpl/commit/655afd682a2bccd3f808332f62c74f868a4162fd) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix errors

- [`c3e7d99`](https://github.com/swordev/rtpl/commit/c3e7d996123a1070bb301b83d851c3a0616881e8) Thanks [@juanrgm](https://github.com/juanrgm)! - Resolve resource paths from the config root in `backup`, `restore`, `repair-lock`, `render` and secret resources

- [`6153f9d`](https://github.com/swordev/rtpl/commit/6153f9d17004385a1c80fa5dac4521bbf4528db5) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix res config type

## 0.13.3

### Patch Changes

- [`d2c358c`](https://github.com/swordev/rtpl/commit/d2c358cc8e24ff3f76272e52eb8bf83b4acf5aec) Thanks [@juanrgm](https://github.com/juanrgm)! - Add custom resources

## 0.13.2

### Patch Changes

- [`741d456`](https://github.com/swordev/rtpl/commit/741d45617f87d1f0b0f8f6f584972ce3e18e6adc) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix relative paths

## 0.13.1

### Patch Changes

- [`04cb4cf`](https://github.com/swordev/rtpl/commit/04cb4cf6fdb7ccf9d59f87bd89cd9a5c08b0e4e0) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix resolver

## 0.13.0

### Minor Changes

- [`815849c`](https://github.com/swordev/rtpl/commit/815849ca05d31edb1af1a60038f5cda8673315c3) Thanks [@juanrgm](https://github.com/juanrgm)! - Modernize tsconfig

- [`bad595f`](https://github.com/swordev/rtpl/commit/bad595f2109b6c207a4feeeff58810b05ba6f01f) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

- [`502153e`](https://github.com/swordev/rtpl/commit/502153e3b6c952a9556518a809d1f78de10ca3de) Thanks [@juanrgm](https://github.com/juanrgm)! - Simplify code and remove dependencies

## 0.12.1

### Patch Changes

- [`ac6d995`](https://github.com/swordev/rtpl/commit/ac6d99525487473305740116594829b738b17119) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies.

## 0.12.0

### Minor Changes

- [`c98ba3c`](https://github.com/swordev/rtpl/commit/c98ba3cc3fc6d29bcf4d2e1a8dc3a1c69484edcc) Thanks [@juanrgm](https://github.com/juanrgm)! - Add `output` option to the `restore` command

- [`33dd376`](https://github.com/swordev/rtpl/commit/33dd37631ae5fa38599a286fb600fd88da8eced8) Thanks [@juanrgm](https://github.com/juanrgm)! - Add the `purge-secrets` command

- [`ce55fba`](https://github.com/swordev/rtpl/commit/ce55fbaa52e159ef4d5e65fa1a5fc420e58ef629) Thanks [@juanrgm](https://github.com/juanrgm)! - Add deletion policy for backups

### Patch Changes

- [`b035ee9`](https://github.com/swordev/rtpl/commit/b035ee926af4d21d495d82adbcf106eac5d974b4) Thanks [@juanrgm](https://github.com/juanrgm)! - Replace `ts-node` by `tsx`

- [`faff2cc`](https://github.com/swordev/rtpl/commit/faff2cc179a6af504ea8b90c9d4c01f178c77d45) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

## 0.11.1

### Patch Changes

- [`b3397a5`](https://github.com/swordev/rtpl/commit/b3397a5c5ab08c82125b3cf551a54ae21eabae30) Thanks [@juanrgm](https://github.com/juanrgm)! - Remove console log

## 0.11.0

### Minor Changes

- [`65d505d`](https://github.com/swordev/rtpl/commit/65d505d0b4ce728c329efa84d3a2c5bfe74c2ec7) Thanks [@juanrgm](https://github.com/juanrgm)! - Add derived secrets

### Patch Changes

- [`025b549`](https://github.com/swordev/rtpl/commit/025b549fd148c20f9bb7eca50aed5520be90314c) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix deep partial type

- [`e8d3e15`](https://github.com/swordev/rtpl/commit/e8d3e15cf16b7255a092915c9634b39d2161e9d7) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

## 0.10.5

### Patch Changes

- [`5ed6957`](https://github.com/swordev/rtpl/commit/5ed695792e63ee5494607ed0505832d1d4c8fd63) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix options action

## 0.10.4

### Patch Changes

- [`0b848f5`](https://github.com/swordev/rtpl/commit/0b848f5ababf77ae5e3a2abea620ca3aac6d3f3f) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix types

## 0.10.3

### Patch Changes

- [`caa9cae`](https://github.com/swordev/rtpl/commit/caa9cae6088c8e3f337532eabeba3c52e4ac01a7) Thanks [@juanrgm](https://github.com/juanrgm)! - Drop `depGroups`

## 0.10.2

### Patch Changes

- [`397c3d5`](https://github.com/swordev/rtpl/commit/397c3d548e66fa4294c79ac183259d0b0366318a) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix secrets file

## 0.10.1

### Patch Changes

- [`e5952f0`](https://github.com/swordev/rtpl/commit/e5952f0d794c8664c003b7af7a986154a1c880e5) Thanks [@juanrgm](https://github.com/juanrgm)! - Add secrets to backup

- [`561fddc`](https://github.com/swordev/rtpl/commit/561fddcb6aeb52d3d546f22e7ffa7187b8f9912f) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix secrets

## 0.10.0

### Minor Changes

- [`cf18e38`](https://github.com/swordev/rtpl/commit/cf18e3828359c79566fe4ea164baaea9488265ac) Thanks [@juanrgm](https://github.com/juanrgm)! - Save secrets in single file

- [`6028a36`](https://github.com/swordev/rtpl/commit/6028a36417c4078db3fb6ec96c296a931a6d6a95) Thanks [@juanrgm](https://github.com/juanrgm)! - Add global config file

## 0.9.4

### Patch Changes

- [`197a758`](https://github.com/swordev/rtpl/commit/197a758a57b6a679be1e67b0be38a3eb0c04facd) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix `isInstance` method

## 0.9.3

### Patch Changes

- [`795ecb4`](https://github.com/swordev/rtpl/commit/795ecb4b27affdeae39a4f0e4d2d2ecdd8522348) Thanks [@juanrgm](https://github.com/juanrgm)! - Add internal kinds for introspection

## 0.9.2

### Patch Changes

- [`9d15667`](https://github.com/swordev/rtpl/commit/9d15667bb21dd5f3ad89b98100ccae7783d8478a) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix package resolution

## 0.9.1

### Patch Changes

- [`2624193`](https://github.com/swordev/rtpl/commit/2624193c0109ff0c17aec88167df3bb0ff8ed901) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix fatal error

## 0.9.0

### Minor Changes

- [`e730804`](https://github.com/swordev/rtpl/commit/e73080464b0dcd5ca09aec0b34bd23c92c1d21a5) Thanks [@juanrgm](https://github.com/juanrgm)! - Convert packages to ESM

### Patch Changes

- [`3ce405c`](https://github.com/swordev/rtpl/commit/3ce405c18dafb1b8206bbbab68dbbd5cb6378218) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

## 0.8.0

### Minor Changes

- [`d0550d4`](https://github.com/swordev/rtpl/commit/d0550d49d45b30c94eafb4ecf20ce94f1cc14681) Thanks [@juanrgm](https://github.com/juanrgm)! - Add options param to `onResolve`

## 0.7.0

### Minor Changes

- [`94b7795`](https://github.com/swordev/rtpl/commit/94b7795108d156f0873fc4b48d15a4b4965eda1b) Thanks [@juanrgm](https://github.com/juanrgm)! - Replace `transform` by `onResolve`

## 0.6.0

### Minor Changes

- [`f41aeff`](https://github.com/swordev/rtpl/commit/f41aeffb948b17cff3772dc531e726e60cfff823) Thanks [@juanrgm](https://github.com/juanrgm)! - Allow setting the symbol in the resource's constructor

- [`abe64fc`](https://github.com/swordev/rtpl/commit/abe64fcaab3558a076e0053d4c6cb57cd67fc21f) Thanks [@juanrgm](https://github.com/juanrgm)! - Attach symbols to DirRes subresources

- [`610ba14`](https://github.com/swordev/rtpl/commit/610ba146cb9934c2633772f6cc9a73f53073bd2e) Thanks [@juanrgm](https://github.com/juanrgm)! - Add symbol filter

- [`33e71e0`](https://github.com/swordev/rtpl/commit/33e71e07807ec161dd61b6f745741acd50107f52) Thanks [@juanrgm](https://github.com/juanrgm)! - Rename resource system helper functions

## 0.5.1

### Patch Changes

- [`78a9127`](https://github.com/swordev/rtpl/commit/78a91275a25ae248b8dff21b80650389dd608f99) Thanks [@juanrgm](https://github.com/juanrgm)! - Allow custom resources

## 0.5.0

### Minor Changes

- [`25db445`](https://github.com/swordev/rtpl/commit/25db445d648dd0a946733e8276ca93614e3e52c9) Thanks [@juanrgm](https://github.com/juanrgm)! - Replace `interactive` by `confirm` option in the install command

- [`74b889a`](https://github.com/swordev/rtpl/commit/74b889aa1b93fb6a27dac2547f7ab670a9969824) Thanks [@juanrgm](https://github.com/juanrgm)! - Add `backup` and `restore` commands

- [`4712fce`](https://github.com/swordev/rtpl/commit/4712fcea2e8d8e5711646256903ac539374c7a0c) Thanks [@juanrgm](https://github.com/juanrgm)! - Add `repair-lock` command

### Patch Changes

- [`4284ea4`](https://github.com/swordev/rtpl/commit/4284ea40bfe5e8c005372f6c5c2c653fcf526bb3) Thanks [@juanrgm](https://github.com/juanrgm)! - Fix types of deps options

## 0.4.0

### Minor Changes

- [`dcd1254`](https://github.com/swordev/rtpl/commit/dcd1254f01072914a85aa8bf0891479ee772b8b7) Thanks [@juanrgm](https://github.com/juanrgm)! - Add `depGroups` config option

- [`8a7970d`](https://github.com/swordev/rtpl/commit/8a7970d2289d2d19ec1c7201ba132d15bbab7392) Thanks [@juanrgm](https://github.com/juanrgm)! - Refactor globally and create `Tpl` class

- [`36bd931`](https://github.com/swordev/rtpl/commit/36bd9314b44fcda483273196ca54ca8d708dbd3f) Thanks [@juanrgm](https://github.com/juanrgm)! - Restructure the project and rename concepts

### Patch Changes

- [`56ebf10`](https://github.com/swordev/rtpl/commit/56ebf106ebdcd9bd6861e1796e38e93a6860d3c0) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

- [`6fc596a`](https://github.com/swordev/rtpl/commit/6fc596a71e5c1a18257b98059e634c7defed5ee5) Thanks [@juanrgm](https://github.com/juanrgm)! - Update deps

## 0.4.0-next.1

### Minor Changes

- [#9](https://github.com/swordev/rtpl/pull/9) [`dcd1254`](https://github.com/swordev/rtpl/commit/dcd1254f01072914a85aa8bf0891479ee772b8b7) Thanks [@github-actions](https://github.com/apps/github-actions)! - Add `depGroups` config option

- [#9](https://github.com/swordev/rtpl/pull/9) [`8a7970d`](https://github.com/swordev/rtpl/commit/8a7970d2289d2d19ec1c7201ba132d15bbab7392) Thanks [@github-actions](https://github.com/apps/github-actions)! - Refactor globally and create `Tpl` class

### Patch Changes

- [`56ebf10`](https://github.com/swordev/rtpl/commit/56ebf106ebdcd9bd6861e1796e38e93a6860d3c0) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

## 0.4.0-next.0

### Minor Changes

- [`36bd931`](https://github.com/swordev/rtpl/commit/36bd9314b44fcda483273196ca54ca8d708dbd3f) Thanks [@juanrgm](https://github.com/juanrgm)! - Restructure the project and rename concepts

## 0.3.2

### Patch Changes

- [`59fa82b`](https://github.com/swordev/rtpl/commit/59fa82bfc791321dbd09c4dea48117187502a019) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

- [`36bf534`](https://github.com/swordev/rtpl/commit/36bf534c31572d6e358b9c7f7e0f0e59f305c638) Thanks [@juanrgm](https://github.com/juanrgm)! - Return the exit code when there is a fatal error

## 0.3.1

### Patch Changes

- [`5962f27`](https://github.com/swordev/rtpl/commit/5962f273a268439dfcf956fdc1581d07366e7b13) Thanks [@juanrgm](https://github.com/juanrgm)! - Throw failed exit code

## 0.3.0

### Minor Changes

- [`bec9fe9`](https://github.com/swordev/rtpl/commit/bec9fe93a7dcb80e9bc0af6923df2c465acac79f) Thanks [@juanrgm](https://github.com/juanrgm)! - Rename `context` option to `lines` in `diff` action

* [`7075bb2`](https://github.com/swordev/rtpl/commit/7075bb27af0c7b05d3a4369f58c4bfc891d8182b) Thanks [@juanrgm](https://github.com/juanrgm)! - Add interactive mode option to `install` action

### Patch Changes

- [`755a641`](https://github.com/swordev/rtpl/commit/755a641bc7e5927792706fe0d1010afbf953139d) Thanks [@juanrgm](https://github.com/juanrgm)! - Update dependencies

## 0.2.0

### Minor Changes

- [`d5cbdaa`](https://github.com/swordev/rtpl/commit/d5cbdaa9a39b1c3d3bc668137e7b7f09069ff178) Thanks [@juanrgm](https://github.com/juanrgm)! - Add `generate` and `onReady` spec options to `SecretModel`

### Patch Changes

- [`bb066bf`](https://github.com/swordev/rtpl/commit/bb066bfb56ffbbbadf77121e00ebcdd8b2599fd4) Thanks [@juanrgm](https://github.com/juanrgm)! - Overwrite empty dir

## 0.1.1

### Patch Changes

- [`7cab87b`](https://github.com/swordev/rtpl/commit/7cab87bf7a11395eb13a83fa042d2d4b363c798b) Thanks [@juanrgm](https://github.com/juanrgm)! - Allow generic type in `RawModel`

## 0.1.0

### Minor Changes

- [`bc31d69`](https://github.com/swordev/rtpl/commit/bc31d69303a14fb767777d3403a2ee5c364069de) Thanks [@juanrgm](https://github.com/juanrgm)! - Add `install` and `beforeInstall` listeners

## 0.0.2

### Patch Changes

- [`896b36a`](https://github.com/swordev/rtpl/commit/896b36a5eeeee48086ad73796632c2f36d91a571) Thanks [@juanrgm](https://github.com/juanrgm)! - Add binary shortcut
