---
"@rtpl/cli": patch
---

Keep the lock and the secrets in sync during `install`: secrets are written before any resource and the lock after every change, so an interrupted install no longer leaves untracked files or secrets that would be regenerated
